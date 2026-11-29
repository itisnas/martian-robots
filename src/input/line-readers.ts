import { commands } from "../core/commands.ts";
import { Mars } from "../core/mars.ts";
import { ORIENTATIONS } from "../core/types.ts";
import type { Orientation, Robot } from "../core/types.ts";

// Fields on a line can be separated by any spaces or tabs (D17).

// What reading one line gives: its value, or the problems that stopped it being read.
type Read<T> = { value?: T; problems: string[] };

export function readGrid(line: string): Read<Mars> {
  const parts = line.split(/\s+/);
  if (parts.length !== 2) return { problems: ['grid must be two coordinates, like "5 3"'] };

  const problems = parts.flatMap(coordinateProblems);
  if (problems.length > 0) return { problems };

  const [maxX, maxY] = parts.map(Number);
  return { value: new Mars(maxX, maxY), problems: [] };
}

// The off-grid check needs a valid grid, so it is skipped when the grid line was bad.
export function readRobot(line: string, mars: Mars | undefined): Read<Robot> {
  const parts = line.split(/\s+/);
  if (parts.length !== 3) return { problems: ['position must be "x y orientation", like "1 1 E"'] };

  const [x, y, orientation] = parts;
  const problems = [x, y].flatMap(coordinateProblems);
  if (!isOrientation(orientation)) {
    problems.push(`orientation "${orientation}" must be one of ${ORIENTATIONS.join(", ")}`);
    return { problems };
  }
  if (problems.length > 0) return { problems };

  const robot = { x: Number(x), y: Number(y), orientation };
  if (mars && !mars.contains(robot)) {
    return { problems: [`robot starts off the grid at ${x} ${y}`] };
  }

  return { value: robot, problems: [] };
}

function isOrientation(value: string): value is Orientation {
  return ORIENTATIONS.some((orientation) => orientation === value);
}

const MAX_INSTRUCTIONS = 99; // the spec says "less than 100 characters"

// Letters are checked against the command table, so a new command needs no change here (D8).
export function readInstructions(line: string): Read<string> {
  const unknownLetters = [...new Set(line)].filter((letter) => !Object.hasOwn(commands, letter));
  const problems = unknownLetters.map((letter) => `unknown instruction "${letter}"`);

  if (line.length > MAX_INSTRUCTIONS) {
    problems.push(
      `instructions are ${line.length} characters long; the limit is ${MAX_INSTRUCTIONS}`,
    );
  }

  return problems.length > 0 ? { problems } : { value: line, problems: [] };
}

const MAX_COORDINATE = 50;

function coordinateProblems(value: string): string[] {
  const isWholeNumber = /^\d+$/.test(value);
  if (isWholeNumber && Number(value) <= MAX_COORDINATE) return [];

  return [`coordinate "${value}" must be a whole number from 0 to ${MAX_COORDINATE}`];
}
