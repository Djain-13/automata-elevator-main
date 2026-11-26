import type { MealySpec, MooreSpec, OutputSymbol } from './types';
import { transitionKey } from './types';

export type ValidationResult = { valid: boolean; errors: string[] };

export function reachableStates<S extends string, I extends string>(
  inputs: readonly I[],
  initial: S,
  next: (state: S, input: I) => S,
): Set<S> {
  const reachable = new Set<S>([initial]);
  const queue: S[] = [initial];

  while (queue.length > 0) {
    const state = queue.shift()!;
    for (const input of inputs) {
      const target = next(state, input);
      if (!reachable.has(target)) {
        reachable.add(target);
        queue.push(target);
      }
    }
  }

  return reachable;
}

function validateBase<S extends string, I extends string>(
  states: readonly S[],
  inputs: readonly I[],
  initial: S,
): string[] {
  const errors: string[] = [];
  if (new Set(states).size !== states.length) errors.push('Duplicate states');
  if (new Set(inputs).size !== inputs.length) errors.push('Duplicate input symbols');
  if (!states.includes(initial)) errors.push('Initial state is not in the state set');
  return errors;
}

export function validateMoore<S extends string, I extends string, O extends OutputSymbol>(
  spec: MooreSpec<S, I, O>,
): ValidationResult {
  const errors = validateBase(spec.states, spec.inputs, spec.initial);

  for (const state of spec.states) {
    const row = spec.delta[state];
    if (!row) {
      errors.push(`Missing transition row for ${state}`);
      continue;
    }
    for (const input of spec.inputs) {
      const target = row[input];
      if (!spec.states.includes(target)) {
        errors.push(`Undefined target for ${transitionKey(state, input)}`);
      }
    }
    if (!spec.lambda[state]) errors.push(`Missing output for ${state}`);
  }

  const reachable = reachableStates(spec.inputs, spec.initial, (state, input) =>
    spec.delta[state][input],
  );
  for (const state of spec.states) {
    if (!reachable.has(state)) errors.push(`Unreachable state: ${state}`);
  }

  return { valid: errors.length === 0, errors };
}

export function validateMealy<S extends string, I extends string, O extends OutputSymbol>(
  spec: MealySpec<S, I, O>,
): ValidationResult {
  const errors = validateBase(spec.states, spec.inputs, spec.initial);

  for (const state of spec.states) {
    const row = spec.delta[state];
    if (!row) {
      errors.push(`Missing transition row for ${state}`);
      continue;
    }
    for (const input of spec.inputs) {
      const transition = row[input];
      if (!transition || !spec.states.includes(transition.next)) {
        errors.push(`Invalid transition for ${transitionKey(state, input)}`);
      }
    }
  }

  const reachable = reachableStates(spec.inputs, spec.initial, (state, input) =>
    spec.delta[state][input].next,
  );
  for (const state of spec.states) {
    if (!reachable.has(state)) errors.push(`Unreachable state: ${state}`);
  }

  return { valid: errors.length === 0, errors };
}
