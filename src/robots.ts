import { readInput } from "./input.ts";
import { describePosition, drawMap } from "./map.ts";
import type { RobotRun } from "./map.ts";
import { followInstructions } from "./movement.ts";
import type { Outcome } from "./movement.ts";

export { InputError } from "./input.ts";

// The spec's output: one line per robot.
export function run(input: string): string {
  return simulate(input)
    .map(({ outcome }) => describeOutcome(outcome))
    .join("");
}

// One map per robot, for --visual (D19).
export function drawMaps(input: string): string[] {
  return simulate(input).map((robotRun, i) => drawMap(robotRun, i + 1));
}

// The whole input is read and checked before any robot moves, so bad input never gives partial output.
// Robots then move one at a time on the same Mars, so each one sees the scents left before it.
function simulate(input: string): RobotRun[] {
  const { mars, journeys } = readInput(input);
  const topRight = { x: mars.maxX, y: mars.maxY };

  return journeys.map((journey) => {
    const outcome = followInstructions({ ...journey, mars });
    return { start: journey.robot, outcome, topRight, scents: mars.scentedPoints() };
  });
}

// One output line per robot: where it ended up, and LOST if it fell off the grid.
function describeOutcome({ robot, lost }: Outcome): string {
  const lostMarker = lost ? " LOST" : "";
  return `${describePosition(robot)}${lostMarker}\n`;
}
