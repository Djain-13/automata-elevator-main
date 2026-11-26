# Elevator automaton model

The elevator is a finite-state transducer. The Moore machine is the canonical definition; the Mealy machine is derived from it with `mooreToMealySpec`. Both are generated for a configurable number of floors `N` (3–6).

## States

| State | Meaning |
| --- | --- |
| `IDLE@f` | Stopped at floor `f`, doors closed |
| `OPEN@f` | Doors open at floor `f` |
| `UP@f>g` | Moving up, currently at `f`, destination `g` |
| `DOWN@f>g` | Moving down, currently at `f`, destination `g` |
| `EMERGENCY` | Halted, alarm active |

The destination is part of the state so the machine remains finite and deterministic for a fixed `N`. State count: `2N + N(N−1) + 1`.

## Input alphabet

| Symbol | Meaning |
| --- | --- |
| `REQ@f` | Hall or car request for floor `f` |
| `ARRIVE` | Car reached the next floor on its route |
| `TIMER` | Door dwell time elapsed |
| `EMERGENCY` | Emergency stop button |
| `RESET` | Clear emergency state |

Hall and car requests share one input symbol: both mean "service floor `f`".

## Output alphabet

An output is a tuple `(display, doors, motor, alarm)`. `display` is `0` in `EMERGENCY` because a Moore output cannot depend on the previous state. Every output has a stable id used in conversion and the UI.

| State | Output id | Output |
| --- | --- | --- |
| `IDLE@f` | `idle@f` | display `f`, doors closed, motor stopped |
| `OPEN@f` | `open@f` | display `f`, doors open, motor stopped |
| `UP@f>g` | `up@f` | display `f`, doors closed, motor up |
| `DOWN@f>g` | `down@f` | display `f`, doors closed, motor down |
| `EMERGENCY` | `alarm` | display `0`, doors closed, motor stopped, alarm on |

## Transition function

- `IDLE@f` + `REQ@f` → `OPEN@f`
- `IDLE@f` + `REQ@g` (`g > f`) → `UP@f>g`
- `IDLE@f` + `REQ@g` (`g < f`) → `DOWN@f>g`
- `UP@f>g` + `ARRIVE` → `OPEN@g` if `f + 1 = g`, otherwise `UP@f+1>g`
- `DOWN@f>g` + `ARRIVE` → `OPEN@g` if `f − 1 = g`, otherwise `DOWN@f−1>g`
- `OPEN@f` + `TIMER` → `IDLE@f`
- any state + `EMERGENCY` → `EMERGENCY`
- `EMERGENCY` + `RESET` → `IDLE@1`
- all other pairs are explicit self-loops, marked as ignored in the spec

The transition function is total over `S × Σ`. `validation.ts` checks totality, reachability, and alphabet consistency.

## Environment: the request coordinator

The automaton controls doors and motor only. A pure coordinator (`src/automata/coordinator.ts`) models the environment: it queues requested floors and emits the next input symbol for the current state:

- `IDLE`: emit `REQ@t` for the oldest queued floor `t`
- `UP` / `DOWN`: emit `ARRIVE` once per floor
- `OPEN`: emit `TIMER`
- `EMERGENCY`: emit nothing until `RESET`

This keeps the FSM small while the animation still moves floor by floor.

## Conversion

- Moore → Mealy: `δ_M(q, x) = δ_Moore(q, x)`, `λ_M(q, x) = λ_Moore(δ_Moore(q, x))`.
- Mealy → Moore: reachability over pairs `(q, outputId)`, starting from `(q₀, λ_M(q₀, first input))`. The initial pair uses the output of the first input because a Mealy machine emits no output before its first input.
- Output sequences agree after the first input; the Moore output in the initial state is the alignment offset.
