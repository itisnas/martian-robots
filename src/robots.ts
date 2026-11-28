export function run(input: string): string {
  const lines = input.split("\n");
  const startPosition = lines[1]; // line 0 is the grid

  if (!startPosition) return "";
  return `${startPosition}\n`;
}
