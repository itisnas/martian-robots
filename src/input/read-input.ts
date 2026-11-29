import { readGrid, readInstructions, readRobot } from "./line-readers.ts";
import type { Scenario } from "../core/simulation.ts";
import type { Journey } from "../core/types.ts";

// Thrown when the input breaks the spec. Its message lists every problem found, one per line,
// not just the first (D14).
export class InputError extends Error {}

// Reads and checks the whole input, line by line, and throws InputError listing every problem.
// The core only ever sees the Scenario this returns, never the text (D20).
export function readInput(input: string): Scenario {
  if (input.trim() === "") throw new InputError("line 1: input is empty");

  // The final "\n" ends the last line; it doesn't start a new, empty one.
  // Trimming each line drops stray spaces and the "\r" of Windows line endings (D17).
  const lines = input
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => line.trim());

  const problems: string[] = [];
  const recordProblems = (lineIndex: number, lineProblems: string[]) => {
    for (const problem of lineProblems) problems.push(`line ${lineIndex + 1}: ${problem}`);
  };

  const grid = readGrid(lines[0]);
  recordProblems(0, grid.problems);

  // Each robot takes two lines: its position, then its instructions.
  const journeys: Journey[] = [];
  let i = 1;
  while (i < lines.length) {
    // Blank lines after the last robot are ignored (D17).
    const onlyBlankLinesLeft = lines.slice(i).every((line) => line === "");
    if (onlyBlankLinesLeft) break;

    // A blank position line is reported on its own, and reading picks up again on the next line,
    // so later robots don't get misleading errors (D22). A blank instruction line is valid (D16).
    if (lines[i] === "") {
      recordProblems(i, ["blank line where a robot's position should be"]);
      i += 1;
      continue;
    }

    const robot = readRobot(lines[i], grid.value);
    recordProblems(i, robot.problems);

    if (i + 1 === lines.length) {
      recordProblems(i, ["robot has no instruction line"]);
      break;
    }

    const instructions = readInstructions(lines[i + 1]);
    recordProblems(i + 1, instructions.problems);

    if (robot.value && instructions.value !== undefined) {
      journeys.push({ robot: robot.value, instructions: instructions.value });
    }

    i += 2;
  }

  if (problems.length > 0 || !grid.value) throw new InputError(problems.join("\n"));
  return { mars: grid.value, journeys };
}
