# Martian Robots

Robots move around a rectangular grid on Mars, following instructions sent from Earth. This program reads the grid and each robot's start and instructions, then prints where each robot ends up, and `LOST` if it fell off the edge. A lost robot leaves a scent that stops later robots falling from the same point.

The full problem is in [SPEC.md](SPEC.md). How the code is laid out and how a run flows through it is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Requirements

- Node.js 22.18 or later. Node runs the TypeScript files directly, so there is no build step.
- pnpm. If you don't have it, `corepack enable` (built into Node) provides it.

## Set up

```sh
pnpm install
```

## Run

The program reads the input from stdin and writes the result to stdout.

```sh
node src/cli.ts < examples/sample.txt
```

```
1 1 E
3 3 N LOST
2 3 S
```

`pnpm start < examples/sample.txt` does the same. To type the input instead, run `node src/cli.ts`, type the lines, then press Enter and Ctrl-D (Ctrl-Z, Enter on Windows).

### See each robot's path

`--visual` also draws a map after each robot, on stderr, so stdout stays exactly the output above:

```sh
node src/cli.ts --visual < examples/sample.txt
```

```
Robot 3: 0 3 W → 2 3 S
3 │ o o ▼ ✕ · ·
2 │ · · · · · ·
1 │ · · · · · ·
0 │ · · · · · ·
  └────────────
    0 1 2 3 4 5
▲ robot  o path  ✕ scent
```

### Bad input

The whole input is checked before any robot moves. Every problem is listed on stderr with its line number, nothing is written to stdout, and the exit code is 1:

```sh
printf '5 3\n1 1 Q\nLX\n' | node src/cli.ts
```

```
line 2: orientation "Q" must be one of N, E, S, W
line 3: unknown instruction "X"
```

### More examples

`examples/` holds inputs aimed at the edge cases. Each one has a hand-worked `.expected.txt` next to it, and `pnpm test` runs every example through the CLI and checks the output against it.

| Example                 | What it exercises                                                                                                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sample.txt`            | the spec's own example                                                                                                                                                                                     |
| `scent-edge-cases.txt`  | a corner scent blocking moves in every direction, a robot lost on its first move (the rest of its instructions skipped), a robot crossing a scented point and falling elsewhere, an empty instruction line |
| `single-point-grid.txt` | a `0 0` grid, where every forward move goes off the edge                                                                                                                                                   |
| `largest-grid.txt`      | a `50 50` grid and 99-letter instruction strings, the longest allowed                                                                                                                                      |
| `messy-whitespace.txt`  | the sample with Windows line endings, tabs, extra spaces and trailing blank lines                                                                                                                          |
| `invalid-input.txt`     | one of every kind of input problem, all reported at once with line numbers                                                                                                                                 |

```sh
node src/cli.ts --visual < examples/scent-edge-cases.txt
```

## Input format

```
5 3          upper-right corner of the grid (lower-left is 0 0)
1 1 E        a robot's start: x, y and orientation (N, E, S or W)
RFRFRFRF     its instructions: L, R or F, fewer than 100
```

Repeat the last two lines for each robot. Coordinates go up to 50.

## Checks

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `pnpm test`         | runs the tests (vitest)         |
| `pnpm typecheck`    | type-checks with `tsc`          |
| `pnpm lint`         | lints with oxlint               |
| `pnpm format:check` | checks formatting with prettier |
| `pnpm format`       | fixes formatting                |

## Key decisions and trade-offs

The full list, with reasons, is in [DECISIONS.md](DECISIONS.md). These are the ones that shape the result:

- **A scent belongs to the grid point, not the direction (D9).** The spec says an instruction is ignored "from a grid point from which a robot has been previously lost". It doesn't mention direction, so a robot lost going north from a corner also stops a later robot going east from that corner. This is the one real ambiguity in the spec. The sample doesn't settle it, so it's listed as an open question (F3).
- **Bad input is rejected as a whole, and every problem is reported (D14).** Each robot's scent changes what later robots do, so skipping a bad robot would quietly change everyone after it. Nothing is printed to stdout and the exit code is 1.
- **Room for new commands without building for them (D8).** A command is one entry in a lookup table from letter to `(robot) => robot`. The input checks read their letters from the same table, so adding a command (say `B` for back) is one line, and a test proves it.
- **The rules are kept apart from input and output (D20).** The core takes a parsed scenario and returns a list of events (started, moved, ignored, lost). The spec's output and the `--visual` maps are both built from those events. This costs a few lines over printing directly, and means a new rule touches one function and a new output touches one file. I stopped there: there is one scheduler, no plugin system and no configuration.
- **`--visual` writes to stderr (D19)**, so stdout is always exactly the spec's output and can be piped or diffed.
- **No build step (D1).** Node 22.18+ runs the TypeScript directly, and `tsc` only type-checks. That keeps setup to `pnpm install`.

## What I'd do with more time

- **Confirm the scent rule (F3)** with the problem owner. Switching to point-plus-direction changes `core/mars.ts` and one line in `takeStep`.
- **Collisions (F1).** The spec doesn't say whether two robots can share a point, so they can for now (D12). It would be one more check in `takeStep`.
- **A step trace (F2)**, for example `--trace` writing each event as a JSON line. The events already exist, so this is one new file in `output/`.
- **Robots moving at the same time (F4).** This is a second scheduler next to `oneAfterAnother`, but it needs a decision first: does a scent left in a round count for the other robots in that same round?
- **Property-based tests**, for example that a robot never ends outside the grid and that four turns in one direction always return it to its starting heading.

## How I used AI

I used Claude Code throughout, as a pair. The working agreement it followed is in [.agent/RULES.md](.agent/RULES.md) (with [CLAUDE.md](CLAUDE.md) pointing to it, and [.claude/settings.json](.claude/settings.json) making it ask before every commit and push). It sets out test-first slices, a review step, and my approval for each commit. The spec ambiguities were settled by me and written into [DECISIONS.md](DECISIONS.md) before any code depended on them. The commit history shows each slice as it was built.

## Project documents

- [SPEC.md](SPEC.md): the problem.
- [ARCHITECTURE.md](ARCHITECTURE.md): the folder structure, the logic and how the code flows.
- [DECISIONS.md](DECISIONS.md): every settled decision (D-numbers) and every open question (F-numbers).
- [PLAN.md](PLAN.md): the slices the code was built in, in order.
- [.agent/RULES.md](.agent/RULES.md): how code is written and delivered on this repo.
