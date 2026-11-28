import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";

test("cli exits 0 for a grid with no robots", () => {
  const result = spawnSync("node", ["src/cli.ts"], { input: "5 3\n", encoding: "utf8" });
  expect(result.status).toBe(0);
});
