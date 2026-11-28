import type { Event, Robot } from "../core/types.ts";

// One output line per robot: where its last event left it, and LOST if it fell off the grid.
export function describeResults(events: Event[]): string {
  // A Map keeps robots in the order they first appear.
  const lastEventOf = new Map<number, Event>();
  for (const event of events) lastEventOf.set(event.robotNumber, event);

  return [...lastEventOf.values()]
    .map(({ kind, robot }) => {
      const lostMarker = kind === "lost" ? " LOST" : "";
      return `${describePosition(robot)}${lostMarker}\n`;
    })
    .join("");
}

// A robot's position as the spec writes it, e.g. "1 1 E".
export function describePosition({ x, y, orientation }: Robot): string {
  return `${x} ${y} ${orientation}`;
}
