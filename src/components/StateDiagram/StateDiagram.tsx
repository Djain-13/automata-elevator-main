import { useMemo } from 'react';
import { Background, Controls, MarkerType, ReactFlow } from '@xyflow/react';
import type { Edge, Node } from '@xyflow/react';
import { inputAbbrev, outputAbbrev, stateAbbrev } from '../../data/machineView';
import type { MachineViewSpec } from '../../data/machineView';
import { StateNode } from './StateNode';
import { layoutStates } from './layout';

const nodeTypes = { state: StateNode };

type Props = {
  spec: MachineViewSpec;
  activeState: string;
  activeEdge: string | null;
  showIgnored: boolean;
  showInterrupts: boolean;
};

export function StateDiagram({ spec, activeState, activeEdge, showIgnored, showInterrupts }: Props) {
  const nodes = useMemo<Node[]>(() => {
    const positions = layoutStates(spec.states);
    return spec.states.map((state) => {
      const label = spec.mealy
        ? stateAbbrev(state)
        : `${stateAbbrev(state)}\n${outputAbbrev(spec.delta[state][spec.inputs[0]!].output)}`;
      const badge = state === 'EMERGENCY' && !showInterrupts ? '\nX · any state' : '';
      return {
        id: state,
        type: 'state' as const,
        position: positions[state],
        data: { active: state === activeState, label: `${label}${badge}` },
      };
    });
  }, [spec, activeState, showInterrupts]);

  const edges = useMemo<Edge[]>(() => {
    const result: Edge[] = [];
    for (const state of spec.states) {
      for (const input of spec.inputs) {
        const transition = spec.delta[state][input];
        const key = `${state}|${input}`;
        const ignored = spec.ignored.has(key);
        const interrupt = input === 'EMERGENCY' && state !== 'EMERGENCY';
        if (ignored && !showIgnored) continue;
        if (interrupt && !showInterrupts) continue;

        const active = key === activeEdge;
        const color = active ? '#7dd3fc' : interrupt ? '#475569' : ignored ? '#3f4756' : '#64748b';
        result.push({
          id: key,
          source: state,
          target: transition.next,
          type: interrupt ? 'straight' : 'smoothstep',
          label: spec.mealy ? `${inputAbbrev(input)} / ${outputAbbrev(transition.output)}` : inputAbbrev(input),
          animated: active,
          className: [ignored ? 'edge-ignored' : '', interrupt ? 'edge-interrupt' : '', active ? 'edge-active' : '']
            .filter(Boolean)
            .join(' '),
          style: { stroke: color, strokeWidth: active ? 2.5 : 1 },
          labelStyle: { fill: color, fontSize: 11 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        });
      }
    }
    return result;
  }, [spec, showIgnored, showInterrupts, activeEdge]);

  return (
    <section className="panel diagram-panel">
      <div className="panel-heading">
        <h2>State diagram</h2>
        <span className="count">{nodes.length} states · {edges.length} transitions</span>
      </div>
      <div className="diagram-canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.1, minZoom: 0.5, maxZoom: 1.4 }}
          minZoom={0.2}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} color="#242b38" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </section>
  );
}
