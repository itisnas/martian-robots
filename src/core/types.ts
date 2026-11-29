// The words of the problem. Every folder uses these: input builds them, core runs them, output describes them.

// The type is read from the list, so input checks and types can't drift apart.
export const ORIENTATIONS = ["N", "E", "S", "W"] as const;
export type Orientation = (typeof ORIENTATIONS)[number];
export type Point = { x: number; y: number };
export type Robot = Point & { orientation: Orientation };

// One robot and the instructions it will follow.
export type Journey = { robot: Robot; instructions: string };

// What happened to one robot at one moment. Every output is built from a list of these (D20).
// "ignored" is an off-grid move that a scent stopped. "lost" holds the last point on the grid.
export type Event = {
  kind: "started" | "moved" | "ignored" | "lost";
  robotNumber: number;
  robot: Robot;
};
