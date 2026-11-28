export type Orientation = "N" | "E" | "S" | "W";
export type Point = { x: number; y: number };
export type Robot = Point & { orientation: Orientation };
