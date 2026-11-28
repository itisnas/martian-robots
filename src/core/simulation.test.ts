import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { Mars } from "./mars.ts";
import { oneAfterAnother } from "./simulation.ts";

test("robots run one after another and report each step as an event, with no input text (D20)", () => {
  const scenario = {
    mars: new Mars(1, 1),
    journeys: [
      { robot: { x: 1, y: 1, orientation: "N" as const }, instructions: "FL" },
      { robot: { x: 1, y: 1, orientation: "N" as const }, instructions: "FL" },
    ],
  };

  expect(oneAfterAnother(scenario)).toEqual([
    { kind: "started", robotNumber: 1, robot: { x: 1, y: 1, orientation: "N" } },
    { kind: "lost", robotNumber: 1, robot: { x: 1, y: 1, orientation: "N" } },
    { kind: "started", robotNumber: 2, robot: { x: 1, y: 1, orientation: "N" } },
    { kind: "ignored", robotNumber: 2, robot: { x: 1, y: 1, orientation: "N" } },
    { kind: "moved", robotNumber: 2, robot: { x: 1, y: 1, orientation: "W" } },
  ]);
});

test("the core never imports from outside core/, so input and output can change without touching it (D20)", () => {
  const coreFiles = readdirSync(import.meta.dirname).filter((file) => !file.endsWith(".test.ts"));

  for (const file of coreFiles) {
    const source = readFileSync(`${import.meta.dirname}/${file}`, "utf8");
    expect(source, `${file} imports from outside core/`).not.toContain('from "../');
  }
});
