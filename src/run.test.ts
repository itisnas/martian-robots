import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { InputError, run } from "./run.ts";

// End-to-end tests: the spec's input text in, the spec's output text (or errors) out.

const SAMPLE_INPUT = "5 3\n1 1 E\nRFRFRFRF\n3 2 N\nFRRFLLFFRRFLL\n0 3 W\nLLFFFLFLFL\n";
const SAMPLE_OUTPUT = "1 1 E\n3 3 N LOST\n2 3 S\n";

// The problems run() rejected the input with, one per line.
function errorsFor(input: string): string[] {
  try {
    run(input);
  } catch (error) {
    if (error instanceof InputError) return error.message.split("\n");
    throw error;
  }
  throw new Error("expected run to reject the input");
}

// Runs the real CLI as a separate process, the way a user would.
function runCli(input: string, options: string[] = []) {
  return spawnSync("node", ["src/cli.ts", ...options], { input, encoding: "utf8" });
}

describe("the spec's sample", () => {
  test("full sample: robot 3 is saved by robot 2's scent", () => {
    expect(run(SAMPLE_INPUT)).toBe(SAMPLE_OUTPUT);
  });

  test("sample robot 1 moves round a square back to its start", () => {
    expect(run("5 3\n1 1 E\nRFRFRFRF\n")).toBe("1 1 E\n");
  });

  test("sample robot 2 falls off the top edge and is reported LOST at its last grid point", () => {
    expect(run("5 3\n3 2 N\nFRRFLLFFRRFLL\n")).toBe("3 3 N LOST\n");
  });
});

describe("turning and moving", () => {
  test("robot with no instructions reports its starting position", () => {
    expect(run("5 3\n1 1 E\n\n")).toBe("1 1 E\n");
  });

  test("L turns the robot left on the spot", () => {
    expect(run("5 3\n1 1 E\nL\n")).toBe("1 1 N\n");
  });

  test("R turns the robot right on the spot", () => {
    expect(run("5 3\n1 1 E\nR\n")).toBe("1 1 S\n");
  });

  test("four right turns bring the robot back to where it faced", () => {
    expect(run("5 3\n1 1 E\nRRRR\n")).toBe("1 1 E\n");
  });

  test("F moves north to y+1", () => {
    expect(run("5 3\n1 1 N\nF\n")).toBe("1 2 N\n");
  });

  test("each robot gets its own output line, in input order", () => {
    expect(run("5 3\n1 1 E\nL\n2 2 N\nR\n")).toBe("1 1 N\n2 2 E\n");
  });
});

describe("lost robots and scent", () => {
  test("scent covers the whole point: a corner lost going north also blocks going east", () => {
    expect(run("5 3\n5 3 N\nF\n5 3 E\nF\n")).toBe("5 3 N LOST\n5 3 E\n");
  });

  test("a single-point grid: once scented, every move off it is ignored", () => {
    expect(run("0 0\n0 0 N\nF\n0 0 W\nFLF\n")).toBe("0 0 N LOST\n0 0 S\n");
  });
});

describe("input checks", () => {
  describe("the grid line", () => {
    test("a grid coordinate over 50 is rejected", () => {
      expect(errorsFor("51 3\n")).toEqual([
        'line 1: coordinate "51" must be a whole number from 0 to 50',
      ]);
    });

    test("a grid line without exactly two coordinates is rejected", () => {
      expect(errorsFor("5\n")).toEqual(['line 1: grid must be two coordinates, like "5 3"']);
    });
  });

  describe("a robot's position line", () => {
    test.each(["-1", "+1", "1.5"])("a robot coordinate %s is rejected", (coordinate) => {
      expect(errorsFor(`5 3\n${coordinate} 1 E\nF\n`)).toEqual([
        `line 2: coordinate "${coordinate}" must be a whole number from 0 to 50`,
      ]);
    });

    test("a position line without x, y and orientation is rejected", () => {
      expect(errorsFor("5 3\n1 1\nF\n")).toEqual([
        'line 2: position must be "x y orientation", like "1 1 E"',
      ]);
    });

    test("an unknown orientation is rejected", () => {
      expect(errorsFor("5 3\n1 1 Q\nF\n")).toEqual([
        'line 2: orientation "Q" must be one of N, E, S, W',
      ]);
    });

    test("a robot starting off the grid is rejected", () => {
      expect(errorsFor("5 3\n6 1 E\nF\n")).toEqual(["line 2: robot starts off the grid at 6 1"]);
    });
  });

  describe("a robot's instruction line", () => {
    test("an unknown instruction letter is rejected with its line number", () => {
      expect(errorsFor("5 3\n1 1 E\nLXF\n")).toEqual(['line 3: unknown instruction "X"']);
    });

    test("an instruction string of 100 characters is rejected", () => {
      expect(errorsFor(`5 3\n1 1 E\n${"L".repeat(100)}\n`)).toEqual([
        "line 3: instructions are 100 characters long; the limit is 99",
      ]);
    });

    test("an instruction string of 99 characters is accepted", () => {
      expect(run(`5 3\n1 1 N\n${"L".repeat(99)}\n`)).toBe("1 1 E\n");
    });

    test.each(["5 3\n1 1 E", "5 3\n1 1 E\n"])(
      "a robot with no instruction line is rejected",
      (input) => {
        expect(errorsFor(input)).toEqual(["line 2: robot has no instruction line"]);
      },
    );
  });

  describe("the whole input", () => {
    test("empty input is rejected", () => {
      expect(errorsFor("")).toEqual(["line 1: input is empty"]);
    });

    test("every problem in the input is reported, not just the first", () => {
      expect(errorsFor("51 3\n1 1 Q\nLX\n")).toEqual([
        'line 1: coordinate "51" must be a whole number from 0 to 50',
        'line 2: orientation "Q" must be one of N, E, S, W',
        'line 3: unknown instruction "X"',
      ]);
    });
  });
});

describe("whitespace and blank lines", () => {
  test("Windows line endings (\\r\\n) give the same output as the clean sample", () => {
    expect(run(SAMPLE_INPUT.replaceAll("\n", "\r\n"))).toBe(SAMPLE_OUTPUT);
  });

  test("tabs, repeated spaces and spaces at either end of a line are accepted", () => {
    const messy = SAMPLE_INPUT.replace("5 3", " 5\t 3 ")
      .replace("1 1 E", "1  1\tE")
      .replace("RFRFRFRF", "RFRFRFRF  ");
    expect(run(messy)).toBe(SAMPLE_OUTPUT);
  });

  test("the sample with every kind of messy whitespace at once gives the clean output", () => {
    const messy = `${SAMPLE_INPUT.replace("5 3", "5\t3").replace("3 2 N", " 3  2 N ")}\n\n`;
    expect(run(messy.replaceAll("\n", "\r\n"))).toBe(SAMPLE_OUTPUT);
  });

  test("blank lines at the end of the input are ignored", () => {
    expect(run(`${SAMPLE_INPUT}\n\n  \n`)).toBe(SAMPLE_OUTPUT);
  });

  test("a blank line in the instruction position is still that robot's empty instruction line", () => {
    expect(run("5 3\n1 1 E\n\n2 2 N\nL\n")).toBe("1 1 E\n2 2 W\n");
  });

  test("a blank line where a robot's position should be gets its own error, and later lines are read as normal (D22)", () => {
    expect(errorsFor("5 3\n\n1 1 E\nL\n")).toEqual([
      "line 2: blank line where a robot's position should be",
    ]);
  });

  test("input that is only blank lines counts as empty", () => {
    expect(errorsFor("\n \n")).toEqual(["line 1: input is empty"]);
  });

  test("a grid line with no robots gives empty output", () => {
    expect(run("5 3\n")).toBe("");
  });
});

describe("the command line", () => {
  test("cli exits 0 for a grid with no robots", () => {
    expect(runCli("5 3\n").status).toBe(0);
  });

  test("cli prints only the errors to stderr, nothing to stdout, and exits 1 on bad input", () => {
    const result = runCli("5 3\n1 1 Q\nLX\n");

    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe(
      'line 2: orientation "Q" must be one of N, E, S, W\nline 3: unknown instruction "X"\n',
    );
  });

  test("cli --visual writes a map per robot to stderr and leaves stdout as the spec output", () => {
    const result = runCli(SAMPLE_INPUT, ["--visual"]);

    expect(result.status).toBe(0);
    expect(result.stdout).toBe(SAMPLE_OUTPUT);
    // What each map shows is covered in output/maps.test.ts. Here: one map per robot, on stderr.
    expect(result.stderr.match(/^Robot \d/gm)).toHaveLength(3);
  });

  test("cli rejects an unknown option with exit 1 and writes nothing to stdout (D21)", () => {
    const result = runCli(SAMPLE_INPUT, ["--bogus"]);

    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe('unknown option "--bogus"; the only option is --visual\n');
  });
});

// Each examples/<name>.txt has a hand-worked examples/<name>.expected.txt: the stdout for valid input,
// or the stderr errors for invalid input. This keeps the examples in the README honest.
describe("the examples/ folder", () => {
  const examples = readdirSync("examples").filter((file) => !file.endsWith(".expected.txt"));

  test.each(examples)("%s gives its expected output", (file) => {
    const input = readFileSync(`examples/${file}`, "utf8");
    const expected = readFileSync(`examples/${file.replace(".txt", ".expected.txt")}`, "utf8");

    const result = runCli(input);
    const output = result.status === 0 ? result.stdout : result.stderr;
    expect(output).toBe(expected);
  });
});
