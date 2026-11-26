import type { MealySpec, MooreSpec } from '../automata/types';
import { parseState } from './elevatorMachine';
import type { ElevatorOutput, InputSymbol } from './elevatorMachine';

export type ViewTransition = { next: string; output: ElevatorOutput };

export type MachineViewSpec = {
  id: string;
  states: readonly string[];
  inputs: readonly string[];
  outputs: readonly ElevatorOutput[];
  initial: string;
  ignored: ReadonlySet<string>;
  mealy: boolean;
  delta: Record<string, Record<string, ViewTransition>>;
};

type SourceSpec =
  | MooreSpec<string, InputSymbol, ElevatorOutput>
  | MealySpec<string, InputSymbol, ElevatorOutput>;

export function buildMachineView(spec: SourceSpec): MachineViewSpec {
  const mealy = !('lambda' in spec);
  const delta: Record<string, Record<string, ViewTransition>> = {};

  for (const state of spec.states) {
    const row: Record<string, ViewTransition> = {};
    for (const input of spec.inputs) {
      if (mealy) {
        row[input] = spec.delta[state][input];
      } else {
        const next = spec.delta[state][input];
        row[input] = { next, output: spec.lambda[next] };
      }
    }
    delta[state] = row;
  }

  return {
    id: spec.id,
    states: spec.states,
    inputs: spec.inputs,
    outputs: spec.outputs,
    initial: spec.initial,
    ignored: spec.ignored,
    mealy,
    delta,
  };
}

export function outputLabel(output: ElevatorOutput): string {
  if (output.alarm) return 'ALARM';
  if (output.doors === 'open') return `OPEN${output.display}`;
  if (output.motor === 'up') return `UP${output.display}`;
  if (output.motor === 'down') return `DOWN${output.display}`;
  return `STOP${output.display}`;
}

const inputAbbreviations: Record<string, string> = {
  ARRIVE: 'A',
  TIMER: 'T',
  EMERGENCY: 'X',
  RESET: 'S',
};

export function inputAbbrev(input: string): string {
  if (input.startsWith('REQ@')) return `R${input.slice(4)}`;
  return inputAbbreviations[input] ?? input;
}

export function outputAbbrev(output: ElevatorOutput): string {
  if (output.alarm) return 'AL';
  if (output.doors === 'open') return `O${output.display}`;
  if (output.motor === 'up') return `U${output.display}`;
  if (output.motor === 'down') return `D${output.display}`;
  return `I${output.display}`;
}

export function stateAbbrev(state: string): string {
  const parsed = parseState(state);
  switch (parsed.kind) {
    case 'IDLE':
      return `I ${parsed.floor}`;
    case 'OPEN':
      return `O ${parsed.floor}`;
    case 'UP':
      return `U ${parsed.floor}>${parsed.target}`;
    case 'DOWN':
      return `D ${parsed.floor}>${parsed.target}`;
    case 'EMERGENCY':
      return 'EM';
  }
}
