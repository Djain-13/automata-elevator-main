import type { MooreSpec, OutputSymbol, StepResult, Transducer } from './types';

export class MooreMachine<S extends string, I extends string, O extends OutputSymbol>
  implements Transducer<S, I, O>
{
  readonly states: readonly S[];
  readonly inputs: readonly I[];
  readonly outputs: readonly O[];
  readonly initial: S;
  readonly spec: MooreSpec<S, I, O>;

  constructor(spec: MooreSpec<S, I, O>) {
    this.spec = spec;
    this.states = spec.states;
    this.inputs = spec.inputs;
    this.outputs = spec.outputs;
    this.initial = spec.initial;
  }

  outputOf(state: S): O {
    return this.spec.lambda[state];
  }

  nextOf(state: S, input: I): S {
    return this.spec.delta[state][input];
  }

  step(state: S, input: I): StepResult<S, O> {
    const next = this.nextOf(state, input);
    return { next, output: this.outputOf(next) };
  }
}
