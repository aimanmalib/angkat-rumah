# Angkat Rumah

The whole village lifts a house. You steer it.

A turn-based grid puzzle for the browser, built during **Game Off 2026** (GitHub's game jam, theme SHIFT).
In Malay and Bugis villages, neighbours once moved a wooden stilt house by lifting and carrying it together.
Here you guide that house, one tile at a time, past fences, coconut trees and streams to its new foundation stones.

Work in progress. This repository was created during the jam on 7 Nov 2026; its first commit is `61ffb43`.

## Run it

Requires Node 22 and pnpm.

```sh
pnpm install
pnpm dev        # local dev server
pnpm build      # static build in dist/, works from any subfolder
bash scripts/gerbang-ujian.sh   # lint, typecheck, tests, build, size and i18n checks
pnpm levels:par                 # solver writes par into levels/*.json (never by hand)
```

Levels live in `levels/NN-slug.json`; the rules engine in `src/rules/` is pure TypeScript and the solver in `pnpm test` checks
every level against its design gate (par range, required mechanic, no dead end further than 3 steps from a shortest path).

## Built with

Vite, TypeScript and Canvas 2D. No game engine, no network requests at runtime. The project was scaffolded by hand in the shape
of the `vanilla-ts` Vite template (MIT).

## How it was made

This section is completed before submission and states plainly which parts were made by an AI coding agent and which by people.

## License

Code: MIT, see `LICENSE`. Third-party assets, if any, are listed in `CREDITS.md`.
