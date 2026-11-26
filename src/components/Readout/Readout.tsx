import { outputLabel } from '../../data/machineView';
import type { Simulation } from '../../hooks/useSimulation';

type Props = {
  simulation: Simulation;
  compact?: boolean;
};

export function Readout({ simulation, compact = false }: Props) {
  const {
    mode,
    currentState,
    mooreState,
    mealyState,
    lastInput,
    lastOutput,
    pending,
    validity,
    mismatch,
    setMode,
  } = simulation;

  const modeSwitch = (
    <div className="mode-switch">
      {(['moore', 'mealy'] as const).map((value) => (
        <button
          key={value}
          type="button"
          className={mode === value ? 'selected' : ''}
          onClick={() => setMode(value)}
        >
          {value}
        </button>
      ))}
    </div>
  );

  if (compact) {
    return (
      <section className="panel readout-panel readout-strip">
        <div className="strip-item">
          <span className="strip-label">Machine</span>
          {modeSwitch}
        </div>
        <div className="strip-item">
          <span className="strip-label">State</span>
          <strong className="mono">{currentState}</strong>
        </div>
        <div className="strip-item">
          <span className="strip-label">Input</span>
          <strong className="mono">{lastInput ?? '—'}</strong>
        </div>
        <div className="strip-item">
          <span className="strip-label">Output</span>
          <strong className="mono">{outputLabel(lastOutput)}</strong>
        </div>
        <div className="strip-item">
          <span className="strip-label">Queue</span>
          <strong className="mono">{pending.length > 0 ? pending.join(', ') : '—'}</strong>
        </div>
        <span className={`strip-status ${validity.valid ? 'ok' : 'danger'}`}>
          {validity.valid ? 'valid' : 'invalid'}
        </span>
        {mismatch && <span className="strip-status danger">mismatch</span>}
      </section>
    );
  }

  return (
    <section className="panel readout-panel">
      <div className="panel-heading">
        <h2>Machine readout</h2>
        {modeSwitch}
      </div>

      <dl className="readout-grid">
        <dt>Current state</dt>
        <dd className="mono">{currentState}</dd>
        <dt>Moore state</dt>
        <dd className="mono">{mooreState}</dd>
        <dt>Mealy state</dt>
        <dd className="mono">{mealyState}</dd>
        <dt>Last input</dt>
        <dd className="mono">{lastInput ?? '—'}</dd>
        <dt>Output</dt>
        <dd className="mono">{outputLabel(lastOutput)}</dd>
        <dt>Queue</dt>
        <dd className="mono">{pending.length > 0 ? pending.join(', ') : '—'}</dd>
      </dl>

      <div className={`validation ${validity.valid ? 'ok' : 'danger'}`}>
        {validity.valid ? 'Machines valid · outputs equivalent' : validity.errors.join(' · ')}
      </div>
      {mismatch && <div className="validation danger">Output mismatch detected</div>}
    </section>
  );
}
