# Living fishtank

Day 1 of [Advent of AI Slop](https://advent-of-slop.quesma.com): an animated fishtank to which you add fish
from your drawings. Press **Draw a fish**, draw anything, press **Done**, and the drawing swims.

Play: <https://black-snow.github.io/advent-of-slop-01/>

## How to play

- **Draw a fish** (bottom left) opens the drawing pad.
- Pick a colour and a brush size, draw, then **Done** releases the drawing as a fish. **Cancel** throws it
  away, **Clear** starts over.
- Fish swim to the right: draw the head on the right.

## Sources

None. The water, light rays, sand, weeds, bubbles and the three stand-in fish are all drawn in code.

## How it was made

Built in one session on 2026-12-04 with the `omp` coding agent and Qwen 4 35B (Unsloth, 4-bit quantised,
KV cache q8). Token usage was not tracked.

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```