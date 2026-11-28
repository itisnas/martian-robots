import { commands } from "./commands.ts";
import type { Mars } from "./mars.ts";
import type { Point, Robot } from "./types.ts";

// path lists every grid point the robot stood on, in order, starting where it began.
export type Outcome = { robot: Robot; lost: boolean; path: Point[] };
type FollowInstructionsProps = { robot: Robot; instructions: string; mars: Mars };

export function followInstructions({
  robot,
  instructions,
  mars,
}: FollowInstructionsProps): Outcome {
  const path: Point[] = [robot];

  for (const letter of instructions) {
    const next = commands[letter](robot);

    if (mars.contains(next)) {
      robot = next;
      path.push(robot);
      continue;
    }

    // The move would go off the edge. If an earlier robot was lost from here, ignore it (D9, D10).
    if (mars.hasScentAt(robot)) continue;

    // Otherwise this robot is lost: it stops where it was and warns later robots (D11).
    mars.leaveScentAt(robot);
    return { robot, lost: true, path };
  }

  return { robot, lost: false, path };
}
