import { commands } from "./commands.ts";
import type { Mars } from "./mars.ts";
import type { Robot } from "./types.ts";

export type Outcome = { robot: Robot; lost: boolean };
type FollowInstructionsProps = { robot: Robot; instructions: string; mars: Mars };

export function followInstructions({
  robot,
  instructions,
  mars,
}: FollowInstructionsProps): Outcome {
  for (const letter of instructions) {
    const next = commands[letter](robot);

    if (mars.contains(next)) {
      robot = next;
      continue;
    }

    // The move would go off the edge. If an earlier robot was lost from here, ignore it (D9, D10).
    if (mars.hasScentAt(robot)) continue;

    // Otherwise this robot is lost: it stops where it was and warns later robots (D11).
    mars.leaveScentAt(robot);
    return { robot, lost: true };
  }

  return { robot, lost: false };
}
