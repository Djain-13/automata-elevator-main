import { useState } from 'react';
import { outputLabel } from '../../data/machineView';
import type { MachineViewSpec } from '../../data/machineView';

type Props = {
  spec: MachineViewSpec;
  activeState: string;
  activeInput: string | null;
};

export function TransitionTable({ spec, activeState, activeInput }: Props) {
  const [query, setQuery] = useState('');
  const [currentOnly, setCurrentOnly] = useState(false);

  const rows = spec.states.flatMap((state) =>
    spec.inputs
      .filter(() => !currentOnly || state === activeState)
      .filter((input) => {
        const transition = spec.delta[state][input];
        const haystack = `${state} ${input} ${transition.next} ${outputLabel(transition.output)}`;
        return haystack.toLowerCase().includes(query.toLowerCase());
      })
      .map((input) => ({ state, input, transition: spec.delta[state][input] })),
  );

  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <h2>Transition table</h2>
        <span className="count">{rows.length} rows</span>
      </div>
      <div className="table-filters">
        <input
          type="search"
          placeholder="Filter states, inputs, outputs…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label className="checkbox-field">
          <input type="checkbox" checked={currentOnly} onChange={() => setCurrentOnly(!currentOnly)} />
          Current state only
        </label>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>State</th>
              <th>Input</th>
              <th>Next</th>
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ state, input, transition }) => {
              const active = state === activeState && input === activeInput;
              const ignored = spec.ignored.has(`${state}|${input}`);
              return (
                <tr key={`${state}|${input}`} className={`${active ? 'active' : ''} ${ignored ? 'ignored' : ''}`}>
                  <td className="mono">{state}</td>
                  <td className="mono">{input}</td>
                  <td className="mono">{transition.next}</td>
                  <td className="mono">{outputLabel(transition.output)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
