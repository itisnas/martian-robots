import type { Outcome } from "./movement.ts";
import type { Orientation, Point, Robot } from "./types.ts";

// Everything one map needs, captured right after the robot finished.
export type RobotRun = { start: Robot; outcome: Outcome; topRight: Point; scents: Point[] };

const ARROWS: Record<Orientation, string> = { N: "▲", E: "▶", S: "▼", W: "◀" };
const LEGEND = "▲ robot  o path  ✕ scent";

// Draws the grid with north at the top. Each cell shows, in order of priority:
// the robot's final position and heading, a scent, the robot's path, or an empty point.
export function drawMap(run: RobotRun, robotNumber: number): string {
  const { start, outcome, topRight, scents } = run;
  const { robot, lost } = outcome;
  const cellWidth = String(topRight.x).length;
  const labelWidth = String(topRight.y).length;

  const isAt = (points: Point[], x: number, y: number) =>
    points.some((point) => point.x === x && point.y === y);

  const cellAt = (x: number, y: number): string => {
    if (robot.x === x && robot.y === y) return ARROWS[robot.orientation];
    if (isAt(scents, x, y)) return "✕";
    if (isAt(outcome.path, x, y)) return "o";
    return "·";
  };

  const xs = range(topRight.x);
  const rows = range(topRight.y)
    .reverse()
    .map((y) => {
      const cells = xs.map((x) => cellAt(x, y).padStart(cellWidth));
      return `${String(y).padStart(labelWidth)} │ ${cells.join(" ")}`;
    });

  const rowWidth = xs.length * (cellWidth + 1) - 1;
  const margin = " ".repeat(labelWidth);
  const lostMarker = lost ? " LOST" : "";

  return [
    `Robot ${robotNumber}: ${describePosition(start)} → ${describePosition(robot)}${lostMarker}`,
    ...rows,
    `${margin} └${"─".repeat(rowWidth + 1)}`,
    `${margin}   ${xs.map((x) => String(x).padStart(cellWidth)).join(" ")}`,
    LEGEND,
    "",
  ].join("\n");
}

// A robot's position as the spec writes it, e.g. "1 1 E".
export function describePosition({ x, y, orientation }: Robot): string {
  return `${x} ${y} ${orientation}`;
}

// 0, 1, ..., last
function range(last: number): number[] {
  return Array.from({ length: last + 1 }, (_, i) => i);
}
