import { expect, test } from "vitest";
import type { Event } from "../core/types.ts";
import { describeResults } from "./results.ts";

test("the spec's output is built from events alone: each robot's last event, with LOST if it fell (D20)", () => {
  const at = { x: 1, y: 1, orientation: "N" as const };
  const events: Event[] = [
    { kind: "started", robotNumber: 1, robot: at },
    { kind: "lost", robotNumber: 1, robot: at },
    { kind: "started", robotNumber: 2, robot: at },
    { kind: "ignored", robotNumber: 2, robot: at },
  ];

  expect(describeResults(events)).toBe("1 1 N LOST\n1 1 N\n");
});
