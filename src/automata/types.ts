export type OutputSymbol = { readonly id: string };

export type StepResult<S extends string, O> = {
  next: S;
  output: O;
};

export type MooreSpec<S extends string, I extends string, O extends OutputSymbol> = {
  readonly id: string;
  readonly states: readonly S[];
  readonly inputs: readonly I[];
  readonly outputs: readonly O[];
  readonly initial: S;
  readonly delta: Record<S, Record<I, S>>;
  readonly lambda: Record<S, O>;
  readonly ignored: ReadonlySet<string>;
};

export type MealySpec<S extends string, I extends string, O extends OutputSymbol> = {
  readonly id: string;
  readonly states: readonly S[];
  readonly inputs: readonly I[];
  readonly outputs: readonly O[];
  readonly initial: S;
  readonly delta: Record<S, Record<I, { next: S; output: O }>>;
  readonly ignored: ReadonlySet<string>;
};

export interface Transducer<S extends string, I extends string, O> {
  readonly states: readonly S[];
  readonly inputs: readonly I[];
  readonly outputs: readonly O[];
  readonly initial: S;
  step(state: S, input: I): StepResult<S, O>;
}

export function transitionKey(state: string, input: string): string {
  return `${state}|${input}`;
}
