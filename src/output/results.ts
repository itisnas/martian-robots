import type { Event, Robot } from "../core/types.ts";

// One output line per robot: where its last event left it, and LOST if it fell off the grid.
export function describeResults(events: Event[]): string {
  // A Map keeps robots in the order they first appear.
  const lastEventOf = new Map<number, Event>();
  for (const event of events) lastEventOf.set(event.robotNumber, event);

  return [...lastEventOf.values()].map((event) => `${describeEnd(event)}\n`).join("");
}

// Where a robot's last event left it, as the spec writes it, e.g. "3 3 N LOST".
export function describeEnd({ kind, robot }: Event): string {
  const lostMarker = kind === "lost" ? " LOST" : "";
  return `${describePosition(robot)}${lostMarker}`;
}

// A robot's position as the spec writes it, e.g. "1 1 E".
export function describePosition({ x, y, orientation }: Robot): string {
  return `${x} ${y} ${orientation}`;
}
