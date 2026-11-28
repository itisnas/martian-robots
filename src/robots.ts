import { readInput } from "./input.ts";
import { followInstructions } from "./movement.ts";
import type { Outcome } from "./movement.ts";

export { InputError } from "./input.ts";

// The whole input is read and checked before any robot moves, so bad input never gives partial output.
// Robots then move one at a time on the same Mars, so each one sees the scents left before it.
export function run(input: string): string {
  const { mars, journeys } = readInput(input);

  return journeys
    .map((journey) => followInstructions({ ...journey, mars }))
    .map(describeOutcome)
    .join("");
}

// One output line per robot: where it ended up, and LOST if it fell off the grid.
function describeOutcome({ robot, lost }: Outcome): string {
  const lostMarker = lost ? " LOST" : "";
  return `${robot.x} ${robot.y} ${robot.orientation}${lostMarker}\n`;
}
