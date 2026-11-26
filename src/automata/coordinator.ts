import { parseState } from '../data/elevatorMachine';
import type { InputSymbol } from '../data/elevatorMachine';

export function addRequest(pending: readonly number[], floor: number): number[] {
  return pending.includes(floor) ? [...pending] : [...pending, floor];
}

export function nextInput(state: string, pending: readonly number[]): InputSymbol | null {
  const parsed = parseState(state);
  switch (parsed.kind) {
    case 'EMERGENCY':
      return null;
    case 'UP':
    case 'DOWN':
      return 'ARRIVE';
    case 'OPEN':
      return 'TIMER';
    case 'IDLE': {
      const target = pending[0];
      return target === undefined ? null : (`REQ@${target}` as InputSymbol);
    }
  }
}

export function consumeInput(input: InputSymbol, pending: readonly number[]): number[] {
  if (!input.startsWith('REQ@')) return [...pending];
  const floor = Number(input.slice(4));
  return pending.filter((value) => value !== floor);
}
