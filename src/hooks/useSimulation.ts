import { useReducer, useRef } from 'react';
import { addRequest, consumeInput, nextInput } from '../automata/coordinator';
import { transitionKey } from '../automata/types';
import { validateMealy, validateMoore } from '../automata/validation';
import { createElevatorModel, parseState } from '../data/elevatorMachine';
import type { ElevatorModel, ElevatorOutput, InputSymbol } from '../data/elevatorMachine';

export type MachineMode = 'moore' | 'mealy';

export type HistoryEntry = {
  index: number;
  input: InputSymbol;
  mooreState: string;
  mealyState: string;
  output: ElevatorOutput;
  ignored: boolean;
};

type Validity = { valid: boolean; errors: string[] };

type Snapshot = {
  floors: number;
  model: ElevatorModel;
  mode: MachineMode;
  mooreState: string;
  mealyState: string;
  lastOutput: ElevatorOutput;
  lastInput: InputSymbol | null;
  history: HistoryEntry[];
  pending: number[];
  playing: boolean;
  speed: number;
  showIgnored: boolean;
  showInterrupts: boolean;
  mismatch: boolean;
  validity: Validity;
};

type Action =
  | { type: 'REQUEST'; floor: number }
  | { type: 'INPUT'; input: InputSymbol }
  | { type: 'EMERGENCY' }
  | { type: 'RESET' }
  | { type: 'SET_MODE'; mode: MachineMode }
  | { type: 'SET_FLOORS'; floors: number }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'TOGGLE_IGNORED' }
  | { type: 'TOGGLE_INTERRUPTS' }
  | { type: 'PLAYING'; playing: boolean }
  | { type: 'STOP_TIMER' };

function createSnapshot(floors: number): Snapshot {
  const model = createElevatorModel(floors);
  return {
    floors,
    model,
    mode: 'moore',
    mooreState: model.moore.initial,
    mealyState: model.mealy.initial,
    lastOutput: model.moore.outputOf(model.moore.initial),
    lastInput: null,
    history: [],
    pending: [],
    playing: false,
    speed: 500,
    showIgnored: false,
    showInterrupts: false,
    mismatch: false,
    validity: {
      valid: validateMoore(model.mooreSpec).valid && validateMealy(model.mealySpec).valid,
      errors: [
        ...validateMoore(model.mooreSpec).errors,
        ...validateMealy(model.mealySpec).errors,
      ],
    },
  };
}

function applyInput(state: Snapshot, input: InputSymbol): Snapshot {
  const mooreResult = state.model.moore.step(state.mooreState, input);
  const mealyResult = state.model.mealy.step(state.mealyState, input);
  const entry: HistoryEntry = {
    index: state.history.length,
    input,
    mooreState: mooreResult.next,
    mealyState: mealyResult.next,
    output: mooreResult.output,
    ignored: state.model.mooreSpec.ignored.has(transitionKey(state.mooreState, input)),
  };

  return {
    ...state,
    mooreState: mooreResult.next,
    mealyState: mealyResult.next,
    lastOutput: mooreResult.output,
    lastInput: input,
    history: [...state.history, entry],
    pending: consumeInput(input, state.pending),
    mismatch: state.mismatch || mooreResult.output.id !== mealyResult.output.id,
  };
}

function reducer(state: Snapshot, action: Action): Snapshot {
  switch (action.type) {
    case 'REQUEST':
      return { ...state, pending: addRequest(state.pending, action.floor) };
    case 'INPUT':
      return applyInput(state, action.input);
    case 'EMERGENCY':
      return applyInput({ ...state, playing: false }, 'EMERGENCY');
    case 'RESET':
      return {
        ...createSnapshot(state.floors),
        speed: state.speed,
        mode: state.mode,
        showIgnored: state.showIgnored,
        showInterrupts: state.showInterrupts,
      };
    case 'SET_MODE':
      return { ...state, mode: action.mode };
    case 'SET_FLOORS':
      return {
        ...createSnapshot(action.floors),
        speed: state.speed,
        mode: state.mode,
        showIgnored: state.showIgnored,
        showInterrupts: state.showInterrupts,
      };
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'TOGGLE_IGNORED':
      return { ...state, showIgnored: !state.showIgnored };
    case 'TOGGLE_INTERRUPTS':
      return { ...state, showInterrupts: !state.showInterrupts };
    case 'PLAYING':
      return { ...state, playing: action.playing };
    case 'STOP_TIMER':
      return { ...state, playing: false };
  }
}

export function useSimulation() {
  const [snapshot, dispatch] = useReducer(reducer, 5, createSnapshot);
  const timer = useRef<number | null>(null);
  const latest = useRef(snapshot);
  latest.current = snapshot;

  const stop = () => {
    if (timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    if (latest.current.playing) dispatch({ type: 'STOP_TIMER' });
  };

  const apply = (input: InputSymbol) => {
    dispatch({ type: 'INPUT', input });
  };

  const startTimer = (speed: number) => {
    timer.current = window.setInterval(() => {
      const current = latest.current;
      const input = nextInput(current.mooreState, current.pending);
      if (input === null) {
        stop();
        return;
      }
      apply(input);
    }, speed);
    dispatch({ type: 'PLAYING', playing: true });
  };

  const requestFloor = (floor: number) => {
    if (latest.current.playing) {
      dispatch({ type: 'REQUEST', floor });
      return;
    }
    if (parseState(latest.current.mooreState).kind === 'IDLE') {
      apply(`REQ@${floor}` as InputSymbol);
    } else {
      dispatch({ type: 'REQUEST', floor });
    }
  };

  const step = () => {
    const input = nextInput(latest.current.mooreState, latest.current.pending);
    if (input !== null) apply(input);
  };

  const togglePlay = () => {
    if (latest.current.playing) {
      stop();
      return;
    }
    if (nextInput(latest.current.mooreState, latest.current.pending) === null) return;
    startTimer(latest.current.speed);
  };

  const setSpeed = (speed: number) => {
    const wasPlaying = latest.current.playing;
    if (wasPlaying) stop();
    dispatch({ type: 'SET_SPEED', speed });
    if (wasPlaying) startTimer(speed);
  };

  const reset = () => {
    stop();
    dispatch({ type: 'RESET' });
  };

  const setFloors = (floors: number) => {
    stop();
    dispatch({ type: 'SET_FLOORS', floors });
  };

  const emergency = () => {
    stop();
    dispatch({ type: 'EMERGENCY' });
  };

  const clearAlarm = () => apply('RESET');

  return {
    ...snapshot,
    currentState: snapshot.mode === 'moore' ? snapshot.mooreState : snapshot.mealyState,
    requestFloor,
    step,
    togglePlay,
    reset,
    setFloors,
    setSpeed,
    emergency,
    clearAlarm,
    setMode: (mode: MachineMode) => dispatch({ type: 'SET_MODE', mode }),
    toggleIgnored: () => dispatch({ type: 'TOGGLE_IGNORED' }),
    toggleInterrupts: () => dispatch({ type: 'TOGGLE_INTERRUPTS' }),
  };
}

export type Simulation = ReturnType<typeof useSimulation>;
