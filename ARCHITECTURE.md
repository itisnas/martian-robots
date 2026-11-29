# Architecture

This explains how the code is organised and how one run flows through it. For the problem itself, see [SPEC.md](SPEC.md). Codes like D20 point to entries in [DECISIONS.md](DECISIONS.md).

## The idea in one picture

A run has three steps, and each step has its own folder:

```
   text           Scenario              Event[]              text
 ────────▶  input/  ────────▶  core/  ─────────▶  output/  ────────▶
           read and check      run the robots     describe what happened
```

- **`input/`** turns the input text into a `Scenario`: the grid and each robot's journey.
- **`core/`** runs the scenario and records everything that happens as a list of `Event`s. All the business rules live here.
- **`output/`** turns the events into text: the spec's result lines, or the `--visual` maps.

The core never sees text, and the outputs never see the rules. Each side only depends on the data passed between them, so either one can change without touching the other (D20).

## Folder structure

```
src/
├── run.ts              run(text): the whole program in one call (used by tests and as a library)
├── cli.ts              the command line: stdin, the --visual flag, stdout/stderr, exit codes
├── input/
│   ├── read-input.ts   readInput: text → Scenario, or InputError listing every problem
│   └── line-readers.ts one reader per kind of line: grid, robot position, instructions
├── core/
│   ├── types.ts        the shared vocabulary: Orientation, Point, Robot, Journey, Event
│   ├── simulation.ts   Scenario, oneAfterAnother (the order robots move in), takeStep (the rules)
│   ├── commands.ts     the command table: what L, R and F do to a robot
│   └── mars.ts         the grid: its edges and the scents lost robots leave
└── output/
    ├── results.ts      describeResults: events → the spec's output lines
    └── maps.ts         drawMaps: events → one map per robot, for --visual
```

Each test file sits next to the file it tests. `run.test.ts` covers the program end to end, from input text to output text, including the CLI.

### Which way imports go

```
cli.ts, run.ts  ──▶  input/  ──▶  core/
                ──▶  output/ ──▶  core/
```

`input/` and `output/` import from `core/`. `core/` imports nothing from outside itself, and a test in `core/simulation.test.ts` fails if it ever does.

## How a run flows

Without the terminal handling and error handling, `cli.ts` does this:

```ts
const scenario = readInput(input); // input/: text → Scenario
const events = oneAfterAnother(scenario); // core/: Scenario → Event[]

if (visual) process.stderr.write(drawMaps(events, scenario.mars).join("\n")); // output/
process.stdout.write(describeResults(events)); // output/
```

The robots run once. Every output is built from the same events.

### 1. Reading the input (`input/`)

`readInput` splits the text into lines and reads them in order: the grid line first, then two lines per robot (its position, then its instructions). Each line has its own reader in `line-readers.ts`. A reader returns either a value or a list of problems.

The readers don't stop at the first problem. `readInput` collects every problem with its line number. If there are any, it throws one `InputError` listing all of them, and no robot moves (D14). This matters because each robot's scent changes what later robots do. Skipping a bad robot would quietly change everyone after it.

Instruction letters are checked against the keys of the command table, so the reader never needs to know which commands exist (D8).

Whitespace is forgiving (D17): repeated spaces, tabs, `\r\n` line endings and blank lines at the end are all accepted.

### 2. Running the robots (`core/`)

`oneAfterAnother` runs each robot to the end before starting the next one, as the spec says. For each instruction it calls `takeStep`, the one place that decides what a single instruction does:

1. Work out where the command would put the robot (`commands[letter](robot)`).
2. If that point is on the grid, the robot moves there (or turns on the spot). The event is **moved**.
3. If it's off the grid and the robot's current point has a scent, the instruction is ignored (D9, D10). The event is **ignored**.
4. Otherwise the robot is lost. It leaves a scent at its current point and stops there (D11). The event is **lost**, and the robot's remaining instructions are skipped.

`Mars` holds the grid's size and the scents. The scents persist from one robot to the next, which is how a later robot learns from an earlier one.

### 3. Describing the result (`output/`)

Every event has the same shape:

```ts
type Event = { kind: "started" | "moved" | "ignored" | "lost"; robotNumber: number; robot: Robot };
```

The outputs only read events:

- **`describeResults`** takes each robot's last event and prints its position, adding `LOST` if that event is `lost`.
- **`drawMaps`** draws one map per robot from the events up to that robot's last one. The path is the robot's `started` and `moved` events, and the scents are every `lost` event so far.

### Worked example: sample robot 3

Robot 2 is lost going north from `3 3`, so `3 3` now has a scent. Robot 3 starts at `0 3 W` with `LLFFFLFLFL`:

| Instruction | Event   | Robot after | Why                                           |
| ----------- | ------- | ----------- | --------------------------------------------- |
|             | started | `0 3 W`     |                                               |
| `L`         | moved   | `0 3 S`     | turns on the spot                             |
| `L`         | moved   | `0 3 E`     |                                               |
| `F` × 3     | moved   | `3 3 E`     | one step east each time                       |
| `L`         | moved   | `3 3 N`     |                                               |
| `F`         | ignored | `3 3 N`     | would fall off the top, but `3 3` has a scent |
| `L`         | moved   | `3 3 W`     |                                               |
| `F`         | moved   | `2 3 W`     |                                               |
| `L`         | moved   | `2 3 S`     |                                               |

The last event leaves the robot at `2 3 S`, so the output line is `2 3 S`.

## Where to make a change

Each kind of change has one place to go:

| You want to…                                    | Change                                                                  |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| add a command (say `B` for back)                | add one entry to `core/commands.ts`; the input checks pick it up (D8)   |
| change or add a rule about a single instruction | add a line to `takeStep` in `core/simulation.ts`                        |
| change what the grid holds (obstacles, shape)   | `core/mars.ts`                                                          |
| change the order robots move in                 | add a scheduler next to `oneAfterAnother`; see F4 for the open question |
| accept a new input format (JSON, say)           | add a reader in `input/` that returns a `Scenario`                      |
| add an output (a step trace, JSON)              | add a function in `output/` that reads `Event[]`, and wire it in cli.ts |

If a new rule needs to tell outputs something new, add a `kind` to `Event`. Outputs that don't care about it carry on working.

## Error handling

- **Bad input** is expected and reported cleanly: `InputError` lists every problem, `cli.ts` prints them to stderr and exits 1.
- **Anything else** is a bug, so `cli.ts` lets it crash with a full stack trace rather than hide it.

## Tooling

TypeScript runs directly on Node 22.18+ with no build step (D1). `tsc` only type-checks, with `erasableSyntaxOnly` so the code sticks to syntax Node can strip (D2). Tests use vitest, linting uses oxlint, and formatting uses prettier (D4, D5). [README.md](README.md) lists the commands.
