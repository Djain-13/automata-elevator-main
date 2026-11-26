# Automata Elevator Simulator

## Running locally

```bash
npm install
npm run dev
```

`npm run build` type-checks and produces a production bundle in `dist/`.

The canonical Moore machine is generated at runtime for the selected floor count; the Mealy machine is derived from it. See `docs/model.md` for the formal specification.

## 1. Project Overview

We are developing an interactive **Elevator Simulator** based on **Mealy and Moore machines**.

The project will model the behavior of a simplified multi-floor elevator, including floor requests, movement, door operations, and emergency conditions. The application will allow users to interact with the elevator while simultaneously visualizing the underlying state transitions.

The goal is to combine the theoretical concepts covered in Automata and Theory of Computation with an interactive software implementation.

---

## 2. Proposed Solution

### Part 1 — Automata & Logic

the core automata implementation:

* Mealy machine implementation
* Moore machine implementation
* State and transition definitions
* Simulation engine
* Input/output processing
* Mealy ↔ Moore conversion
* Machine validation and testing

### Part 2 — Frontend & Visualization

the application interface and visualization:

* Interactive elevator interface
* Floor and elevator controls
* Elevator movement and door animations
* State diagram visualization
* Transition table
* Simulation controls and history
* Integration with the automata engine

Both developers will collaborate on integration, testing, debugging, documentation, and the final presentation.

---

## 3. Tools Used

| Tool / Technology      | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| **React**              | Frontend                                   |
| **TypeScript**         | Automata logic and application development |
| **Vite**               | Development and build tooling              |
| **React Flow**         | State diagram visualization                |
| **CSS / Tailwind CSS** | Styling and animations                     |
| **Git + GitHub**       | Version control and collaboration          |
| **VS Code**            | Development                                |

The initial version will run entirely in the browser, so no backend or database is required.

---

## 4. File Structure

```text
automata-elevator/
│
├── src/
│   ├── automata/
│   │   ├── MealyMachine.ts
│   │   ├── MooreMachine.ts
│   │   ├── simulator.ts
│   │   ├── validation.ts
│   │   └── converters/
│   │       ├── mealyToMoore.ts
│   │       └── mooreToMealy.ts
│   │
│   ├── components/
│   │   ├── Elevator/
│   │   ├── StateDiagram/
│   │   ├── TransitionTable/
│   │   └── SimulationControls/
│   │
│   ├── data/
│   │   └── elevatorMachine.ts
│   │
│   ├── pages/
│   │   └── Simulator.tsx
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── public/
├── tests/
├── README.md
├── package.json
└── vite.config.ts
```
## 5. Development Roadmap

### Phase 1 — Theory & Specification

* Define elevator states.
* Define input alphabet.
* Define output alphabet.
* Create complete transition table.
* Decide exact Mealy and Moore models.
* Define conversion requirements.

### Phase 2 — Automata Engine

* Implement machine data structures.
* Implement transition processing.
* Implement Mealy simulation.
* Implement Moore simulation.
* Add validation.
* Write test cases.

### Phase 3 — Frontend

* Set up React + TypeScript + Vite.
* Build basic simulator interface.
* Add input controls.
* Display current state and output.

### Phase 4 — Visualization

* Implement state diagram.
* Highlight current state.
* Highlight active transition.
* Build transition table.
* Build simulation history.

### Phase 5 — Elevator

* Implement elevator visualization.
* Connect elevator animation to machine state.
* Implement doors and direction.
* Add floor movement.

### Phase 6 — Conversion

* Implement Mealy → Moore.
* Implement Moore → Mealy.
* Visualize generated machines.
* Test equivalent input sequences.

### Phase 7 — Testing & Documentation

* Unit testing
* Edge cases
* UI testing
* Automata correctness verification
* Report
* Presentation
* Demo preparation

---



## 6. Final Goal

The final application should not simply be an elevator animation.

The elevator is the visual representation of a formally defined finite-state machine.

The core relationship should remain:

        FORMAL AUTOMATA
              │
              ↓
       AUTOMATA ENGINE
              │
              ↓
          SIMULATION
              │
       ┌──────┴──────┐
       ↓             ↓
    STATE DIAGRAM   ELEVATOR UI
       │             │
       └──────┬──────┘
              ↓
        USER UNDERSTANDING

The primary goal is to make the theoretical behavior of Mealy and Moore machines interactive, visual, and testable through an elevator-control example.