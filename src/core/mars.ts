import type { Point } from "./types.ts";

// The bounded grid robots move on, with the scents that lost robots leave behind.
// The lower-left corner is always 0, 0.
export class Mars {
  readonly maxX: number;
  readonly maxY: number;
  #scents = new Set<string>(); // each scent keyed by keyOf

  constructor(maxX: number, maxY: number) {
    this.maxX = maxX;
    this.maxY = maxY;
  }

  contains({ x, y }: Point): boolean {
    return x >= 0 && y >= 0 && x <= this.maxX && y <= this.maxY;
  }

  hasScentAt(point: Point): boolean {
    return this.#scents.has(keyOf(point));
  }

  leaveScentAt(point: Point): void {
    this.#scents.add(keyOf(point));
  }
}

// A Set compares objects by identity, so each point is stored as its "x y" text.
function keyOf({ x, y }: Point): string {
  return `${x} ${y}`;
}
