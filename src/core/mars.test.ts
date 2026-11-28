import { describe, expect, test } from "vitest";
import { Mars } from "./mars.ts";

describe("Mars.contains", () => {
  const mars = new Mars(5, 3);

  test.each([
    { x: 0, y: 0 },
    { x: 5, y: 3 },
    { x: 0, y: 3 },
    { x: 5, y: 0 },
  ])("includes the corner $x $y", (point) => {
    expect(mars.contains(point)).toBe(true);
  });

  test.each([
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 6, y: 0 },
    { x: 0, y: 4 },
  ])("excludes $x $y, one step past an edge", (point) => {
    expect(mars.contains(point)).toBe(false);
  });

  test("a 0 0 grid holds a single point", () => {
    const tiny = new Mars(0, 0);

    expect(tiny.contains({ x: 0, y: 0 })).toBe(true);
    expect(tiny.contains({ x: 1, y: 0 })).toBe(false);
    expect(tiny.contains({ x: 0, y: 1 })).toBe(false);
  });
});

describe("Mars scents", () => {
  test("a new Mars has no scents", () => {
    expect(new Mars(5, 3).hasScentAt({ x: 3, y: 3 })).toBe(false);
  });

  test("a scent is found only at the point where it was left (D9)", () => {
    const mars = new Mars(5, 3);

    mars.leaveScentAt({ x: 3, y: 3 });

    expect(mars.hasScentAt({ x: 3, y: 3 })).toBe(true);
    expect(mars.hasScentAt({ x: 3, y: 2 })).toBe(false);
    expect(mars.hasScentAt({ x: 2, y: 3 })).toBe(false);
  });

  test("each Mars keeps its own scents", () => {
    const first = new Mars(5, 3);
    const second = new Mars(5, 3);

    first.leaveScentAt({ x: 3, y: 3 });

    expect(second.hasScentAt({ x: 3, y: 3 })).toBe(false);
  });
});
