# Engineering rules

These are the working rules for every agent on this repo, whichever tool it runs in.

## Sources of truth

- [SPEC.md](../SPEC.md) describes the problem.
- [DECISIONS.md](../DECISIONS.md) records every settled decision (D-numbers) and every parked question (F-numbers).
- [PLAN.md](../PLAN.md) lists the vertical slices (S-numbers) in order. Each slice has a "Done when" condition.

When the spec is ambiguous or a decision is missing, stop and ask the user. Record their answer in DECISIONS.md before you build anything that depends on it.

## Code for humans

Write code a person can read once, top to bottom, and follow without jumping around.

- **Make every function explain itself.** The name says what the function does or returns, for example `readGrid`, `followInstructions` or `mars.hasScentAt(point)`. A reader should be able to understand a function from its name and body alone, without opening anything it calls.
- **Name things after the domain.** Use the spec's words: `grid`, `robot`, `position`, `orientation`, `scent`, `instruction`, `lost`. Each name should say what the value is.
- **Name every type.** Each object shape gets a `type` alias with a domain name, for example `type Step = { x: number; y: number }`. Signatures and declarations then refer to it by name, as in `stepFor: Record<Orientation, Step>`. Declare each type just above the function or constant that uses it, with one blank line between the types and the code. Only core domain types used throughout the file (`Robot`, `Orientation`, `Grid`) go at the top.
- **Use a props object for three or more parameters.** A function with more than two parameters takes a single object instead, with a named type, for example `drive({ robot, instructions, grid }: DriveProps)`. Callers then name each argument at the call site.
- **Group lines into steps.** Split each function into small groups of lines that each do one step of its logic: parse, then act, then report. Put one blank line between groups. Each group reads as one thought.
- **Put things in reading order.** Callers come before the functions they call. Inputs are handled before they're used. The main flow comes first and the edge cases after it.
- **Prefer plain code to clever code.** Use a named variable for anything a reader would otherwise have to work out in their head. Where the reason for a line isn't obvious, add a one-line comment saying why.

Keeping the code minimal and keeping it readable work together. Write the least code, and make sure a human can read it easily.

## The slice loop

Work on one slice at a time, in the order PLAN.md gives.

1. **Branch.** Create `slice/s<N>-<short-name>` from `main`, for example `slice/s2-turning`.
2. **Red.** Write one test for the next behaviour in the slice's "Done when". Run it and watch it fail, and check that it fails for the reason you expect. A test that passes as soon as it's written was never red, so rewrite it until it fails first.
3. **Green.** Write the least code that makes that one red test pass. The red test is the only goal. Leave other behaviour to later tests, even if you can see it coming.
4. **Check.** Run the test, typecheck, lint and format-check scripts from `package.json`. All of them pass before you write the next red test.
5. **Repeat** steps 2–4 until every item in the slice's "Done when" is covered by a passing test.
6. **Review.** Run `/ponytail-review` on the slice's changes. For each finding, either fix it or explain to the user in one line why the code stays as it is. Then reread the changed code against "Code for humans", and fix any step that's hard to follow. Then run step 4 again.
7. **Ask to commit.** Show the user the diff summary and the commit message you propose, and wait for an explicit yes. Pushing needs its own explicit yes, asked separately. Approval for one slice doesn't carry over to the next.

A slice is done when its "Done when" holds, every check passes, the review findings are handled, and the user has approved the commit.
