import type { MealySpec, OutputSymbol, StepResult, Transducer } from './types';

export class MealyMachine<S extends string, I extends string, O extends OutputSymbol>
  implements Transducer<S, I, O>
{
  readonly states: readonly S[];
  readonly inputs: readonly I[];
  readonly outputs: readonly O[];
  readonly initial: S;
  readonly spec: MealySpec<S, I, O>;

  constructor(spec: MealySpec<S, I, O>) {
    this.spec = spec;
    this.states = spec.states;
    this.inputs = spec.inputs;
    this.outputs = spec.outputs;
    this.initial = spec.initial;
  }

  transitionOf(state: S, input: I): { next: S; output: O } {
    return this.spec.delta[state][input];
  }

  step(state: S, input: I): StepResult<S, O> {
    return this.transitionOf(state, input);
  }
}
