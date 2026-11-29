# Plan: vertical slices

Each slice works end to end, from stdin to stdout, and finishes with a passing test. We build test-first, one slice at a time. Code references like D6 point to entries in [DECISIONS.md](DECISIONS.md). "Done when" says what must be true before moving on.

## S0: Walking skeleton

Set up pnpm, `package.json` (with `engines` set to Node 22+), `tsconfig.json` (D2), vitest, oxlint and prettier (D5). Add the scripts `test`, `typecheck`, `lint`, `format` and `format:check`. `run()` returns `""` and `cli.ts` passes stdin through it.

**Done when:** `pnpm test`, `typecheck`, `lint` and `format:check` all pass, and `echo "5 3" | node src/cli.ts` exits 0.

## S1: One robot with no moves

Read the grid line and one robot. The robot has an empty instruction line, so it prints where it started.

**Done when:** the input `5 3 / 1 1 E / (empty)` gives `1 1 E`.

## S2: Turning

Add `L` and `R` to the command table (D8).

**Done when:** `1 1 E` with `RRRR` gives `1 1 E`, and with `L` gives `1 1 N`.

## S3: Moving forward on the grid

Add `F`. North is y+1.

**Done when:** `1 1 E` with `RFRFRFRF` gives `1 1 E` (sample robot 1).

## S4: Several robots

Read pairs of lines until the input runs out and print one line per robot (D18).

**Done when:** two robots give two output lines, in order.

## S5: Getting lost

When `F` would leave the grid, the robot stops at its last point on the grid and reports `LOST` (D11).

**Done when:** `3 2 N` with `FRRFLLFFRRFLL` gives `3 3 N LOST` (sample robot 2).

## S6: Scent

A lost robot leaves a scent at the point it left from. Later off-grid moves from that point are ignored, in any direction (D9, D10).

**Done when:**

- the full sample gives the full sample output (this is the main test)
- the corner case passes: robot A is lost going north from `(5,3)`, then robot B going east from `(5,3)` survives
- a single-point grid `0 0` behaves correctly (D13)

## S7: Input checks

Check the whole input before running anything. Collect every error with its line number, write them to stderr, write nothing to stdout, and exit 1 (D14, D15). The parser checks letters against the command table's keys (D8).

**Done when:** each invalid case in D15 has a test, input with several errors reports all of them, and the CLI exit codes are 0 or 1 as D18 says.

## S8: Messy whitespace

Accept tabs and repeated spaces, strip `\r`, ignore blank lines at the end of the input, and treat a grid line with no robots as valid with empty output (D16, D17).

**Done when:** the sample written with `\r\n` line endings, tabs, repeated spaces and extra blank lines at the end gives the same output as the clean sample.

## S9: Standalone tests for `Mars` and the command table

Test the two pieces where a direct test says more than a whole input can: `Mars` (grid edges, scent tied to a point) and `commands` (every letter from every orientation, and adding a new command, D8). `run()` stays the main test layer.

**Done when:** `mars.test.ts` and `commands.test.ts` sit next to their code. One test adds a made-up command and shows the input checks then accept its letter. Each new test is shown to fail when the code it covers is broken on purpose.

## S10: Visual maps with `--visual`

With `--visual`, the CLI writes a map to stderr after each robot: the grid, the robot's path, where it ended and which way it faces, and the scents so far (D19). stdout is unchanged.

**Done when:** sample robot 3's map shows its path, its final arrow and robot 2's scent. A lost robot's heading says LOST. Grids wider than 9 keep their columns lined up. The CLI with `--visual` writes the maps to stderr and the unchanged result lines to stdout.

## S11: Core separate from input and output

Split the core from the edges as D20 describes, with no change in behaviour. Files move into `input/`, `core/` and `output/` (D7). `readInput` returns a `Scenario`, `takeStep` decides one instruction, `oneAfterAnother` returns the events, and the spec's output and the `--visual` maps are both built from those events. `cli.ts` runs the robots once.

**Done when:** a core test runs a `Scenario` and checks its events with no input text; the spec's output and the maps are built from events; nothing in `core/` imports from outside `core/`; and every earlier test still passes.

## S12: Fixes from the whole-repo review

Reject unknown command-line options (D21). Give a blank line in the position slot its own error and carry on reading after it (D22). Tidy the code the standards review flagged, with no other change in behaviour.

**Done when:** `--bogus` exits 1 with the D21 message and nothing on stdout; `5 3⏎⏎1 1 E⏎L` reports only `line 2: blank line where a robot's position should be`; and every earlier test still passes.

## Not in this plan

Collisions (F1), an audit log or step trace (F2) and direction-based scent (F3) and robots moving at the same time (F4) are all waiting on a later discussion.
