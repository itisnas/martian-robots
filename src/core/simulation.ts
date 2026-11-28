import { commands } from "./commands.ts";
import type { Mars } from "./mars.ts";
import type { Event, Journey, Robot } from "./types.ts";

// What the core runs: the grid, and each robot with its instructions. Any input format produces this (D20).
export type Scenario = { mars: Mars; journeys: Journey[] };

// Each robot finishes before the next one starts, so it sees every scent left before it.
export function oneAfterAnother({ mars, journeys }: Scenario): Event[] {
  return journeys.flatMap(({ robot, instructions }, i) => {
    const robotNumber = i + 1;
    const events: Event[] = [{ kind: "started", robotNumber, robot }];

    let current = robot;
    for (const letter of instructions) {
      const event = takeStep({ robotNumber, robot: current, letter, mars });
      events.push(event);

      // A lost robot stops running (D11).
      if (event.kind === "lost") break;
      current = event.robot;
    }

    return events;
  });
}

type TakeStepProps = { robotNumber: number; robot: Robot; letter: string; mars: Mars };

// The one place that decides what a single instruction does. A new rule is a new line here (D20).
function takeStep({ robotNumber, robot, letter, mars }: TakeStepProps): Event {
  const next = commands[letter](robot);
  if (mars.contains(next)) return { kind: "moved", robotNumber, robot: next };

  // The move would go off the edge. If an earlier robot was lost from here, ignore it (D9, D10).
  if (mars.hasScentAt(robot)) return { kind: "ignored", robotNumber, robot };

  // Otherwise this robot is lost: it stops where it was and warns later robots (D11).
  mars.leaveScentAt(robot);
  return { kind: "lost", robotNumber, robot };
}
