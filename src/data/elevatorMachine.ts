import { MealyMachine } from '../automata/MealyMachine';
import { MooreMachine } from '../automata/MooreMachine';
import { mooreToMealySpec } from '../automata/converters';
import { transitionKey } from '../automata/types';
import type { MealySpec, MooreSpec, OutputSymbol } from '../automata/types';

export type InputSymbol = `REQ@${number}` | 'ARRIVE' | 'TIMER' | 'EMERGENCY' | 'RESET';

export type ElevatorOutput = OutputSymbol & {
  readonly display: number;
  readonly doors: 'open' | 'closed';
  readonly motor: 'up' | 'down' | 'stopped';
  readonly alarm: boolean;
};

export type ParsedState = {
  kind: 'IDLE' | 'OPEN' | 'UP' | 'DOWN' | 'EMERGENCY';
  floor: number;
  target: number | null;
};

export type ElevatorModel = {
  floors: number;
  mooreSpec: MooreSpec<string, InputSymbol, ElevatorOutput>;
  mealySpec: MealySpec<string, InputSymbol, ElevatorOutput>;
  moore: MooreMachine<string, InputSymbol, ElevatorOutput>;
  mealy: MealyMachine<string, InputSymbol, ElevatorOutput>;
};

const idlePattern = /^(IDLE|OPEN)@(\d+)$/;
const movePattern = /^(UP|DOWN)@(\d+)>(\d+)$/;

export function parseState(state: string): ParsedState {
  if (state === 'EMERGENCY') {
    return { kind: 'EMERGENCY', floor: 0, target: null };
  }
  const idle = idlePattern.exec(state);
  if (idle) {
    return {
      kind: idle[1] as 'IDLE' | 'OPEN',
      floor: Number(idle[2]),
      target: null,
    };
  }
  const move = movePattern.exec(state);
  if (move) {
    return {
      kind: move[1] as 'UP' | 'DOWN',
      floor: Number(move[2]),
      target: Number(move[3]),
    };
  }
  throw new Error(`Unknown elevator state: ${state}`);
}

export function floorOf(state: string): number {
  return parseState(state).floor;
}

export function stateLabel(state: string): string {
  const parsed = parseState(state);
  switch (parsed.kind) {
    case 'IDLE':
      return `Idle at ${parsed.floor}`;
    case 'OPEN':
      return `Doors open at ${parsed.floor}`;
    case 'UP':
      return `Going up, floor ${parsed.floor} → ${parsed.target}`;
    case 'DOWN':
      return `Going down, floor ${parsed.floor} → ${parsed.target}`;
    case 'EMERGENCY':
      return 'Emergency stop';
  }
}

function makeOutput(id: string, display: number, doors: 'open' | 'closed', motor: 'up' | 'down' | 'stopped', alarm: boolean): ElevatorOutput {
  return { id, display, doors, motor, alarm };
}

function buildStates(floors: number): string[] {
  const range = Array.from({ length: floors }, (_, index) => index + 1);
  const states: string[] = [];
  for (const floor of range) states.push(`IDLE@${floor}`);
  for (const floor of range) states.push(`OPEN@${floor}`);
  for (const from of range) {
    for (const to of range) {
      if (to > from) states.push(`UP@${from}>${to}`);
      if (to < from) states.push(`DOWN@${from}>${to}`);
    }
  }
  states.push('EMERGENCY');
  return states;
}

function buildOutputs(states: readonly string[]): ElevatorOutput[] {
  return states.map((state) => {
    const parsed = parseState(state);
    switch (parsed.kind) {
      case 'IDLE':
        return makeOutput(`idle@${parsed.floor}`, parsed.floor, 'closed', 'stopped', false);
      case 'OPEN':
        return makeOutput(`open@${parsed.floor}`, parsed.floor, 'open', 'stopped', false);
      case 'UP':
        return makeOutput(`up@${parsed.floor}`, parsed.floor, 'closed', 'up', false);
      case 'DOWN':
        return makeOutput(`down@${parsed.floor}`, parsed.floor, 'closed', 'down', false);
      case 'EMERGENCY':
        return makeOutput('alarm', 0, 'closed', 'stopped', true);
    }
  });
}

function buildInputs(floors: number): InputSymbol[] {
  const requests: InputSymbol[] = Array.from(
    { length: floors },
    (_, index) => `REQ@${index + 1}` as InputSymbol,
  );
  return [...requests, 'ARRIVE', 'TIMER', 'EMERGENCY', 'RESET'];
}

export function createElevatorModel(floors: number): ElevatorModel {
  const states = buildStates(floors);
  const inputs = buildInputs(floors);
  const outputs = buildOutputs(states);
  const outputById = new Map(outputs.map((output) => [output.id, output]));
  const ignored = new Set<string>();
  const delta = {} as MooreSpec<string, InputSymbol, ElevatorOutput>['delta'];
  const lambda = {} as MooreSpec<string, InputSymbol, ElevatorOutput>['lambda'];

  for (const state of states) {
    const parsed = parseState(state);
    lambda[state] = outputById.get(
      parsed.kind === 'IDLE' ? `idle@${parsed.floor}`
        : parsed.kind === 'OPEN' ? `open@${parsed.floor}`
          : parsed.kind === 'UP' ? `up@${parsed.floor}`
            : parsed.kind === 'DOWN' ? `down@${parsed.floor}`
              : 'alarm',
    )!;

    const row = {} as Record<InputSymbol, string>;
    for (const input of inputs) {
      let next = state;
      let handled = false;

      if (input === 'EMERGENCY') {
        next = 'EMERGENCY';
        handled = true;
      } else if (input === 'RESET' && parsed.kind === 'EMERGENCY') {
        next = `IDLE@1`;
        handled = true;
      } else if (input.startsWith('REQ@') && parsed.kind === 'IDLE') {
        const target = Number(input.slice(4));
        next = target === parsed.floor
          ? `OPEN@${parsed.floor}`
          : target > parsed.floor
            ? `UP@${parsed.floor}>${target}`
            : `DOWN@${parsed.floor}>${target}`;
        handled = true;
      } else if (input === 'ARRIVE' && parsed.kind === 'UP' && parsed.target !== null) {
        const following = parsed.floor + 1;
        next = following === parsed.target ? `OPEN@${parsed.target}` : `UP@${following}>${parsed.target}`;
        handled = true;
      } else if (input === 'ARRIVE' && parsed.kind === 'DOWN' && parsed.target !== null) {
        const following = parsed.floor - 1;
        next = following === parsed.target ? `OPEN@${parsed.target}` : `DOWN@${following}>${parsed.target}`;
        handled = true;
      } else if (input === 'TIMER' && parsed.kind === 'OPEN') {
        next = `IDLE@${parsed.floor}`;
        handled = true;
      }

      if (!handled) {
        ignored.add(transitionKey(state, input));
      }
      row[input] = next;
    }
    delta[state] = row;
  }

  const mooreSpec: MooreSpec<string, InputSymbol, ElevatorOutput> = {
    id: 'elevator-moore',
    states,
    inputs,
    outputs,
    initial: 'IDLE@1',
    delta,
    lambda,
    ignored,
  };
  const mealySpec = mooreToMealySpec(mooreSpec);

  return {
    floors,
    mooreSpec,
    mealySpec,
    moore: new MooreMachine(mooreSpec),
    mealy: new MealyMachine(mealySpec),
  };
}
