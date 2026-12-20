import type { ExecutionStep, TokenSpan } from '../../types/cartridge';

const CELL_COUNT = 8;

export type QCellState = '0' | '1' | 'super';

export interface QCellView {
  index: number;
  state: QCellState;
  groupId: number | null;
  flip: boolean;
}

export interface QGroupView {
  id: number;
  cells: number[];
}

export interface QtapeAction {
  id: number;
  label: string;
  detail: string;
}

export interface QtapeMachineState {
  cells: QCellView[];
  groups: QGroupView[];
  pointer: number;
  lastMeasurement: number | null;
  lastAction: QtapeAction | null;
  halted: boolean;
}

interface QCell {
  state: QCellState;
  groupId: number | null;
  flip: boolean;
}

interface QGroup {
  id: number;
  cells: number[];
}

interface QCommand {
  text: string;
  span: TokenSpan;
}

function parseCommands(code: string): QCommand[] {
  const commands: QCommand[] = [];
  let index = 0;
  while (index < code.length) {
    if (/\s/.test(code[index])) {
      index += 1;
      continue;
    }
    if (code.slice(index, index + 4).toUpperCase() === 'CNOT') {
      commands.push({ text: 'CNOT', span: { from: index, to: index + 4 } });
      index += 4;
      continue;
    }
    const char = code[index];
    if ('><XHM'.includes(char)) {
      commands.push({ text: char, span: { from: index, to: index + 1 } });
    }
    index += 1;
  }
  return commands;
}

function collapseBit(groupId: number, step: number): number {
  let value = (groupId + 1) * 374761393 + step * 668265263;
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  value ^= value >>> 16;
  return (value >>> 0) & 1;
}


export function compileQtapeTrace(
  code: string,
  _input = '',
  maxSteps = 5000,
): ExecutionStep<QtapeMachineState>[] {
  const limit = Math.max(1, maxSteps);
  const commands = parseCommands(code);
  const cells: QCell[] = Array.from({ length: CELL_COUNT }, () => ({
    state: '0',
    groupId: null,
    flip: false,
  }));
  const groups = new Map<number, QGroup>();
  let nextGroupId = 1;
  let pointer = 0;
  let lastMeasurement: number | null = null;
  let lastAction: QtapeAction | null = null;
  let halted = false;
  let output = '';
  let executed = 0;

  const snapshot = (): QtapeMachineState => ({
    cells: cells.map((cell, index) => ({
      index,
      state: cell.state,
      groupId: cell.groupId,
      flip: cell.flip,
    })),
    groups: Array.from(groups.values()).map((group) => ({
      id: group.id,
      cells: [...group.cells],
    })),
    pointer,
    lastMeasurement,
    lastAction,
    halted,
  });

  const steps: ExecutionStep<QtapeMachineState>[] = [
    {
      stepIndex: 0,
      activeSpan: null,
      narration:
        'The tape starts as eight definite 0 cells. H creates a 50/50 superposition, CNOT entangles neighbours, and M collapses a shared group.',
      output,
      machineState: snapshot(),
    },
  ];

  const pushStep = (
    span: TokenSpan | null,
    detail: string,
    extras: { isHalted?: boolean } = {},
  ) => {
    lastAction = { id: executed, label: 'gate', detail };
    steps.push({
      stepIndex: steps.length,
      activeSpan: span,
      narration: detail,
      output,
      machineState: snapshot(),
      ...extras,
    });
    executed += 1;
  };

  for (const command of commands) {
    if (executed >= limit) break;
    const cell = cells[pointer];
    let detail = '';

    if (command.text === '>') {
      pointer = (pointer + 1) % CELL_COUNT;
      detail = `Move pointer right to ${pointer}.`;
    } else if (command.text === '<') {
      pointer = (pointer - 1 + CELL_COUNT) % CELL_COUNT;
      detail = `Move pointer left to ${pointer}.`;
    } else if (command.text === 'X') {
      if (cell.state === 'super') {
        cell.flip = !cell.flip;
        detail = `Flip the phase of cell ${pointer} inside group G${cell.groupId}.`;
      } else {
        cell.state = cell.state === '0' ? '1' : '0';
        detail = `Flip cell ${pointer} to ${cell.state}.`;
      }
    } else if (command.text === 'H') {
      if (cell.state === 'super') {
        detail = `Cell ${pointer} is already in superposition.`;
      } else {
        const group: QGroup = { id: nextGroupId++, cells: [pointer] };
        groups.set(group.id, group);
        cell.state = 'super';
        cell.groupId = group.id;
        cell.flip = false;
        detail = `Hadamard puts cell ${pointer} into 50/50 superposition as group G${group.id}.`;
      }
    } else if (command.text === 'CNOT') {
      const target = pointer + 1;
      if (target >= CELL_COUNT) {
        detail = 'CNOT needs a cell to the right.';
      } else if (cell.state === '0') {
        detail = `Control ${pointer} is 0, so target ${target} is unchanged.`;
      } else if (cell.state === '1') {
        const targetCell = cells[target];
        if (targetCell.state === 'super') targetCell.flip = !targetCell.flip;
        else targetCell.state = targetCell.state === '0' ? '1' : '0';
        detail = `Control ${pointer} is 1, so flip target ${target}.`;
      } else {
        const group = groups.get(cell.groupId as number);
        const targetCell = cells[target];
        if (group && targetCell.state !== 'super') {
          const value = targetCell.state === '1' ? 1 : 0;
          targetCell.state = 'super';
          targetCell.groupId = group.id;
          targetCell.flip = (value === 1) !== cell.flip;
          group.cells.push(target);
          detail = `CNOT entangles control ${pointer} with target ${target} in G${group.id}.`;
        } else {
          detail = `CNOT leaves target ${target} alone because it is already in a group.`;
        }
      }
    } else if (command.text === 'M') {
      if (cell.state !== 'super') {
        lastMeasurement = cell.state === '1' ? 1 : 0;
        detail = `Measure cell ${pointer}: ${lastMeasurement}.`;
      } else {
        const group = groups.get(cell.groupId as number);
        if (group) {
          const currentFlip = cell.flip;
          const base = collapseBit(group.id, executed);
          for (const index of group.cells) {
            const member = cells[index];
            member.state = (base ^ (member.flip ? 1 : 0)) === 1 ? '1' : '0';
            member.groupId = null;
            member.flip = false;
          }
          groups.delete(group.id);
          lastMeasurement = (base ^ (currentFlip ? 1 : 0)) === 1 ? 1 : 0;
          detail = `Measure G${group.id}: the shared bit collapses to ${base}, so cell ${pointer} is ${lastMeasurement} and ${group.cells.length - 1} partner${group.cells.length === 2 ? '' : 's'} collapse too.`;
        }
      }
      output += `${lastMeasurement}`;
    }

    pushStep(command.span, detail);
  }

  if (executed >= limit) {
    const message = `Stopped at ${limit.toLocaleString()} steps to prevent an infinite loop. Step back or edit to try a different path.`;
    pushStep(null, message, { isHalted: true });
    steps[steps.length - 1] = { ...steps[steps.length - 1], error: message };
    return steps;
  }

  halted = true;
  pushStep(null, 'The quantum-inspired tape script is complete.', { isHalted: true });
  return steps;
}
