# Angkat Rumah

A turn-based browser puzzle: the whole village lifts a wooden stilt house, and you steer it across the yard to its new plot.

![Level 6: the village carries the house past a low fence, turns it and sets it down on the new plot](docs/media/angkat-rumah.gif)

**Play on itch:** link added after submission.

Built during **Game Off 2026**, GitHub's game jam with the theme "Shift". This repository was created during the jam on
7 Nov 2026; its first commit is `61ffb43`.

## The idea

In Malay and Bugis villages, neighbours once moved a whole house by lifting it on poles and carrying it together. The game
takes the theme literally: you shift a house. It is 4 by 2 tiles, carried by twelve villagers at its two ends. The raised
floor in the middle passes over low fences and streams, but the carriers need firm ground or a footbridge under their feet.
Ten levels, each with a step count and a par.

## Controls

| Action | Keyboard | Touch and mouse |
|---|---|---|
| Move the house one tile | Arrow keys or WASD | Swipe, or the on-screen pad |
| Turn 90° | Q (anticlockwise), E (clockwise) | Turn buttons in the bottom bar |
| Undo (no limit) | Z | Undo button |
| Restart the level | R | Restart button |
| Pause | Esc | Pause button |
| Mute | M | Settings |
| Fullscreen | F | Settings |

Enter and Space confirm menus. The game runs in English or Malay (Bahasa Melayu); it follows the browser language and can be
switched on the title screen. Progress is saved in the browser. A Skip button appears after 90 seconds on one level or after
two restarts, so nobody gets stuck.

## Run it

Requires Node 22 and pnpm.

```sh
pnpm i && pnpm dev
```

```sh
pnpm build                      # static build in dist/, works from any subfolder
bash scripts/gerbang-ujian.sh   # lint, typecheck, tests, build, size and i18n checks
pnpm levels:par                 # the solver writes par into levels/*.json (never by hand)
pnpm e2e                        # Playwright: WebKit (iPhone 13) and Chromium
pnpm shots                      # itch cover, screenshots and the GIF in docs/media/ (needs ffmpeg)
```

Levels live in `levels/NN-slug.json`. The rules engine in `src/rules/` is pure TypeScript with no DOM; a breadth-first solver
checks every level in `pnpm test` against its design rule (par range, the mechanic it teaches, and no dead end further than
three steps from a shortest path).

## Screenshots

| | |
|---|---|
| ![Title screen at dusk: the house on the shoulders of twenty villagers](docs/media/shot-1-title.png) | ![Level 6 halfway: the house beside a low fence](docs/media/shot-2-level-6.png) |
| ![Level 7 won: lanterns rise and leaves fall](docs/media/shot-3-level-won.png) | ![The feast after the last level](docs/media/shot-5-feast.png) |

## Built with

Vite, TypeScript and Canvas 2D. No game engine and no network requests at runtime: no CDN, no web fonts from elsewhere, no
analytics. All graphics are drawn in code. The project was scaffolded by hand in the shape of the `vanilla-ts` Vite template
(MIT).

## How it was made

- An AI coding agent (Claude, run by the author's own build pipeline) wrote the code, the level layouts, the in-code art and
  the English and Malay text.
- A person chose the idea, approved the art direction and play-tested the game on a phone.
- The sound effects are human-made CC0 recordings by Kenney; the rooster and the music loop are generated in code.
- Every level was checked by a solver; no image in the game or this repository was made by an image generator.
- The full decision log is in `docs/02-DECISIONS.md` and the commit history shows the order the work was done in.
- Jam AI disclosure: most of the game was made with AI, with human-made audio (see `CREDITS.md`).

## Deliberately out of scope

A level editor, levels generated at runtime, real-time physics, moving animals, online leaderboards, accounts, analytics,
multiplayer, story or dialogue, a mobile app, AI-generated images, any AI service at runtime, and more than ten levels. No
features are added after the `v1.0.0` tag.

## The tradition and sources

House moving by many hands is remembered across the region: *angkat rumah* in Malay and Bugis communities, and *bayanihan* in
the Philippines. The game's tradition card links these sources:

- The Borneo Post, 26 March 2015: [Relocating house Perlis style](https://www.pressreader.com/malaysia/the-borneo-post-sabah/20150326/281938836411320)
- detikProperti, 15 August 2023: [Mengenal Tradisi Angkat Rumah di Sulawesi & NTB, Budaya Unik Pindahan](https://www.detik.com/properti/berita/d-6877358/mengenal-tradisi-angkat-rumah-di-sulawesi-ntb-budaya-unik-pindahan)
- Wikipedia: [Communal work (bayanihan)](https://en.wikipedia.org/wiki/Bayanihan)

## License

Code: MIT, see `LICENSE`. Font, sound effects and their licences: `CREDITS.md`.
