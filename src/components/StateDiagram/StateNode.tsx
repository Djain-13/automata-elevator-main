import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';

export function StateNode({ data }: NodeProps) {
  return (
    <div className={`state-node ${data.active === true ? 'active' : ''}`}>
      <Handle type="target" position={Position.Left} className="hidden-handle" />
      <Handle type="source" position={Position.Right} className="hidden-handle" />
      <span>{String(data.label)}</span>
    </div>
  );
}
