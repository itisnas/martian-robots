import { expect, test } from "vitest";
import { commands } from "./commands.ts";
import { run } from "./robots.ts";
import type { Orientation } from "./types.ts";

const start = { x: 2, y: 2 };

test.each<[Orientation, Orientation]>([
  ["N", "W"],
  ["W", "S"],
  ["S", "E"],
  ["E", "N"],
])("L turns %s to %s and stays put", (from, to) => {
  expect(commands.L({ ...start, orientation: from })).toEqual({ ...start, orientation: to });
});

test.each<[Orientation, Orientation]>([
  ["N", "E"],
  ["E", "S"],
  ["S", "W"],
  ["W", "N"],
])("R turns %s to %s and stays put", (from, to) => {
  expect(commands.R({ ...start, orientation: from })).toEqual({ ...start, orientation: to });
});

test.each<[Orientation, number, number]>([
  ["N", 2, 3],
  ["E", 3, 2],
  ["S", 2, 1],
  ["W", 1, 2],
])("F facing %s moves to %i %i and keeps facing the same way", (orientation, x, y) => {
  expect(commands.F({ ...start, orientation })).toEqual({ x, y, orientation });
});

test("a new command is one new table entry: the input checks accept its letter with no other change (D8)", () => {
  // "J" jumps two points forward: a made-up command, added here only for this test.
  commands.J = (robot) => commands.F(commands.F(robot));

  try {
    expect(run("5 3\n1 1 N\nJ\n")).toBe("1 3 N\n");
  } finally {
    delete commands.J;
  }
});
