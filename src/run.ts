import { oneAfterAnother } from "./core/simulation.ts";
import { readInput } from "./input/read-input.ts";
import { describeResults } from "./output/results.ts";

export { InputError } from "./input/read-input.ts";

// The whole program in one call: the spec's input text in, the spec's output text out (D6).
// Each step is one folder: input/ reads the text, core/ runs the robots, output/ describes them.
export function run(input: string): string {
  const scenario = readInput(input);
  const events = oneAfterAnother(scenario);
  return describeResults(events);
}
