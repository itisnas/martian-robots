import { readFileSync } from "node:fs";
import { run } from "./robots.ts";

process.stdout.write(run(readFileSync(0, "utf8")));
