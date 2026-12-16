import type { LanguageCartridge } from '../../types/cartridge';
import { ChefStage } from './ChefStage';
import { compileChefTrace, type ChefMachineState } from './interpreter';

const hello = `Hello World Soufflé.

Ingredients.
72 g h
101 g e
108 g l1
108 g l2
111 g o1
32 g sp
87 g w
111 g o2
114 g r
108 g l3
100 g d
33 g excl

Method.
Put h into 1st mixing bowl.
Put e into 1st mixing bowl.
Put l1 into 1st mixing bowl.
Put l2 into 1st mixing bowl.
Put o1 into 1st mixing bowl.
Put sp into 1st mixing bowl.
Put w into 1st mixing bowl.
Put o2 into 1st mixing bowl.
Put r into 1st mixing bowl.
Put l3 into 1st mixing bowl.
Put d into 1st mixing bowl.
Put excl into 1st mixing bowl.
Pour contents of the 1st mixing bowl into the 1st baking dish.
Serves 12.`;

const addition = `Addition Cake.

Ingredients.
2 ml sugar
3 ml butter

Method.
Put sugar into mixing bowl.
Add butter.
Pour contents of the mixing bowl into the baking dish.
Serves 2.`;

const fibonacci = `Fibonacci Caramel.

Ingredients.
8 ml prev
13 ml next

Method.
Put prev into mixing bowl.
Add next.
Pour contents of the mixing bowl into the baking dish.
Serves 1.`;

const stirring = `Stack Stirring Demo.

Ingredients.
1 ml a
2 ml b
3 ml c

Method.
Put a into mixing bowl.
Put b into mixing bowl.
Put c into mixing bowl.
Stir mixing bowl for 3 minutes.
Pour contents of the mixing bowl into the baking dish.
Serves 3.`;

const liquefy = `Liquid Lunch.

Ingredients.
65 g letter

Method.
Put letter into mixing bowl.
Liquefy contents of the mixing bowl.
Pour contents of the mixing bowl into the baking dish.
Serves 1.`;

export const chefCartridge: LanguageCartridge<ChefMachineState> = {
  id: 'chef',
  name: 'Chef',
  category: 'esoteric',
  difficulty: 'intermediate',
  dsaConceptTag: 'Multi-Stack Manipulation',
  summary:
    'Chef is a language shaped like a recipe. Ingredients become values, mixing bowls are stacks, and the method manipulates them before the dishes are baked into output.',
  dsaTakeaway:
    'Each bowl is a LIFO stack and each ingredient is a named constant. The method is a program counter over stack operations, and baking is the final reduction from stacks to output.',
  cheatSheet: [
    {
      command: 'Put <ing> into bowl',
      label: 'Push an ingredient',
      description: 'Push the ingredient value onto a numbered mixing bowl.',
      trySnippet: addition,
      displaySnippet: 'recipe: put sugar, then butter',
    },
    {
      command: 'Add / Remove / Combine / Divide',
      label: 'Bowl arithmetic',
      description: 'Change the top item of mixing bowl 1 using an ingredient value.',
      trySnippet: addition,
      displaySnippet: 'recipe: put 2, add 3',
    },
    {
      command: 'Stir bowl for N minutes',
      label: 'Roll the stack',
      description: 'Rotate the top N items of the bowl once.',
      trySnippet: stirring,
      displaySnippet: 'recipe: put 1, 2, 3 then stir',
    },
    {
      command: 'Liquefy contents',
      label: 'Switch to numeric output',
      description: 'Mark every item in the bowl as liquid so baking prints numbers instead of characters.',
      trySnippet: liquefy,
      displaySnippet: 'recipe: print 65 as a number instead of A',
    },
    {
      command: 'Pour into baking dish',
      label: 'Move the stack',
      description: 'Append the bowl contents to a baking dish and empty the bowl.',
      trySnippet: addition,
      displaySnippet: 'recipe: pour bowl 1 into dish 1',
    },
    {
      command: 'Serves N',
      label: 'Set servings',
      description: 'Record how many portions the recipe serves.',
      trySnippet: addition,
      displaySnippet: 'recipe: serves 2',
    },
  ],
  examples: [
    {
      id: 'hello-souffle',
      title: 'Hello World Soufflé',
      description:
        'Each character code is an ingredient. They go into one bowl, pour into a dish, and bake as text.',
      code: hello,
    },
    {
      id: 'fibonacci-caramel',
      title: 'Fibonacci Caramel',
      description:
        'Two consecutive Fibonacci numbers, 8 and 13, are added to make the next one, 21.',
      code: fibonacci,
    },
    {
      id: 'addition-cake',
      title: 'Addition Cake',
      description: 'Put 2 in the bowl, add 3, pour, and bake as a number.',
      code: addition,
    },
    {
      id: 'stirring-demo',
      title: 'Stack Stirring Demo',
      description:
        'The bowl holds 1, 2, 3. Stirring the top three items rotates the stack before it is poured.',
      code: stirring,
    },
  ],
  compileTrace: compileChefTrace,
  StageComponent: ChefStage,
};
