# How AI was used to make Angkat Rumah

This file states plainly how AI was used to build this Game Off 2026 entry. It repeats, in one place, what the README
sections "How AI is used" and "AI disclosure" say, with a little more detail. Every claim here can be checked against the
repository: the code, `CREDITS.md`, the commit history and the decision log in `docs/02-DECISIONS.md` (in Malay).

## Tools

- **Claude Code** with Anthropic's Claude models, run by the author's own build pipeline. This is the only AI tool used.
- No image, voice or music generator was used at any point.

## What AI made

- The TypeScript code: the rules engine, the renderer, input, audio playback and the menus.
- The layouts of the ten levels.
- All the art. It is drawn in code with Canvas 2D at runtime; there are no image files in the game.
- The English and Malay text in the game and in the documentation.
- The tests: unit tests, the level solver and the end-to-end browser tests.

## What a person did

- Chose the idea: moving a house the way a village does it, *angkat rumah*, with the theme SHIFT.
- Approved the art direction from screenshots of the title screen and level 3.
- Decided the scope: what the game would and would not have (see "Limits and honest notes" in the README).

## Audio

- The sound effects are human-made CC0 recordings by Kenney. `CREDITS.md` lists every file with its pack, source URL and
  original file name.
- The rooster's crow and the music loop are generated in code with Web Audio (`src/audio/gelung.ts`); no audio file was
  made by an AI generator.
- There is no voice acting.

## How the work was checked

- **Every level is solved by a program.** A breadth-first solver finds the shortest solution for each level and writes its
  par (`pnpm levels:par`); `pnpm levels:semak` checks all ten levels against their written par.
- **Unit tests** run with Vitest; lint and typecheck run in the same local gate (`bash scripts/gerbang-ujian.sh`).
- **End-to-end tests** run with Playwright in WebKit with the iPhone 13 profile and in desktop Chromium. They play every
  level at par and check touch, pause, mute, language, layout at 320 px wide and a clean console.
- **A separate review pass**, also run by an AI agent, read changes and the running game. Fixes it asked for are logged
  in `docs/02-DECISIONS.md` (for example D-22, D-31 and D-39).

The README section "Tests and what was measured" gives the measured results.

## At runtime

The game uses no AI while it is played. It makes no network requests apart from the tradition card's links to its cited
sources, which open only when the player chooses them. There is no analytics and no account.

## Jam form

On the Game Off AI disclosure, this entry is declared as **Most**: most of the game was made with AI, in code, art and
text, with human-made audio.

## Limits

- No person reviewed the code line by line. The checks above are automated tests and an AI review.
- The automated phone checks run WebKit with the iPhone 13 profile, which is close to Safari on an iPhone but not the
  same. No play test on a real phone is claimed.
- The levels are not tuned from player data; the solver rules are the only evidence of difficulty so far.
