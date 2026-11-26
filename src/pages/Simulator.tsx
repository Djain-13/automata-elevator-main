import { useMemo } from 'react';
import { ElevatorPanel } from '../components/Elevator/ElevatorPanel';
import { Readout } from '../components/Readout/Readout';
import { SimulationControls } from '../components/SimulationControls/SimulationControls';
import { Legend } from '../components/StateDiagram/Legend';
import { StateDiagram } from '../components/StateDiagram/StateDiagram';
import { parseState } from '../data/elevatorMachine';
import { buildMachineView } from '../data/machineView';
import type { Simulation } from '../hooks/useSimulation';

type Props = {
  simulation: Simulation;
};

export function Simulator({ simulation }: Props) {
  const spec = useMemo(
    () => buildMachineView(simulation.mode === 'moore' ? simulation.model.mooreSpec : simulation.model.mealySpec),
    [simulation.model, simulation.mode],
  );

  const lastEntry = simulation.history[simulation.history.length - 1];
  const activeEdge = lastEntry
    ? `${simulation.mode === 'moore' ? lastEntry.mooreState : lastEntry.mealyState}|${lastEntry.input}`
    : null;
  const previousFloor = simulation.history
    .slice()
    .reverse()
    .find((entry) => entry.output.display !== 0)?.output.display;
  const carFloor = simulation.lastOutput.display || previousFloor || 1;

  return (
    <main className="dashboard">
      <div className="sidebar">
        <ElevatorPanel
          floors={simulation.floors}
          state={simulation.currentState}
          output={simulation.lastOutput}
          carFloor={carFloor}
          pending={simulation.pending}
          speed={simulation.speed}
        />
        <SimulationControls
          floors={simulation.floors}
          pending={simulation.pending}
          playing={simulation.playing}
          speed={simulation.speed}
          isEmergency={parseState(simulation.currentState).kind === 'EMERGENCY'}
          onRequest={simulation.requestFloor}
          onStep={simulation.step}
          onTogglePlay={simulation.togglePlay}
          onReset={simulation.reset}
          onSetFloors={simulation.setFloors}
          onSetSpeed={simulation.setSpeed}
          onEmergency={simulation.emergency}
          onClearAlarm={simulation.clearAlarm}
        />
      </div>

      <div className="workspace">
        <Readout simulation={simulation} compact />
        <StateDiagram
          spec={spec}
          activeState={simulation.currentState}
          activeEdge={activeEdge}
          showIgnored={simulation.showIgnored}
          showInterrupts={simulation.showInterrupts}
        />
        <Legend
          showIgnored={simulation.showIgnored}
          showInterrupts={simulation.showInterrupts}
          onToggleIgnored={simulation.toggleIgnored}
          onToggleInterrupts={simulation.toggleInterrupts}
        />
      </div>
    </main>
  );
}
