# Goldberg’s Toy Factory

Day 6 of [Advent of AI Slop](https://advent-of-slop.quesma.com): "Goldberg’s toy factory".

Live: https://gkapusta.github.io/advent-of-slop-06-goldbergs-toy-factory/

![Eleven stages between a marble and one teddy bear](public/preview.png)

The job is to put one teddy bear in the sack. Santa let his friend Goldberg build the factory.

A slider answers "how overcomplicated?". At 0 an elf does the job in a second. Every notch adds one stage, up to
fifteen. A marble has to pass through all of them before a boxing glove punches the bear into the sack. Santa and
Goldberg argue about it above the factory, and the numbers keep score: seconds per bear, moving parts, and how many
bears that makes by the first star on Wigilia.

The stages come from three places:

- Physical contraptions: a marble run, dominoes, a boot, a candle that burns a rope that drops an anvil, a hamster
  lift.
- Video games: a platform game the marble has to finish, a paddle game.
- The internet and office life: a cat that pushes the marble off a table, a loading bar stuck at 99%, an AI that is
  51% sure it is a marble, a rubber duck, a blockchain of toy blocks, a stand-up meeting, and an office window that
  goes on "PRZERWA" before it stamps anything.

The last one is the pelican from [day 5](https://github.com/gkapusta/advent-of-slop-05-pelican-on-a-bike), working
as a courier.

The more stages, the more often one breaks: the cat falls asleep, the hamster goes on strike, the AI decides the
marble is a muffin. Press "Fix it" and you are the on-call elf. Leave it and it fixes itself after a few seconds,
and nobody knows why.

"Let Goldberg rearrange it" shuffles the order of the stages.

## Sources

No external data, pictures, sounds or fonts. Everything is drawn in code on canvases, and the sounds are
synthesised in the browser. The pelican drawing is reused from my day 5 entry.

## How it was made

- Model: Claude Fable 5.2.
- Agent: Claude Code.
- Tokens used: not recorded.

The task of the day asked how overcomplicated the factory should be and where to take inspiration from. The agent
proposed making that a slider and using all three sources, then wrote the stages, the drawings and the code in one
session. It tested the page in headless Chrome: every stage frozen at several moments, a full run of all sixteen
stages, a forced breakdown, and a phone-size layout.

## Development

Vite and TypeScript, no runtime dependencies.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```

For testing: `?level=15` sets the slider, `?speed=8` runs faster, `?freeze=0.5` holds every stage at one moment,
`?fault=cat` breaks one stage every time (the ids are in `src/stages.ts`).

Each stage is one object in `src/stages.ts` with a `draw(c, u, t, broken)` function, where `u` is the progress of
the marble through it from 0 to 1. The engine that passes the marble down the line is in `src/main.ts`. Every push
to `main` publishes the page on GitHub Pages. Details for agents: [AGENTS.md](AGENTS.md).
