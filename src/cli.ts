import { readFileSync } from "node:fs";
import { isatty } from "node:tty";
import { oneAfterAnother } from "./core/simulation.ts";
import { InputError, readInput } from "./input/read-input.ts";
import { drawMaps } from "./output/maps.ts";
import { describeResults } from "./output/results.ts";

// Check the options before reading anything, so a typo is reported straight away (D21).
const options = process.argv.slice(2);
const unknownOption = options.find((option) => option !== "--visual");
if (unknownOption) {
  process.stderr.write(`unknown option "${unknownOption}"; the only option is --visual\n`);
  process.exit(1);
}
const visual = options.includes("--visual");

// Only someone typing at the keyboard needs to be told how to end the input (D23). Piped input never sees this.
// isatty(0) is used, not process.stdin.isTTY: touching process.stdin makes the terminal non-blocking,
// and readFileSync(0) then fails with EAGAIN instead of waiting for the input.
const typing = isatty(0);
if (typing) {
  const endKeys = process.platform === "win32" ? "Ctrl-Z, Enter" : "Ctrl-D";
  process.stderr.write(`Type the input, then press Enter and ${endKeys} to run it.\n`);
}

const input = readFileSync(0, "utf8");

// Pressing Ctrl-D mid-line leaves the cursor at the end of the typed text, so start a fresh line.
// Then add a blank line so the typed input and the output don't run together.
if (typing) process.stderr.write(input.endsWith("\n") ? "\n" : "\n\n");

try {
  // Read once and run the robots once. Every output is built from the same events (D20).
  const scenario = readInput(input);
  const events = oneAfterAnother(scenario);

  // Maps go to stderr so stdout stays exactly the spec's output (D19).
  // A blank line separates the maps from each other and from the results.
  if (visual) process.stderr.write(`${drawMaps(events, scenario.mars).join("\n")}\n`);
  process.stdout.write(describeResults(events));
} catch (error) {
  // Bad input gets a clean list of problems. Anything else is a bug, so let it crash loudly.
  if (!(error instanceof InputError)) throw error;

  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
