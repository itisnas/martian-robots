type Orientation = "N" | "E" | "S" | "W";
type Robot = { x: number; y: number; orientation: Orientation };
type Command = (robot: Robot) => Robot;

export function run(input: string): string {
  const [, ...robotLines] = input.split("\n"); // line 0 is the grid
  let output = "";

  // Each robot takes two lines: its position, then its instructions.
  for (let i = 0; i < robotLines.length; i += 2) {
    const positionLine = robotLines[i];
    const instructionLine = robotLines[i + 1];
    if (!positionLine) break; // the input's trailing newline

    let robot = parseRobot(positionLine);
    for (const letter of instructionLine) {
      robot = commands[letter](robot);
    }

    output += `${robot.x} ${robot.y} ${robot.orientation}\n`;
  }

  return output;
}

function parseRobot(line: string): Robot {
  const [x, y, orientation] = line.split(" ");
  return { x: Number(x), y: Number(y), orientation: orientation as Orientation };
}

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

// North goes from (x, y) to (x, y+1).
const stepFor: Record<Orientation, { x: number; y: number }> = {
  N: { x: 0, y: 1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: -1 },
  W: { x: -1, y: 0 },
};
