import { readFileSync } from "node:fs";
import { isatty } from "node:tty";
import { InputError, drawMaps, run } from "./robots.ts";

// Only someone typing at the keyboard needs to be told how to end the input. Piped input never sees this.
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
const visual = process.argv.includes("--visual");

try {
  // Maps go to stderr so stdout stays exactly the spec's output (D19).
  // A blank line separates the maps from each other and from the results.
  if (visual) process.stderr.write(`${drawMaps(input).join("\n")}\n`);
  process.stdout.write(run(input));
} catch (error) {
  // Bad input gets a clean list of problems. Anything else is a bug, so let it crash loudly.
  if (!(error instanceof InputError)) throw error;

  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
