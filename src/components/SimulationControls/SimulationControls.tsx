type Props = {
  floors: number;
  pending: readonly number[];
  playing: boolean;
  speed: number;
  isEmergency: boolean;
  onRequest: (floor: number) => void;
  onStep: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSetFloors: (floors: number) => void;
  onSetSpeed: (speed: number) => void;
  onEmergency: () => void;
  onClearAlarm: () => void;
};

export function SimulationControls({
  floors,
  pending,
  playing,
  speed,
  isEmergency,
  onRequest,
  onStep,
  onTogglePlay,
  onReset,
  onSetFloors,
  onSetSpeed,
  onEmergency,
  onClearAlarm,
}: Props) {
  const floorNumbers = Array.from({ length: floors }, (_, index) => index + 1).reverse();

  return (
    <section className="panel controls-panel">
      <div className="panel-heading">
        <h2>Controls</h2>
        <label className="inline-field">
          Floors
          <select value={floors} onChange={(event) => onSetFloors(Number(event.target.value))}>
            {[3, 4, 5, 6].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="control-block">
        <span className="control-label">Request a floor</span>
        <div className="floor-buttons">
          {floorNumbers.map((floor) => (
            <button
              key={floor}
              type="button"
              className={`floor-button ${pending.includes(floor) ? 'queued' : ''}`}
              onClick={() => onRequest(floor)}
            >
              {floor}
            </button>
          ))}
        </div>
      </div>

      <div className="control-block button-row">
        <button type="button" className="primary" onClick={onTogglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={onStep} disabled={playing}>
          Step
        </button>
        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      <label className="speed-field">
        <span>
          Step delay <strong>{speed} ms</strong>
        </span>
        <input
          type="range"
          min="150"
          max="1200"
          step="50"
          value={speed}
          onChange={(event) => onSetSpeed(Number(event.target.value))}
        />
      </label>

      <div className="control-block button-row">
        <button type="button" className="danger-button" onClick={onEmergency} disabled={isEmergency}>
          Emergency stop
        </button>
        <button type="button" onClick={onClearAlarm} disabled={!isEmergency}>
          Reset alarm
        </button>
      </div>
    </section>
  );
}
