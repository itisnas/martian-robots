type Orientation = "N" | "E" | "S" | "W";
type Robot = { x: number; y: number; orientation: Orientation };
type Grid = { maxX: number; maxY: number }; // the lower-left corner is always 0, 0

export function run(input: string): string {
  const [gridLine, ...robotLines] = input.split("\n");
  const grid = parseGrid(gridLine);
  const scents = new Set<string>(); // shared by all robots, so one robot's loss protects the next
  let output = "";

  // Each robot takes two lines: its position, then its instructions.
  for (let i = 0; i < robotLines.length; i += 2) {
    const positionLine = robotLines[i];
    const instructionLine = robotLines[i + 1];
    if (!positionLine) break; // the input's trailing newline

    const { robot, lost } = drive({
      robot: parseRobot(positionLine),
      instructions: instructionLine,
      grid,
      scents,
    });

    const lostMarker = lost ? " LOST" : "";
    output += `${robot.x} ${robot.y} ${robot.orientation}${lostMarker}\n`;
  }

  return output;
}

function parseGrid(line: string): Grid {
  const [maxX, maxY] = line.split(" ");
  return { maxX: Number(maxX), maxY: Number(maxY) };
}

function parseRobot(line: string): Robot {
  const [x, y, orientation] = line.split(" ");
  return { x: Number(x), y: Number(y), orientation: orientation as Orientation };
}

type Outcome = { robot: Robot; lost: boolean };
type DriveProps = { robot: Robot; instructions: string; grid: Grid; scents: Set<string> };

// A robot that would leave the grid is lost and stops where it was (D11),
// unless an earlier robot was lost from the same point: then the move is ignored (D9, D10).
function drive({ robot, instructions, grid, scents }: DriveProps): Outcome {
  for (const letter of instructions) {
    const next = commands[letter](robot);
    if (!isOffGrid(next, grid)) {
      robot = next;
      continue;
    }

    const point = `${robot.x} ${robot.y}`;
    if (scents.has(point)) continue;

    scents.add(point);
    return { robot, lost: true };
  }

  return { robot, lost: false };
}

function isOffGrid({ x, y }: Robot, grid: Grid): boolean {
  return x < 0 || y < 0 || x > grid.maxX || y > grid.maxY;
}

type Command = (robot: Robot) => Robot;

// A new command is one new entry here (D8).
const commands: Record<string, Command> = {
  L: (robot) => ({ ...robot, orientation: leftOf[robot.orientation] }),
  R: (robot) => ({ ...robot, orientation: rightOf[robot.orientation] }),
  F: (robot) => {
    const step = stepFor[robot.orientation];
    return { ...robot, x: robot.x + step.x, y: robot.y + step.y };
  },
};

const leftOf: Record<Orientation, Orientation> = { N: "W", W: "S", S: "E", E: "N" };
const rightOf: Record<Orientation, Orientation> = { N: "E", E: "S", S: "W", W: "N" };

type Step = { x: number; y: number };

// North goes from (x, y) to (x, y+1).
const stepFor: Record<Orientation, Step> = {
  N: { x: 0, y: 1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: -1 },
  W: { x: -1, y: 0 },
};
