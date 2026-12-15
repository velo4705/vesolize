import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

export type ChefMeasure = 'dry' | 'liquid';

export interface ChefIngredient {
  name: string;
  value: number;
  measure: ChefMeasure;
}

export interface ChefStackItem {
  value: number;
  liquid: boolean;
}

export interface ChefBowlView {
  number: number;
  items: ChefStackItem[];
}

export interface ChefDishView {
  number: number;
  items: ChefStackItem[];
}

export interface ChefAction {
  id: number;
  label: string;
  detail: string;
}

export interface ChefMachineState {
  title: string;
  ingredients: ChefIngredient[];
  bowls: ChefBowlView[];
  dishes: ChefDishView[];
  serves: number;
  lastAction: ChefAction | null;
  halted: boolean;
}

type ChefOp =
  | { kind: 'put' | 'fold'; ingredient: string; bowl: number; span: TokenSpan }
  | { kind: 'add' | 'remove' | 'combine' | 'divide'; ingredient: string; span: TokenSpan }
  | { kind: 'liquefy' | 'clean'; bowl: number; span: TokenSpan }
  | { kind: 'stir'; bowl: number; minutes: number; span: TokenSpan }
  | { kind: 'pour'; bowl: number; dish: number; span: TokenSpan }
  | { kind: 'serves'; count: number; span: TokenSpan };

interface ChefProgram {
  title: string;
  ingredients: ChefIngredient[];
  ops: ChefOp[];
  error?: string;
  span?: TokenSpan;
}

const LIQUID_UNITS = new Set(['ml', 'l', 'liter', 'litre', 'tsp', 'tbsp', 'teaspoon', 'tablespoon']);

function ordinalNumber(text: string | undefined): number {
  return text ? Number(text) : 1;
}

function findIngredient(text: string, ingredients: ChefIngredient[]): string | null {
  const lower = text.toLowerCase();
  const matches = ingredients
    .filter((ingredient) => lower.includes(ingredient.name.toLowerCase()))
    .sort((left, right) => right.name.length - left.name.length);
  return matches[0]?.name ?? null;
}

function parseChefProgram(source: string): ChefProgram {
  const lines = source.split('\n');
  const offsets: number[] = [];
  let offset = 0;
  for (const line of lines) {
    offsets.push(offset);
    offset += line.length + 1;
  }

  const ingredientStart = lines.findIndex((line) => line.trim().toLowerCase() === 'ingredients.');
  const methodStart = lines.findIndex((line) => line.trim().toLowerCase() === 'method.');

  if (ingredientStart === -1 || methodStart === -1 || methodStart < ingredientStart) {
    return {
      title: 'Untitled recipe',
      ingredients: [],
      ops: [],
      error: 'A Chef program needs an Ingredients. line followed by a Method. line.',
      span: { from: 0, to: source.length },
    };
  }

  const title =
    lines.slice(0, ingredientStart).find((line) => line.trim())?.trim().replace(/\.$/, '') ??
    'Untitled recipe';

  const ingredients: ChefIngredient[] = [];
  for (let index = ingredientStart + 1; index < methodStart; index += 1) {
    const raw = lines[index].trim();
    if (!raw) continue;
    const tokens = raw.split(/\s+/);
    const value = Number(tokens[0]);
    if (!Number.isFinite(value) || tokens.length < 2) {
      return {
        title,
        ingredients,
        ops: [],
        error: `Can't read the ingredient line "${raw}".`,
        span: { from: offsets[index], to: offsets[index] + lines[index].length },
      };
    }

    let measure: ChefMeasure = 'dry';
    let nameStart = 1;
    if (tokens[1] && /^[A-Za-z]+$/.test(tokens[1]) && tokens.length >= 3) {
      measure = LIQUID_UNITS.has(tokens[1].toLowerCase()) ? 'liquid' : 'dry';
      nameStart = 2;
    }

    const name = tokens.slice(nameStart).join(' ');
    if (!name) continue;
    if (ingredients.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      return {
        title,
        ingredients,
        ops: [],
        error: `Ingredient ${name} is listed twice.`,
        span: { from: offsets[index], to: offsets[index] + lines[index].length },
      };
    }
    ingredients.push({ name, value, measure });
  }

  const ops: ChefOp[] = [];
  for (let index = methodStart + 1; index < lines.length; index += 1) {
    const raw = lines[index].trim();
    if (!raw) continue;
    const span: TokenSpan = { from: offsets[index], to: offsets[index] + lines[index].length };

    for (const part of raw.split('.')) {
      const statement = part.trim();
      if (!statement) continue;
      const lower = statement.toLowerCase();

      const serves = lower.match(/^serves\s+(\d+)$/);
      if (serves) {
        ops.push({ kind: 'serves', count: Number(serves[1]), span });
        continue;
      }

      const liquefy = lower.match(/^liquefy contents of the (?:(\d+)\w*\s+)?mixing bowl$/);
      if (liquefy) {
        ops.push({ kind: 'liquefy', bowl: ordinalNumber(liquefy[1]), span });
        continue;
      }

      const clean = lower.match(/^clean (?:the )?(?:(\d+)\w*\s+)?mixing bowl$/);
      if (clean) {
        ops.push({ kind: 'clean', bowl: ordinalNumber(clean[1]), span });
        continue;
      }

      const stir = lower.match(/^stir (?:the )?(?:(\d+)\w*\s+)?mixing bowl for (\d+) minutes$/);
      if (stir) {
        ops.push({
          kind: 'stir',
          bowl: ordinalNumber(stir[1]),
          minutes: Number(stir[2]),
          span,
        });
        continue;
      }

      const pour = lower.match(
        /^pour contents of the (?:(\d+)\w*\s+)?mixing bowl into the (?:(\d+)\w*\s+)?baking dish$/,
      );
      if (pour) {
        ops.push({
          kind: 'pour',
          bowl: ordinalNumber(pour[1]),
          dish: ordinalNumber(pour[2]),
          span,
        });
        continue;
      }

      const pushMatch = lower.match(/^(put|fold)\s+(.+?)\s+into\s+(?:the\s+)?(?:(\d+)\w*\s+)?mixing bowl$/);
      if (pushMatch) {
        const ingredient = findIngredient(pushMatch[2], ingredients);
        if (!ingredient) {
          return { title, ingredients, ops, error: `Unknown ingredient in "${statement}".`, span };
        }
        ops.push({
          kind: pushMatch[1] as 'put' | 'fold',
          ingredient,
          bowl: ordinalNumber(pushMatch[3]),
          span,
        });
        continue;
      }

      const arithmetic = lower.match(/^(add|remove|combine|divide)\s+(.+)$/);
      if (arithmetic) {
        const ingredient = findIngredient(arithmetic[2], ingredients);
        if (!ingredient) {
          return { title, ingredients, ops, error: `Unknown ingredient in "${statement}".`, span };
        }
        ops.push({
          kind: arithmetic[1] as 'add' | 'remove' | 'combine' | 'divide',
          ingredient,
          span,
        });
        continue;
      }

      return { title, ingredients, ops, error: `Unknown Chef statement "${statement}".`, span };
    }
  }

  return { title, ingredients, ops };
}

function emptyState(program: ChefProgram): ChefMachineState {
  return {
    title: program.title,
    ingredients: program.ingredients,
    bowls: [],
    dishes: [],
    serves: 0,
    lastAction: null,
    halted: false,
  };
}

export function compileChefTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<ChefMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const program = parseChefProgram(code);

  if (program.error) {
    return [
      {
        stepIndex: 0,
        activeSpan: program.span ?? null,
        narration: `I can't cook this yet: ${program.error}`,
        output: '',
        machineState: emptyState(program),
        isHalted: true,
        error: program.error,
      },
    ];
  }

  const ingredientMap = new Map(program.ingredients.map((ingredient) => [ingredient.name, ingredient]));
  const bowls = new Map<number, ChefStackItem[]>();
  const dishes = new Map<number, ChefStackItem[]>();
  let serves = 0;
  let lastAction: ChefAction | null = null;
  let output = '';
  let halted = false;
  let executed = 0;

  const getBowl = (number: number): ChefStackItem[] => {
    const existing = bowls.get(number);
    if (existing) return existing;
    const created: ChefStackItem[] = [];
    bowls.set(number, created);
    return created;
  };

  const getDish = (number: number): ChefStackItem[] => {
    const existing = dishes.get(number);
    if (existing) return existing;
    const created: ChefStackItem[] = [];
    dishes.set(number, created);
    return created;
  };

  const snapshot = (): ChefMachineState => ({
    title: program.title,
    ingredients: program.ingredients.map((ingredient) => ({ ...ingredient })),
    bowls: Array.from(bowls.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([number, items]) => ({ number, items: items.map((item) => ({ ...item })) })),
    dishes: Array.from(dishes.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([number, items]) => ({ number, items: items.map((item) => ({ ...item })) })),
    serves,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<ChefMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration: `${program.title} is loaded with ${program.ingredients.length} ingredient${program.ingredients.length === 1 ? '' : 's'}. The mixing bowls are empty.`,
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    narration: string,
    extras: { isHalted?: boolean; error?: string } = {},
  ) => {
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration,
      output,
      machineState: snapshot(),
      ...extras,
    });
  };

  for (const op of program.ops) {
    if (executed >= limit) break;
    let narration = '';
    let error: string | undefined;

    if (op.kind === 'put' || op.kind === 'fold') {
      const ingredient = ingredientMap.get(op.ingredient) as ChefIngredient;
      getBowl(op.bowl).push({
        value: ingredient.value,
        liquid: ingredient.measure === 'liquid',
      });
      narration = `${op.kind === 'put' ? 'Put' : 'Fold'} ${ingredient.name} (${ingredient.value}) into mixing bowl ${op.bowl}.`;
    } else if (
      op.kind === 'add' ||
      op.kind === 'remove' ||
      op.kind === 'combine' ||
      op.kind === 'divide'
    ) {
      const ingredient = ingredientMap.get(op.ingredient) as ChefIngredient;
      const bowl = getBowl(1);
      const top = bowl[bowl.length - 1];
      if (!top) {
        error = `Mixing bowl 1 is empty, so ${op.kind} has nothing to work on.`;
        narration = error;
      } else if (op.kind === 'divide' && ingredient.value === 0) {
        error = 'Cannot divide by zero.';
        narration = error;
      } else {
        if (op.kind === 'add') top.value += ingredient.value;
        if (op.kind === 'remove') top.value -= ingredient.value;
        if (op.kind === 'combine') top.value *= ingredient.value;
        if (op.kind === 'divide') top.value = Math.trunc(top.value / ingredient.value);
        narration = `${op.kind} ${ingredient.name} (${ingredient.value}). Mixing bowl 1 top is now ${top.value}.`;
      }
    } else if (op.kind === 'liquefy') {
      for (const item of getBowl(op.bowl)) item.liquid = true;
      narration = `Liquefy the contents of mixing bowl ${op.bowl}. They will print as numbers.`;
    } else if (op.kind === 'clean') {
      getBowl(op.bowl).length = 0;
      narration = `Clean mixing bowl ${op.bowl}.`;
    } else if (op.kind === 'stir') {
      const bowl = getBowl(op.bowl);
      const depth = Math.min(op.minutes, bowl.length);
      if (depth > 0) {
        const items = bowl.splice(bowl.length - depth, depth);
        bowl.push(items[items.length - 1], ...items.slice(0, -1));
      }
      narration = `Stir mixing bowl ${op.bowl} for ${op.minutes} minutes, rotating the top ${depth} item${depth === 1 ? '' : 's'}.`;
    } else if (op.kind === 'pour') {
      const bowl = getBowl(op.bowl);
      const dish = getDish(op.dish);
      dish.push(...bowl);
      bowl.length = 0;
      narration = `Pour mixing bowl ${op.bowl} into baking dish ${op.dish}.`;
    } else if (op.kind === 'serves') {
      serves = op.count;
      narration = `Serve ${serves} portion${serves === 1 ? '' : 's'}.`;
    }

    lastAction = {
      id: executed,
      label: op.kind,
      detail: error ?? narration,
    };
    pushStep(op.span, narration, error ? { isHalted: true, error } : {});
    executed += 1;
    if (error) return steps;
  }

  const dishNumbers = Array.from(dishes.keys()).sort((left, right) => left - right);
  for (const dishNumber of dishNumbers) {
    const dish = dishes.get(dishNumber) as ChefStackItem[];
    const text = dish
      .map((item) => (item.liquid ? `${item.value}` : String.fromCharCode(item.value)))
      .join('');
    output += `${text}\n`;
  }

  halted = true;
  lastAction = {
    id: executed,
    label: 'bake',
    detail: `Bake ${dishNumbers.length} baking dish${dishNumbers.length === 1 ? '' : 'es'}.`,
  };
  pushStep(null, `Bake the dishes. Output: ${JSON.stringify(output.trimEnd())}.`, {
    isHalted: true,
  });

  return steps;
}
