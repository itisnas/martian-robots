import type { Point } from "./types.ts";

// The bounded grid robots move on, with the scents that lost robots leave behind.
// The lower-left corner is always 0, 0.
export class Mars {
  readonly maxX: number;
  readonly maxY: number;
  #scents = new Map<string, Point>(); // keyed by "x y"

  constructor(maxX: number, maxY: number) {
    this.maxX = maxX;
    this.maxY = maxY;
  }

  contains({ x, y }: Point): boolean {
    return x >= 0 && y >= 0 && x <= this.maxX && y <= this.maxY;
  }

  hasScentAt({ x, y }: Point): boolean {
    return this.#scents.has(`${x} ${y}`);
  }

  leaveScentAt({ x, y }: Point): void {
    this.#scents.set(`${x} ${y}`, { x, y });
  }

  scentedPoints(): Point[] {
    return [...this.#scents.values()];
  }
}
