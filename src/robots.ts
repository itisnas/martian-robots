type Orientation = "N" | "E" | "S" | "W";
type Robot = { x: number; y: number; orientation: Orientation };
type Command = (robot: Robot) => Robot;

export function run(input: string): string {
  const [, positionLine, instructionLine] = input.split("\n"); // line 0 is the grid
  if (!positionLine) return "";

  let robot = parseRobot(positionLine);
  for (const letter of instructionLine) {
    robot = commands[letter](robot);
  }

  return `${robot.x} ${robot.y} ${robot.orientation}\n`;
}

function parseRobot(line: string): Robot {
  const [x, y, orientation] = line.split(" ");
  return { x: Number(x), y: Number(y), orientation: orientation as Orientation };
}

// A new command is one new entry here (D8).
const commands: Record<string, Command> = {
  L: (robot) => ({ ...robot, orientation: leftOf[robot.orientation] }),
  R: (robot) => ({ ...robot, orientation: rightOf[robot.orientation] }),
};

const leftOf: Record<Orientation, Orientation> = { N: "W", W: "S", S: "E", E: "N" };
const rightOf: Record<Orientation, Orientation> = { N: "E", E: "S", S: "W", W: "N" };
