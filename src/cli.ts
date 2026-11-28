import { readFileSync } from "node:fs";
import { InputError, run } from "./robots.ts";

try {
  process.stdout.write(run(readFileSync(0, "utf8")));
} catch (error) {
  // Bad input gets a clean list of problems. Anything else is a bug, so let it crash loudly.
  if (!(error instanceof InputError)) throw error;

  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
