import { MooreMachine } from './MooreMachine';
import { MealyMachine } from './MealyMachine';
import type { MealySpec, MooreSpec, OutputSymbol } from './types';
import { transitionKey } from './types';

export function mooreToMealySpec<S extends string, I extends string, O extends OutputSymbol>(
  spec: MooreSpec<S, I, O>,
): MealySpec<S, I, O> {
  const delta = {} as MealySpec<S, I, O>['delta'];

  for (const state of spec.states) {
    const row = {} as MealySpec<S, I, O>['delta'][S];
    for (const input of spec.inputs) {
      const next = spec.delta[state][input];
      row[input] = { next, output: spec.lambda[next] };
    }
    delta[state] = row;
  }

  return {
    id: `${spec.id}-mealy`,
    states: spec.states,
    inputs: spec.inputs,
    outputs: spec.outputs,
    initial: spec.initial,
    delta,
    ignored: spec.ignored,
  };
}

export function mealyToMooreSpec<S extends string, I extends string, O extends OutputSymbol>(
  spec: MealySpec<S, I, O>,
): MooreSpec<`${S}|${string}`, I, O> {
  type ConvertedState = `${S}|${string}`;

  const initialOutput = spec.delta[spec.initial][spec.inputs[0]!].output;
  const initial = `${spec.initial}|${initialOutput.id}` as ConvertedState;
  const seen = new Set<ConvertedState>([initial]);
  const pending: ConvertedState[] = [initial];
  const delta = {} as MooreSpec<ConvertedState, I, O>['delta'];
  const lambda = {} as MooreSpec<ConvertedState, I, O>['lambda'];
  const outputById = new Map(spec.outputs.map((output) => [output.id, output]));

  while (pending.length > 0) {
    const combined = pending.shift()!;
    const separator = combined.lastIndexOf('|');
    const base = combined.slice(0, separator) as S;
    const sourceOutput = outputById.get(combined.slice(separator + 1))!;

    const row = {} as Record<I, ConvertedState>;
    lambda[combined] = sourceOutput;

    for (const input of spec.inputs) {
      const transition = spec.delta[base][input];
      const target = `${transition.next}|${transition.output.id}` as ConvertedState;
      row[input] = target;
      if (!seen.has(target)) {
        seen.add(target);
        pending.push(target);
      }
    }
    delta[combined] = row;
  }

  const ignored = new Set<string>();
  for (const combined of seen) {
    const separator = combined.lastIndexOf('|');
    const base = combined.slice(0, separator);
    for (const input of spec.inputs) {
      if (spec.ignored.has(transitionKey(base, input))) {
        ignored.add(transitionKey(combined, input));
      }
    }
  }

  return {
    id: `${spec.id}-moore`,
    states: [...seen],
    inputs: spec.inputs,
    outputs: spec.outputs,
    initial,
    delta,
    lambda,
    ignored,
  };
}

export function toMooreMachine<S extends string, I extends string, O extends OutputSymbol>(
  machine: MealyMachine<S, I, O>,
): MooreMachine<`${S}|${string}`, I, O> {
  return new MooreMachine(mealyToMooreSpec(machine.spec));
}

export function toMealyMachine<S extends string, I extends string, O extends OutputSymbol>(
  machine: MooreMachine<S, I, O>,
): MealyMachine<S, I, O> {
  return new MealyMachine(mooreToMealySpec(machine.spec));
}
