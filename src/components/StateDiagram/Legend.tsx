type Props = {
  showIgnored: boolean;
  showInterrupts: boolean;
  onToggleIgnored: () => void;
  onToggleInterrupts: () => void;
};

const stateRows = [
  ['I n', 'idle at floor n'],
  ['O n', 'doors open at floor n'],
  ['U n>m', 'moving up, n to m'],
  ['D n>m', 'moving down, n to m'],
  ['EM', 'emergency stop'],
];

const inputRows = [
  ['R n', 'request floor n'],
  ['A', 'arrived at next floor'],
  ['T', 'door timer elapsed'],
  ['X', 'emergency stop'],
  ['S', 'reset alarm'],
];

const outputRows = [
  ['I n', 'idle at floor n'],
  ['O n', 'doors open at floor n'],
  ['U n', 'motor up at floor n'],
  ['D n', 'motor down at floor n'],
  ['AL', 'alarm'],
];

function LegendGroup({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <div className="legend-group">
      <span className="legend-heading">{title}</span>
      {rows.map(([code, text]) => (
        <div className="legend-row" key={`${code}-${text}`}>
          <code>{code}</code>
          <span>{text}</span>
        </div>
      ))}
    </div>
  );
}

export function Legend({ showIgnored, showInterrupts, onToggleIgnored, onToggleInterrupts }: Props) {
  return (
    <aside className="panel legend">
      <div className="panel-heading">
        <h2>Legend</h2>
      </div>

      <LegendGroup title="States" rows={stateRows} />
      <LegendGroup title="Inputs · before /" rows={inputRows} />
      <LegendGroup title="Outputs · after /" rows={outputRows} />

      <p className="legend-note">
        Moore nodes carry the output; Mealy edges show <span className="mono">input / output</span>.
        Self-loops are hidden because they change nothing.
      </p>

      <label className="checkbox-field">
        <input type="checkbox" checked={showIgnored} onChange={onToggleIgnored} />
        Show ignored self-loops
      </label>
      <label className="checkbox-field">
        <input type="checkbox" checked={showInterrupts} onChange={onToggleInterrupts} />
        Show interrupt edges
      </label>
    </aside>
  );
}
