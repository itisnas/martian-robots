import { expect, test } from "vitest";
import { oneAfterAnother } from "../core/simulation.ts";
import { readInput } from "../input/read-input.ts";
import { drawMaps } from "./maps.ts";

// The maps are drawn from the events of one run (D20).
function mapsFor(input: string): string[] {
  const scenario = readInput(input);
  return drawMaps(oneAfterAnother(scenario), scenario.mars);
}

const SAMPLE_INPUT = "5 3\n1 1 E\nRFRFRFRF\n3 2 N\nFRRFLLFFRRFLL\n0 3 W\nLLFFFLFLFL\n";

test("sample robot 3's map shows its path, where it ended facing south, and robot 2's scent", () => {
  expect(mapsFor(SAMPLE_INPUT)[2]).toBe(
    [
      "Robot 3: 0 3 W → 2 3 S",
      "3 │ o o ▼ ✕ · ·",
      "2 │ · · · · · ·",
      "1 │ · · · · · ·",
      "0 │ · · · · · ·",
      "  └────────────",
      "    0 1 2 3 4 5",
      "▲ robot  o path  ✕ scent",
      "",
    ].join("\n"),
  );
});

test("a lost robot's map heading says LOST, and the robot stays on its last grid point", () => {
  const [heading, topRow] = mapsFor(SAMPLE_INPUT)[1].split("\n");

  expect(heading).toBe("Robot 2: 3 2 N → 3 3 N LOST");
  expect(topRow).toBe("3 │ · · · ▲ · ·");
});

test("on a grid wider than 9, each column label sits under its column", () => {
  const lines = mapsFor("12 2\n11 1 E\nF\n")[0].split("\n");
  const rowWithRobot = lines.find((line) => line.startsWith("1 │"))!;
  const xLabels = lines.find((line) => /^\s+0\s+1\s/.test(line))!;

  expect(rowWithRobot.indexOf("▶")).toBe(xLabels.indexOf("12") + 1);
});
