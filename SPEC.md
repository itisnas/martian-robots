# Martian Robots — Spec

## Problem

The surface of Mars is modelled as a rectangular grid. Robots move around it following instructions sent from Earth. Write a program that works out each robot's sequence of positions and reports its final position.

## Positions

A position is a grid coordinate (two integers: x then y) plus an orientation: `N`, `S`, `E` or `W`.

- North goes from grid point `(x, y)` to `(x, y+1)`.
- The lower-left corner is `0, 0`. The upper-right corner is given in the input.
- No coordinate is larger than 50.

## Instructions

An instruction string is made of the letters `L`, `R` and `F`:

| Letter | Command | Effect                                                                   |
| ------ | ------- | ------------------------------------------------------------------------ |
| `L`    | Left    | Turn left 90°. Stay on the current grid point.                           |
| `R`    | Right   | Turn right 90°. Stay on the current grid point.                          |
| `F`    | Forward | Move one grid point in the current direction. Keep the same orientation. |

- Instruction strings are shorter than 100 characters.
- More command types may be added later, so the design must allow for them.

## Lost robots and scent

- The grid is bounded. A robot that moves off an edge is lost forever.
- A lost robot leaves a **scent** at the last grid point it occupied before it went over the edge.
- If a later robot is told to move off the grid from a scented point, that instruction is ignored.

## Processing

Robots run one at a time. Each robot finishes all its instructions before the next one starts.

## Input

1. The first line is the upper-right coordinate of the grid.
2. After that, each robot takes two lines:
   - its starting position: x, y and orientation, separated by whitespace
   - its instruction string

## Output

For each robot, print one line with its final grid position and orientation. If the robot fell off the grid, add `LOST` after the orientation.

## Example

Input:

```
5 3
1 1 E
RFRFRFRF
3 2 N
FRRFLLFFRRFLL
0 3 W
LLFFFLFLFL
```

Output:

```
1 1 E
3 3 N LOST
2 3 S
```
