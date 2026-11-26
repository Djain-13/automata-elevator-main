import { useMemo } from 'react';
import { HistoryPanel } from '../components/HistoryPanel/HistoryPanel';
import { Readout } from '../components/Readout/Readout';
import { TransitionTable } from '../components/TransitionTable/TransitionTable';
import { buildMachineView } from '../data/machineView';
import type { Simulation } from '../hooks/useSimulation';

type Props = {
  simulation: Simulation;
};

export function Machines({ simulation }: Props) {
  const spec = useMemo(
    () => buildMachineView(simulation.mode === 'moore' ? simulation.model.mooreSpec : simulation.model.mealySpec),
    [simulation.model, simulation.mode],
  );

  return (
    <main className="machines-page">
      <div className="page-intro">
        <h2>Machine details</h2>
        <p>
          Every transition of the active {simulation.mode} machine and the inputs already applied to it.
          Switching pages keeps the simulation running.
        </p>
      </div>
      <Readout simulation={simulation} />
      <div className="machines-grid">
        <TransitionTable spec={spec} activeState={simulation.currentState} activeInput={simulation.lastInput} />
        <HistoryPanel history={simulation.history} mode={simulation.mode} />
      </div>
    </main>
  );
}
