import { parseState } from '../../data/elevatorMachine';

export type Position = { x: number; y: number };

const groupOffset: Record<string, number> = {
  IDLE: 0,
  OPEN: 110,
  UP: 230,
  DOWN: 450,
  EMERGENCY: 690,
};

const columnsPerGroup = 5;
const columnWidth = 200;
const rowHeight = 92;

export function layoutStates(states: readonly string[]): Record<string, Position> {
  const counters: Record<string, number> = {
    IDLE: 0,
    OPEN: 0,
    UP: 0,
    DOWN: 0,
    EMERGENCY: 0,
  };

  const positions: Record<string, Position> = {};
  for (const state of states) {
    const kind = parseState(state).kind;
    const index = counters[kind]++;
    positions[state] = {
      x: (index % columnsPerGroup) * columnWidth,
      y: groupOffset[kind] + Math.floor(index / columnsPerGroup) * rowHeight,
    };
  }
  return positions;
}
