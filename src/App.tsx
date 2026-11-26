import { useState } from 'react';
import { useSimulation } from './hooks/useSimulation';
import { Machines } from './pages/Machines';
import { Simulator } from './pages/Simulator';

type Page = 'simulator' | 'machines';

export default function App() {
  const [page, setPage] = useState<Page>('simulator');
  const simulation = useSimulation();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title">
          <h1>Automata Elevator</h1>
          <p>Mealy &amp; Moore control of a finite-state elevator</p>
        </div>
        <nav className="app-nav" aria-label="Pages">
          <button
            type="button"
            className={page === 'simulator' ? 'selected' : ''}
            onClick={() => setPage('simulator')}
          >
            Simulator
          </button>
          <button
            type="button"
            className={page === 'machines' ? 'selected' : ''}
            onClick={() => setPage('machines')}
          >
            Machine details
          </button>
        </nav>
        <div className="header-badge">{simulation.mode.toUpperCase()} machine</div>
      </header>

      {page === 'simulator' ? (
        <Simulator simulation={simulation} />
      ) : (
        <Machines simulation={simulation} />
      )}
    </div>
  );
}
