import type { Orientation, Point, Robot } from "./types.ts";

type Command = (robot: Robot) => Robot;

// A new command is one new entry here (D8). The input checks read their letters from this table.
export const commands: Record<string, Command> = {
  L: (robot) => ({ ...robot, orientation: leftOf[robot.orientation] }),
  R: (robot) => ({ ...robot, orientation: rightOf[robot.orientation] }),
  F: (robot) => {
    const step = stepFor[robot.orientation];
    return { ...robot, x: robot.x + step.x, y: robot.y + step.y };
  },
};

const leftOf: Record<Orientation, Orientation> = { N: "W", W: "S", S: "E", E: "N" };
const rightOf: Record<Orientation, Orientation> = { N: "E", E: "S", S: "W", W: "N" };

// North goes from (x, y) to (x, y+1).
const stepFor: Record<Orientation, Point> = {
  N: { x: 0, y: 1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: -1 },
  W: { x: -1, y: 0 },
};
