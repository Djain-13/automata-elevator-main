import type { HistoryEntry } from '../../hooks/useSimulation';

type Props = {
  history: readonly HistoryEntry[];
  mode: 'moore' | 'mealy';
};

export function HistoryPanel({ history, mode }: Props) {
  return (
    <section className="panel history-panel">
      <div className="panel-heading">
        <h2>History</h2>
        <span className="count">{history.length} steps</span>
      </div>
      <div className="history-list">
        {history.length === 0 && <p className="empty">No transitions yet.</p>}
        {history
          .slice()
          .reverse()
          .map((entry) => (
            <div className="history-row" key={entry.index}>
              <span className="history-index">{entry.index + 1}</span>
              <span className="mono history-input">{entry.input}</span>
              <span className="mono history-state">
                {mode === 'moore' ? entry.mooreState : entry.mealyState}
              </span>
              <span className="mono history-output">{entry.output.id}</span>
              {entry.ignored && <span className="history-tag">ignored</span>}
            </div>
          ))}
      </div>
    </section>
  );
}
