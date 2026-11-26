import type { ElevatorOutput } from '../../data/elevatorMachine';

type Props = {
  floor: number;
  floorHeight: number;
  motor: ElevatorOutput['motor'];
  doorsOpen: boolean;
  alarm: boolean;
  duration: number;
};

const directionSymbol: Record<ElevatorOutput['motor'], string> = {
  up: '↑',
  down: '↓',
  stopped: '·',
};

export function ElevatorCar({ floor, floorHeight, motor, doorsOpen, alarm, duration }: Props) {
  const className = [
    'car',
    `motor-${motor}`,
    doorsOpen ? 'doors-open' : '',
    alarm ? 'car-alarm' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={className}
      style={{
        height: floorHeight - 8,
        transform: `translateY(-${(floor - 1) * floorHeight}px)`,
        transitionDuration: `${duration}ms`,
      }}
    >
      <div className="car-interior" />
      <div className="door-panel door-left"><span className="door-seam" /></div>
      <div className="door-panel door-right"><span className="door-seam" /></div>
      <span className={`car-direction direction-${motor}`}>{directionSymbol[motor]}</span>
    </div>
  );
}
