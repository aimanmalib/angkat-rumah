<p align="center"><img src="docs/readme/logo.svg" width="112" height="112" alt="Angkat Rumah logo: a stilt house carried on a pole by four villagers"></p>

<h1 align="center">Angkat Rumah</h1>

<p align="center"><a href="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml"><img src="https://github.com/aimanmalib/angkat-rumah/actions/workflows/ci.yml/badge.svg" alt="CI"></a> <img src="https://img.shields.io/badge/Game%20Off-2026-f0b53c" alt="Game Off 2026"> <img src="https://img.shields.io/badge/theme-Shift-a5652e" alt="Theme: Shift"> <a href="https://aimanmalib.github.io/angkat-rumah/"><img src="https://img.shields.io/badge/plays%20in-the%20browser-3f8f8a" alt="Plays in the browser"></a> <img src="https://img.shields.io/badge/tag-v1.3.7-5e4a44" alt="Tag v1.3.7"> <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-informational" alt="Licence: MIT"></a></p>

<p align="center"><b>The whole village lifts a wooden stilt house. You steer it, one tile at a time.</b> · <i>Sekampung mengangkat rumah panggung. Anda memandunya, petak demi petak.</i><br>
<a href="https://aimanmalib.github.io/angkat-rumah/"><b>&#9654;&#xFE0E; play in the browser, no install</b></a> · <a href="https://aimanmalib.itch.io/angkat-rumah"><b>itch.io page</b></a> · <a href="https://itch.io/jam/game-off-2026/rate/5486852">jam entry</a> · <a href="#controls">controls</a> · <a href="#run-it-from-a-clean-clone">run it</a> · <a href="#tests-and-what-was-measured">tests</a> · <a href="CREDITS.md">credits</a> · <a href="CHANGELOG.md">changelog</a> · <a href="README.ms.md">Bahasa Melayu</a> · Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a></p>

<p align="center"><img src="docs/media/angkat-rumah.gif" width="560" height="315" alt="Level 7: the carriers nudge a sleeping water buffalo off the new plot; it wakes with a snort, and the house is set down"></p>

In Malay and Bugis villages, neighbours once moved a whole house by lifting it on poles and carrying it together. Nobody
owned a crane; a house moved because enough people turned up on the same morning. That picture is the whole game: a
turn-based puzzle where twelve villagers carry a 4 by 2 tile stilt house across the yard to its new plot, nudging a
sleeping water buffalo out of the way when one lies in their path.

The jam theme is Shift, and the game takes it literally: you shift a house. The raised floor in the middle passes over low
fences and streams, but the carriers at the two ends need firm ground or a footbridge under their feet. Turning the house
swings those ends to new tiles, so every turn is a small question of where the carriers will stand. There are 26 levels in
two parts, one house each: each part runs from morning to dusk and ends with a feast, and every level has a shift count
and a par.

Built for **Game Off 2026**, GitHub's annual game jam (November 2026), theme "Shift". This repository was created during the
jam on 7 November 2026; its first commit is `61ffb43` and the history shows the order the work was done in.

[Bahasa Melayu: README.ms.md](README.ms.md)

| | |
|---|---|
| ![Title screen at dusk: twenty villagers carry the house towards a buffalo asleep on the track](docs/media/shot-1-title.png) | ![Level 6 halfway: the house beside a low fence](docs/media/shot-2-level-6.png) |
| ![Level 7 won: lanterns rise and leaves fall](docs/media/shot-3-level-won.png) | ![The feast after level 10, at the end of the first house](docs/media/shot-5-feast.png) |
| ![The level select: part 1 finished, part 2 (the second house) open at level 11](docs/media/shot-6-level-select.png) | ![Level 19, between two rivers: the house crosses on the planks and a nudged buffalo wakes](docs/media/shot-7-level-19.png) |

## Play it: judging quick start

Play it now in the browser at **[aimanmalib.github.io/angkat-rumah](https://aimanmalib.github.io/angkat-rumah/)**: the v1.3.7 build, unpacked from the zip attached to the
v1.3.7 release. v1.3.7 asks Safari for sound that plays on an iPhone set to silent, and v1.3.6 added the page icon and the link preview; the game plays the same as in v1.3.5. Press Play and pick a level (all 26 are open; the sleeping buffalo arrives at level 7 and the second house at level 11): arrow keys or WASD
move the house and Q and E turn it; with a mouse, drag on the board; on a phone, swipe and tap the turn buttons. On itch.io the game page is [aimanmalib.itch.io/angkat-rumah](https://aimanmalib.itch.io/angkat-rumah), which runs the same v1.3.7 build, and the [Game Off 2026 entry](https://itch.io/jam/game-off-2026/rate/5486852) is where jam participants rate it. You can also build it yourself in two
commands (below). The release build is a 102,468 byte zip with 19 files
that makes no requests to other servers (it loads only its own files) and runs from any subfolder of a web server; it is attached to the
[v1.3.7 release](https://github.com/aimanmalib/angkat-rumah/releases/tag/v1.3.7).

## Controls

| Action | Keyboard | Touch and mouse |
|---|---|---|
| Move the house one tile | Arrow keys or WASD | Swipe or drag on the board, or the on-screen pad |
| Turn 90° | Q (anticlockwise), E (clockwise) | On-screen turn buttons |
| Undo (no limit) | Z | Undo button |
| Restart the level | R | Restart button |
| Pause | Esc | Pause button |
| Mute | M | Settings |
| Fullscreen | F | Settings |

On a computer the pad stays hidden until the mouse presses the board, which leaves the board more room; phones and tablets
show it from the start. Enter and Space confirm menus. Shift is never bound, so holding it cannot open the Windows Sticky Keys prompt. While a turn
button is hovered or focused, the board shows a faint outline of where the house would stand after that turn, drawn in red
when the turn is not allowed, and a refused move marks the tiles that broke the rule. The game runs in English or Malay (Bahasa Melayu); it follows the browser language and can be switched on the title
screen. Progress is saved in the browser. A Skip button appears after 90 seconds on one level or after two restarts, so
nobody gets stuck. Every level can be picked from the level select from the start; Play goes on with the first one not
yet finished.

## The rules in one minute

- The house covers 4 by 2 tiles. The two middle columns are the raised floor; the two end columns are where the carriers
  walk.
- Floor tiles may sit over low things: a bamboo fence, a bush, a chicken or a stream. A chicken crows and flaps when the
  floor passes over it.
- Carrier tiles must be firm ground or a plank footbridge. Tall things (coconut palms, power poles, neighbours' houses)
  block the whole house.
- A turn rotates the house 90° about its centre. A move and a turn each count as one shift.
- From level 7 a sleeping water buffalo lies on some tiles. A carrier who walks into it nudges it one tile on, if that tile
  is open ground with no other buffalo; the floor cannot pass over a buffalo, and a turn cannot land on one. Undo puts a
  nudged buffalo back.
- A nudge cannot be walked back. If one leaves no way to the plot, the hint under the board turns gold and says so at
  once; Z (Undo) takes the nudge back.
- Win by setting the four corner posts on the four golden foundation stones.

## The levels

Par is the shortest solution, found by the solver and written into each level file by `pnpm levels:par`, never by hand.
There are two parts, one house each. Each part runs from morning to dusk and ends with a feast.

### Part 1: the first house

| # | Level | Malay name | Par | What it teaches |
|---|---|---|---|---|
| 1 | Straight ahead | Lurus ke depan | 4 | moving the house |
| 2 | Over the fence | Melintasi pagar | 5 | the floor passes over a low fence |
| 3 | Round the coconut grove | Lencong kebun kelapa | 9 | tall things block, find the way round |
| 4 | Tight corner | Selekoh sempit | 11 | a turn is required |
| 5 | The footbridge | Titi sungai | 9 | carriers cross water only on a footbridge |
| 6 | Fence and turn | Pagar dan pusing | 12 | fences and turns together |
| 7 | The sleeping buffalo | Kerbau tidur | 12 | a buffalo lies on the new plot: nudge it off |
| 8 | Buffalo in the lane | Kerbau di lorong | 19 | a buffalo asleep in the only gap; the house must turn first |
| 9 | Fence maze | Labirin pagar | 28 | fences and two buffaloes, one shortest route |
| 10 | The first plot | Tapak pertama | 25 | everything at once, then the feast |

### Part 2: the second house

| # | Level | Malay name | Par | What it asks |
|---|---|---|---|---|
| 11 | Across the footbridge | Seberang titi | 18 | two buffaloes by a broad footbridge over a wide stream |
| 12 | The chicken yard | Laman ayam | 20 | no buffalo: turn again and again to keep the carriers off the chickens |
| 13 | Buffaloes on the plot | Kerbau di tapak | 19 | two buffaloes asleep beside the plot |
| 14 | Rows of fences | Barisan pagar | 20 | the floor over the fences, the carriers between them, two buffaloes |
| 15 | Two crossings | Dua lintasan | 15 | no buffalo: a wide stream crossed on two planks three tiles apart |
| 16 | Turn and turn again | Pusing lagi | 20 | five turns in a tight yard with one buffalo |
| 17 | Buffaloes at the bridge | Kerbau di titi | 22 | three buffaloes around a footbridge |
| 18 | The fence pens | Kandang pagar | 22 | fence pens and two buffaloes |
| 19 | Between two rivers | Antara dua sungai | 28 | two streams with planks, two buffaloes |
| 20 | Paddy channels | Parit sawah | 18 | no buffalo: channels crossed on single planks |
| 21 | The orchard | Dusun | 28 | two buffaloes among bushes and palms |
| 22 | River and fence | Sungai dan pagar | 25 | a river, fences and three buffaloes |
| 23 | Chickens and buffaloes | Ayam dan kerbau | 30 | chickens stop the carriers, buffaloes stop the floor |
| 24 | Three buffaloes | Tiga ekor kerbau | 24 | three buffaloes in one paddock |
| 25 | The thicket | Semak samun | 38 | three buffaloes in the bushes, the longest level |
| 26 | The second plot | Tapak kedua | 31 | every rule and sixteen nudges, then the second feast |

Total par is 134 for part 1 and 512 for the whole game.

## Run it from a clean clone

Requires Node 22 and pnpm.

```sh
pnpm i && pnpm dev
```

Open the address Vite prints. Other commands:

```sh
pnpm build                      # static build in dist/, works from any subfolder
bash scripts/gerbang-ujian.sh   # lint, typecheck, unit tests, solver, build, size, no external URLs, i18n parity
pnpm levels:par                 # the solver writes par into levels/*.json
pnpm e2e                        # Playwright: WebKit (iPhone 13) and Chromium
pnpm zip v1.3.7                 # the itch zip, built from the tag in a clean export (same sha256 every time)
pnpm zip:semak                  # unpacks the zip, serves it from a nested subfolder and plays it in both browsers
pnpm shots                      # itch cover, screenshots and the GIF in docs/media/ (needs ffmpeg)
```

## How it meets the jam's rating categories

Game Off entries are rated by other participants. This is where each category can be judged.

| Category | Where to look |
|---|---|
| Gameplay | 26 levels in two parts, each checked by a breadth-first solver: par, number of shortest solutions and the rules it must need. Levels 1 to 6 have no dead end further than three steps from a shortest path. From level 7 a sleeping buffalo the carriers can nudge joins in, so the house and the buffaloes are searched together. The second house (levels 11 to 26) mixes every rule: thirteen levels with one to three buffaloes, up to 7,633 positions within par moves, one or two shortest solutions each, and three without buffaloes that keep the three-step rule. A nudge cannot be walked back: when one blocks the plot, the game says so at once and Undo takes it back, and a Skip button is there for anyone stuck. |
| Graphics | Every pixel is drawn in code with Canvas 2D (`src/render/seni/`): a top-down kampung from morning to dusk in each part (levels 1 to 10, then 11 to 26), twenty villagers on the title screen, lanterns, a Malay roof with crossed gable ends, and a sleeping water buffalo that wakes with a start when nudged. No image files, no image generator. |
| Audio | Human-made CC0 sound effects by Kenney for footsteps, wood creaks and a three-beat drum on a win. The rooster, the buffalo's snort, a kampung ambience that follows the time of day (sparrows and the soft coo of a zebra dove, *burung merbuk*, in the morning; crickets at dusk) and the music, a composed eight-bar pentatonic tune with a rebana (frame drum) pattern and a soft gong, are generated in code with Web Audio (`src/audio/`). Full list in `CREDITS.md`. |
| Innovation | The house is the cursor. Its two kinds of tile (floor that passes over, ends that need ground) turn a plain grid into a puzzle about where twelve people put their feet. A sleeping buffalo that only the carriers can nudge adds pushing: the floor that passes over fences cannot pass over it. |
| Theme interpretation | "Shift" read as a verb a whole village once did together: to shift house. The title screen says it: *shift (verb): to move house.* |
| Overall | A finished game in two languages with 26 levels in two parts, playable on a phone or a desktop browser, with a tradition card that cites its sources. |

## Tests and what was measured

Measured on 1 December 2026 (UTC) on the code of the `v1.3.7` tag, except where a row names another version. v1.3.6 changed
only the page head (icon and link preview) and the config check, and v1.3.7 only the audio session request (D-64); since the tag, only documentation has changed.

| Check | Command | Result |
|---|---|---|
| Lint and typecheck | `bash scripts/gerbang-ujian.sh` | clean |
| Unit tests (rules engine, solver gates, render rules, audio, config, i18n) | same | 441 tests in 29 files passed |
| Every level solvable at its written par | `pnpm levels:semak` | 26 of 26; total par 512 (134 in part 1); 5 to 7,633 positions reachable within par moves per level, house and buffaloes searched together |
| Build size | same | `dist/` 192,506 bytes, limit 1,572,864 (1.5 MB) |
| No external URL in the build | same | none, apart from the tradition card's cited sources, the repository link, and the page address and preview image in the page head |
| English and Malay strings | same | 117 keys in each file, same keys |
| End-to-end in real browser engines | `pnpm e2e --workers=2` | 46 tests passed against the deployed v1.3.7 build on 2 December, with the server's load average at 14 (2 skipped), in WebKit with the iPhone 13 profile and desktop Chromium: all 26 levels at par with both feasts, the ambience following the scene, the open level select with arrow keys, the wide-frame layout with and without the pad and no control on the board, a 16:10 frame, a mouse drag on the board, a click on the title scene that leaves the pad hidden, the restart button clear of the corner where itch draws its fullscreen button, and the touch hints (the mouse-drag and title-click tests skip themselves in the touch profile). The 4 performance tests passed in that run: the title in under 2 s on Fast 3G and the frame-rate and frame-cost checks on the title and the win, in both engines. In that run Chromium drew the title at 60 fps and the win at 55, with 1.0 and 1.3 ms median script time per frame, and the title appeared in 1,833 ms (WebKit) and 1,820 ms (Chromium) on Fast 3G. They skip themselves when the host's load average is over 24 |
| Title screen on a throttled connection | part of `pnpm e2e` | 1,843 ms in WebKit and 1,815 ms in Chromium on Fast 3G against a 2 s limit, measured on v1.3.3 (earlier, on v1.3.1: 1,801 to 1,819 ms in WebKit over four runs); v1.3.4 to v1.3.6 add 4,998 bytes (dist 187,508 → 192,506), most of them the page icon and link-preview tags of v1.3.6 |
| Other browser engines | `playwright test` with Playwright's `Desktop Firefox` and `Desktop Safari` profiles added | The 21 tests of the desktop Chromium run, against the deployed v1.3.5 build with a mouse: all 21 passed in desktop WebKit, the engine of Safari, and all 21 in Firefox 157. This server has no sound device, and Firefox there keeps every AudioContext suspended, even on an empty page, so the two tests that need running audio passed in Firefox inside a container with a silent PulseAudio output |
| Itch zip is reproducible | `pnpm zip v1.3.7` | 102,468 bytes, 19 files, sha256 `2b3db1f221396f0b0b982407feda55ba9eb35c640d732e80a9887def9a332b5f`, the same hash on two builds (v1.3.6: 102,357 bytes, sha256 `82535b9b…`; v1.3.5: 101,172 bytes, sha256 `b0927540…`) |

The end-to-end suite plays every level at par and checks each win card's shift count, then the feast, the tradition card
and the level select. It also wins level 1 with the on-screen pad, drives touch, pause, mute, language and fullscreen,
checks that Skip appears after two restarts and that progress survives a reload, that nothing scrolls sideways at 320 px
wide or in landscape on a phone, that reduced motion shows the win card at once, that audio starts only after the first
input, and that the console stays free of errors. It also plays the game inside a 960 × 540 frame, as itch embeds it, and
checks that the restart button stays clear of the corner where itch draws its own fullscreen button.

### Tested with

Node 22.23.1, pnpm 12.9.1, Vite 8.3.6, TypeScript 6.0.3, Vitest 5.1.0, Playwright 1.64.1 with its own WebKit, Chromium and Firefox builds.

## Limits and honest notes

- **Not tested on a real phone by the automated suite.** It runs WebKit with the iPhone 13 screen and touch profile, which is
  close to Safari on an iPhone but not the same thing.
- **Sound on an iPhone set to silent is not tested here.** v1.3.7 asks Safari for a "playback" audio session through
  Safari's Audio Session API, which the build server's WebKit does not have. A unit test checks that the request comes
  before the audio starts; only a real iPhone shows that the sound plays.
- **Frame rate numbers from the build server are not meaningful.** The suite measures frame times, but the shared server it
  runs on was under heavy load on 20 November (load average 14 to 26 on 16 cores), and headless WebKit there drew the title
  screen at about 13 frames per second while Chromium held 60. A fair frame rate figure needs a quiet machine or a real
  phone.
- **One timing flake under load.** With eight parallel workers on the same loaded server, one WebKit layout test hit its 30 s
  timeout; with two workers the full suite passed.
- **Levels are not tuned from player data.** No outside players had tried the game when it was frozen; the levels pass every
  solver rule, and that is the only evidence of difficulty so far.
- **No voice acting.** The planned "one, two, three, lift" call was not recorded, so the game has none.
- **Deliberately out of scope:** a level editor, levels generated at runtime, real-time physics, animals that move by themselves, online
  leaderboards, accounts, analytics, multiplayer, story or dialogue, a mobile app, AI-generated images, any AI service at
  runtime. `v1.0.1` holds fixes only. `v1.1.0` adds one mechanic, the sleeping buffalo, after an
  independent review of v1.0.0 named puzzle depth as the main gap; levels 7 to 10 were rebuilt for it (decision D-53).
  `v1.2.0` acts on a second independent review: the buffalo wakes and snorts when nudged, the game warns when a nudge has
  blocked the plot, every level is open from the level select, the lane comes before the fence maze, the music is a
  composed tune, and a replay glitch is fixed (decision D-54). `v1.2.1` fixes the dead-end warning after a third review:
  it now proves every lost position, in a few milliseconds (decision D-55). `v1.3.0` adds a second part, another house
  with levels 11 to 26 and its own feast, on the author's go-ahead; levels 1 to 10 keep their layouts and par (decision D-56), and an
  independent review of it found no blocker (D-57). `v1.3.1` adds a kampung ambience generated in code, birds by morning and
  crickets by dusk, reviewed the same way (D-58). `v1.3.2` holds the small fixes from a third review of the deployed build:
  sound starts on touch release, and audio pauses in a background tab (D-59). `v1.3.3` gives desktop players a larger board,
  with the on-screen pad shown once the board is pressed or touched, and a star for levels finished at par (D-60). `v1.3.4`
  keeps the restart button clear of the fullscreen button that itch draws over the embedded game (D-61). `v1.3.5` holds the
  fixes from a fourth independent review: a click on the title scene no longer brings the pad and the smaller board, and the
  space kept for itch's button applies only in the embed's wide layout (D-62). `v1.3.6` gives the browser build's page the
  game's logo as its icon and a link preview for sharing; the game plays the same (D-63). `v1.3.7` asks Safari for a
  "playback" audio session before the sound starts, so an iPhone set to silent still plays it, like a video (D-64).

## How the code is laid out

| Path | What is in it |
|---|---|
| `src/rules/` | The rules engine: house footprint, move, turn, legality, win, undo. Pure TypeScript, no DOM. |
| `tools/selesai.ts` | The breadth-first solver behind `pnpm levels:par` and the level tests. |
| `levels/NN-slug.json` | One file per level: the grid, the start, the stones, the par. |
| `src/render/seni/` | All the art, drawn in code: ground, house, villagers, objects, lanterns, the feast. |
| `src/audio/` | Web Audio engine, the generated rooster, buffalo snort, kampung ambience and music loop. |
| `public/config/game.json` | Every value that may change: palette, art and animation timings, Skip thresholds, swipe distances, audio files and music seed, size limit, tradition sources. Read at runtime and checked on load. |
| `src/i18n/en.json`, `ms.json` | Every word on screen, in English and Malay. |
| `e2e/` | Playwright tests for WebKit (iPhone 13) and Chromium. |

## How AI is used

- An AI coding agent (Claude, run by the author's own build pipeline) wrote the code, the level layouts, the in-code art and
  the English and Malay text.
- A person chose the idea and approved the art direction from screenshots of the title screen and level 3.
- The sound effects are human-made CC0 recordings by Kenney; the rooster, the buffalo's snort, the ambience and the music
  loop are generated in code.
- Every level was checked by a solver; no image in the game or this repository was made by an image generator.
- The full account, with tools, checks and limits, is in [`AI_USAGE.md`](AI_USAGE.md).
- The commit history shows the order the work was done in; technical decisions are logged in `docs/02-DECISIONS.md` (in
  Malay).

### AI disclosure

Jam AI disclosure: **Almost everything - predominantly AI-generated**. AI wrote the code, the art (drawn in code), the
levels, the text and the code that generates the music loop, the ambience, the rooster and the buffalo's snort. The sound effects are human-made CC0
recordings by Kenney (see `CREDITS.md`). The game uses no AI at runtime and sends nothing over the network.

## The tradition and sources

House moving by many hands is remembered across the region: *angkat rumah* in Malay and Bugis communities, and *bayanihan* in
the Philippines. The game's tradition card links these sources:

- The Borneo Post, 26 March 2015: [Relocating house Perlis style](https://www.pressreader.com/malaysia/the-borneo-post-sabah/20150326/281938836411320)
- detikProperti, 15 August 2023: [Mengenal Tradisi Angkat Rumah di Sulawesi & NTB, Budaya Unik Pindahan](https://www.detik.com/properti/berita/d-6877358/mengenal-tradisi-angkat-rumah-di-sulawesi-ntb-budaya-unik-pindahan)
- Wikipedia: [Communal work (bayanihan)](https://en.wikipedia.org/wiki/Bayanihan)

## Documentation

| File | What it covers |
|---|---|
| [`CREDITS.md`](CREDITS.md) | Font, every sound file with its pack, URL and original name, and what is generated in code |
| [`CHANGELOG.md`](CHANGELOG.md) | What went into each version, `v1.0.0` to `v1.3.7` |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Setting up, the test gate, the rules for levels, text and art |
| [`SECURITY.md`](SECURITY.md) | How to report a security problem privately |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Contributor Covenant 2.0 |

## Built with

Vite, TypeScript and Canvas 2D. No game engine, and no requests to other servers at runtime (it loads only its own files): no CDN, no web fonts from elsewhere, no
analytics. The one bundled font is Young Serif (SIL Open Font License 1.1). The project was scaffolded by hand in the shape of
the `vanilla-ts` Vite template (MIT).

## License

Code: MIT, see [`LICENSE`](LICENSE). Font, sound effects and their licences: [`CREDITS.md`](CREDITS.md).

## Work with Sasa Teguh

I built this project. I run [Sasa Teguh](https://sasateguh.com), a studio in Malaysia that builds websites found on Google and in AI answers, and sets up systems like this one for businesses.

[Book a call](https://sasateguh.com/book) · hello@sasateguh.com · [More from Sasa Teguh](https://github.com/sasateguh)
