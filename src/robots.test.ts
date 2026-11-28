import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";
import { run } from "./robots.ts";

test("cli exits 0 for a grid with no robots", () => {
  const result = spawnSync("node", ["src/cli.ts"], { input: "5 3\n", encoding: "utf8" });
  expect(result.status).toBe(0);
});

test("robot with no instructions reports its starting position", () => {
  expect(run("5 3\n1 1 E\n\n")).toBe("1 1 E\n");
});

test("L turns the robot left on the spot", () => {
  expect(run("5 3\n1 1 E\nL\n")).toBe("1 1 N\n");
});

test("R turns the robot right on the spot", () => {
  expect(run("5 3\n1 1 E\nR\n")).toBe("1 1 S\n");
});

test("four right turns bring the robot back to where it faced", () => {
  expect(run("5 3\n1 1 E\nRRRR\n")).toBe("1 1 E\n");
});

test("F moves north to y+1", () => {
  expect(run("5 3\n1 1 N\nF\n")).toBe("1 2 N\n");
});

test("sample robot 1 moves round a square back to its start", () => {
  expect(run("5 3\n1 1 E\nRFRFRFRF\n")).toBe("1 1 E\n");
});

test("each robot gets its own output line, in input order", () => {
  expect(run("5 3\n1 1 E\nL\n2 2 N\nR\n")).toBe("1 1 N\n2 2 E\n");
});

test("sample robot 2 falls off the top edge and is reported LOST at its last grid point", () => {
  expect(run("5 3\n3 2 N\nFRRFLLFFRRFLL\n")).toBe("3 3 N LOST\n");
});

test("full sample: robot 3 is saved by robot 2's scent", () => {
  const input = "5 3\n1 1 E\nRFRFRFRF\n3 2 N\nFRRFLLFFRRFLL\n0 3 W\nLLFFFLFLFL\n";
  expect(run(input)).toBe("1 1 E\n3 3 N LOST\n2 3 S\n");
});

test("scent covers the whole point: a corner lost going north also blocks going east", () => {
  expect(run("5 3\n5 3 N\nF\n5 3 E\nF\n")).toBe("5 3 N LOST\n5 3 E\n");
});

test("a single-point grid: once scented, every move off it is ignored", () => {
  expect(run("0 0\n0 0 N\nF\n0 0 W\nFLF\n")).toBe("0 0 N LOST\n0 0 S\n");
});
