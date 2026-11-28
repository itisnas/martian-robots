# Martian Robots

Robots move around a rectangular grid on Mars, following instructions sent from Earth. This program reads the grid and each robot's start and instructions, then prints where each robot ends up, and `LOST` if it fell off the edge. A lost robot leaves a scent that stops later robots falling from the same point.

The full problem is in [SPEC.md](SPEC.md). How the code is laid out and how a run flows through it is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Requirements

- Node.js 22.18 or later. Node runs the TypeScript files directly, so there is no build step.
- pnpm.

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

## Project documents

- [SPEC.md](SPEC.md): the problem.
- [ARCHITECTURE.md](ARCHITECTURE.md): the folder structure, the logic and how the code flows.
- [DECISIONS.md](DECISIONS.md): every settled decision (D-numbers) and every open question (F-numbers).
- [PLAN.md](PLAN.md): the slices the code was built in, in order.
- [.agent/RULES.md](.agent/RULES.md): how code is written and delivered on this repo.
