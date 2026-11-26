import { parseState, stateLabel } from '../../data/elevatorMachine';
import type { ElevatorOutput } from '../../data/elevatorMachine';
import { ElevatorCar } from './ElevatorCar';

type Props = {
  floors: number;
  state: string;
  output: ElevatorOutput;
  carFloor: number;
  pending: readonly number[];
  speed: number;
};

const floorHeight = 60;

export function ElevatorPanel({ floors, state, output, carFloor, pending, speed }: Props) {
  const floorsDescending = Array.from({ length: floors }, (_, index) => floors - index);
  const floorRange = Array.from({ length: floors }, (_, index) => index + 1);
  const parsed = parseState(state);
  const routeFloors = parsed.target === null
    ? []
    : Array.from({ length: Math.abs(parsed.target - parsed.floor) + 1 }, (_, index) =>
      parsed.kind === 'UP' ? parsed.floor + index : parsed.floor - index,
    );
  const doorsOpen = output.doors === 'open';
  const duration = Math.min(Math.max(speed * 0.7, 200), 700);

  return (
    <section className="panel elevator-panel">
      <div className="panel-heading">
        <h2>Elevator</h2>
        <span className={`status-chip ${output.alarm ? 'danger' : 'ok'}`}>
          {output.alarm ? 'ALARM' : 'NORMAL'}
        </span>
      </div>

      <div className="car-display">
        <span className="display-label">CAR</span>
        <strong className="display-value">{output.display || '--'}</strong>
        <span className={`display-direction direction-${output.motor}`}>
          {output.motor === 'up' ? '↑' : output.motor === 'down' ? '↓' : '—'}
        </span>
      </div>

      <div className="shaft" style={{ height: floors * floorHeight }}>
        <div className="shaft-cable" />
        {floorsDescending.map((floor) => {
          const classes = [
            'floor',
            carFloor === floor ? 'current' : '',
            parsed.target === floor && carFloor !== floor ? 'destination' : '',
            routeFloors.includes(floor) ? 'on-route' : '',
            pending.includes(floor) ? 'queued' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div className={classes} key={floor} style={{ height: floorHeight }}>
              <span className="floor-number">{floor}</span>
              <span className="floor-marker" />
              {pending.includes(floor) && <span className="call-light" title="Pending request" />}
              {parsed.target === floor && <span className="target-light">TARGET</span>}
            </div>
          );
        })}
        <ElevatorCar
          floor={carFloor}
          floorHeight={floorHeight}
          motor={output.motor}
          doorsOpen={doorsOpen}
          alarm={output.alarm}
          duration={duration}
        />
      </div>

      <div className="route-bar" aria-label="Route">
        {floorRange.map((floor) => (
          <span
            key={floor}
            className={[
              'route-stop',
              floor === carFloor ? 'current' : '',
              routeFloors.includes(floor) ? 'on-route' : '',
              pending.includes(floor) ? 'queued' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {floor}
          </span>
        ))}
      </div>

      <div className="elevator-caption">
        <strong>{stateLabel(state)}</strong>
        <span>
          {parsed.target !== null ? `Destination ${parsed.target} · ` : ''}
          Doors {output.doors} · Motor {output.motor}
        </span>
      </div>
    </section>
  );
}
