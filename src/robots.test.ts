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
