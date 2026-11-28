import type { Mars } from "../core/mars.ts";
import type { Event, Orientation, Point } from "../core/types.ts";
import { describePosition } from "./results.ts";

const ARROWS: Record<Orientation, string> = { N: "▲", E: "▶", S: "▼", W: "◀" };
const LEGEND = "▲ robot  o path  ✕ scent";

// One map per robot, each showing the run as it stood when that robot finished (D19).
// Only the grid's size is read from mars. Scents come from the events.
export function drawMaps(events: Event[], mars: Mars): string[] {
  const robotNumbers = [...new Set(events.map((event) => event.robotNumber))];

  return robotNumbers.map((robotNumber) => {
    const lastIndex = events.findLastIndex((event) => event.robotNumber === robotNumber);
    return drawMap({ robotNumber, eventsSoFar: events.slice(0, lastIndex + 1), mars });
  });
}

type DrawMapProps = { robotNumber: number; eventsSoFar: Event[]; mars: Mars };

// Draws the grid with north at the top. Each cell shows, in order of priority:
// the robot's final position and heading, a scent, the robot's path, or an empty point.
function drawMap({ robotNumber, eventsSoFar, mars }: DrawMapProps): string {
  const ownEvents = eventsSoFar.filter((event) => event.robotNumber === robotNumber);
  const start = ownEvents[0].robot;
  const { kind, robot } = ownEvents.at(-1)!;
  const path = ownEvents
    .filter((event) => event.kind === "started" || event.kind === "moved")
    .map((event) => event.robot);
  // Every lost robot left a scent at its last point on the grid (D11).
  const scents = eventsSoFar.filter((event) => event.kind === "lost").map((event) => event.robot);

  const cellWidth = String(mars.maxX).length;
  const labelWidth = String(mars.maxY).length;

  const isAt = (points: Point[], x: number, y: number) =>
    points.some((point) => point.x === x && point.y === y);

  const cellAt = (x: number, y: number): string => {
    if (robot.x === x && robot.y === y) return ARROWS[robot.orientation];
    if (isAt(scents, x, y)) return "✕";
    if (isAt(path, x, y)) return "o";
    return "·";
  };

  const xs = range(mars.maxX);
  const rows = range(mars.maxY)
    .reverse()
    .map((y) => {
      const cells = xs.map((x) => cellAt(x, y).padStart(cellWidth));
      return `${String(y).padStart(labelWidth)} │ ${cells.join(" ")}`;
    });

  const rowWidth = xs.length * (cellWidth + 1) - 1;
  const margin = " ".repeat(labelWidth);
  const lostMarker = kind === "lost" ? " LOST" : "";

  return [
    `Robot ${robotNumber}: ${describePosition(start)} → ${describePosition(robot)}${lostMarker}`,
    ...rows,
    `${margin} └${"─".repeat(rowWidth + 1)}`,
    `${margin}   ${xs.map((x) => String(x).padStart(cellWidth)).join(" ")}`,
    LEGEND,
    "",
  ].join("\n");
}

// 0, 1, ..., last
function range(last: number): number[] {
  return Array.from({ length: last + 1 }, (_, i) => i);
}
