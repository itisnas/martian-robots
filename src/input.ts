import { readGrid, readInstructions, readRobot } from "./line-readers.ts";
import type { Mars } from "./mars.ts";
import type { Robot } from "./types.ts";

// Thrown when the input breaks the spec. Holds every problem found, not just the first (D14).
export class InputError extends Error {
  errors: string[];

  constructor(errors: string[]) {
    super(errors.join("\n"));
    this.errors = errors;
  }
}

type Journey = { robot: Robot; instructions: string };
type Input = { mars: Mars; journeys: Journey[] };

// Reads and checks the whole input, line by line, and throws InputError listing every problem.
export function readInput(input: string): Input {
  if (input.trim() === "") throw new InputError(["line 1: input is empty"]);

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
  for (let i = 1; i < lines.length; i += 2) {
    // Blank lines after the last robot are ignored (D17).
    // Anywhere else, a blank line is read as an empty instruction line (D16).
    const onlyBlankLinesLeft = lines.slice(i).every((line) => line === "");
    if (onlyBlankLinesLeft) break;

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
  }

  if (problems.length > 0 || !grid.value) throw new InputError(problems);
  return { mars: grid.value, journeys };
}
