# Decisions

Settled while grilling the spec on 2026-11-28. Each entry gives the decision and the reason.

## Stack

| # | Decision | Why |
|---|----------|-----|
| D1 | TypeScript running directly on Node 22+ (version pinned in `engines`). | No build step. Node runs `.ts` files itself. |
| D2 | `tsc --noEmit`, with `strict` and `erasableSyntaxOnly` on. | Node removes types without checking them, so `tsc` does the checking. `erasableSyntaxOnly` flags syntax Node can't run (enums, namespaces, constructor parameter properties). To get full TypeScript later, add a `tsc` build and drop the flag. |
| D3 | pnpm. | Chosen by the team. |
| D4 | vitest. | Chosen by the team. Works on Node. |
| D5 | oxlint and prettier, default settings except `printWidth: 100`. | Consistent style from day one. |

## Shape

| # | Decision | Why |
|---|----------|-----|
| D6 | A CLI that reads stdin and writes stdout. It is a thin wrapper around an exported `run(input: string): string`. | The simplest way to deliver it. Tests call `run` directly. |
| D7 | Code lives in `src/robots.ts` (parser, command table, simulation, `run`) and `src/cli.ts` (stdin and exit codes). Tests go in `src/robots.test.ts`. | It's a small problem. Split `robots.ts` if it grows past about 150 lines. |
| D8 | Commands are a lookup table from letter to `(robot) => robot`. The parser checks letters against the table's keys. | The spec asks for room to add commands. A new command is one new entry, with no change to the parser. |

## Rules

| # | Decision | Why |
|---|----------|-----|
| D9 | **A scent is tied to the grid point only.** Any off-grid move from a scented point is ignored, whatever direction it goes. | The spec says "from a grid point from which a robot has been previously lost" and doesn't mention direction. **This is ambiguous in the spec.** The other reading (point plus direction) only gives a different result at corners, and the sample doesn't test it. |
| D10 | A scent cancels only off-grid `F` moves. Turns, and moves to another point on the grid, still happen. A robot starting on a scented point is treated like any other robot. | The sample shows it: robot 3 has a move ignored at scented `(3,3)`, then moves west from that point. |
| D11 | A lost robot stops running. It reports its last point on the grid, then `LOST`. | The sample output shows `3 3 N LOST`. |
| D12 | Robots can be on the same point. There is no collision check. | The spec doesn't mention collisions. See F1. |
| D13 | A `0 0` grid (a single point) is valid. | The spec puts no lower limit on the grid size. |

## Input and output

| # | Decision | Why |
|---|----------|-----|
| D14 | **Fail fast, and check the whole input before running any robot.** Print every error, each with its line number, to stderr. Print nothing to stdout and exit 1. | Each robot's scent affects later robots, so skipping a bad robot would quietly change later results and the output would no longer line up with the input. Accepting bad input as-is would hide mistakes. Checking everything first means there's never half-written output. |
| D15 | Invalid input: a coordinate outside 0–50, a coordinate that isn't all digits (`-1`, `+1`, `1.5`), a robot starting off the grid, an orientation other than N/S/E/W, an unknown instruction letter, an instruction string over 99 characters, a position line with no instruction line, completely empty input. | Taken from the spec's limits. Errors are reported clearly, never silently fixed. |
| D16 | Valid input: an empty instruction line (the robot reports where it started), and a grid line with no robots (empty output). | Neither breaks a rule in the spec. |
| D17 | Whitespace: any spaces or tabs inside a line are accepted, `\r` is stripped and blank lines are ignored. | Being strict about whitespace causes failures that have nothing to do with the problem. |
| D18 | Output is one line per robot, values separated by single spaces, with a newline at the end. Exit 0 on success, 1 on invalid input. | Matches the sample and normal CLI behaviour. |

## Future discussion

| # | Topic | Notes |
|---|-------|-------|
| F1 | Collisions | Should a robot be able to move onto a point where an earlier robot stopped? Not covered by the spec. Allowed for now (D12). |
| F2 | Audit log / step trace | Errors with line numbers on stderr cover "what went wrong and where". A full trace of every robot step (for example a `--trace` flag writing JSON lines to stderr) has not been built. |
| F3 | What a scent blocks | D9 picks point only. Check with the problem owner whether they meant point plus direction. |
