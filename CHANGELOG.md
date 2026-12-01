# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.3.7] - 2026-12-01

The game plays the same as in v1.3.6. This version asks for sound that plays on an iPhone set to silent.

### Fixed

- Safari on iOS puts Web Audio in an "ambient" audio session, which the ring/silent switch mutes, so a phone on silent
  heard no music, footsteps, rooster or buffalo, while a video on the same phone would play. Before it creates its audio
  context, the game now asks for a "playback" session through Safari's Audio Session API, where the browser has it.
  Browsers without the API are untouched. The build server's WebKit has no Audio Session API, so this is checked by a unit
  test with a stand-in session, not on an iPhone.

### Changed

- The session type is `audio.sesi` in `config/game.json` (`auto`, `ambient` or `playback`), which the config check
  validates.

## [1.3.6] - 2026-12-01

The game plays the same as in v1.3.5. This version gives the browser build's page an icon and a link preview.

### Added

- The page shows the game's logo, a stilt house carried on a pole, as its icon in the browser tab. It is written into the
  page as a small SVG, so the zip still holds no image files and the browser asks for no icon file.
- A link to the browser build now shows a preview card when it is shared: the title scene in the morning with the game's
  name, and a one-line description (Open Graph and Twitter tags). The card is a 1,200 × 630 JPEG that `pnpm shots` makes
  from the game's own drawing, under 300 KB so that chat apps show it, served from this tag in the repository rather than
  from the zip.

### Changed

- The page address and the preview image are a new `laman` block in `config/game.json`, which the config check validates,
  and the preview texts are in the language files. The build gate allows exactly these two addresses in `dist/` and checks
  that the built page carries the icon and the preview tags.
- The GIF in both READMEs is centred under the header.

## [1.3.5] - 2026-12-01

A fourth independent review, of the changes in v1.3.3 and v1.3.4, found no blocker and no high-severity issue. The fixes
below follow from it.

### Fixed

- A click on the title scene no longer brings up the on-screen pad. The title, the level select and the feast are drawn on
  the same canvas as the board, so a desktop player who clicked the game to give it focus before pressing Play got the
  pad, and the smaller board, for the whole session: 632 × 355 pixels instead of 789 × 444 in the 960 × 540 itch frame.
  Only a press on the board of a level being played brings it up now.
- The space kept clear of itch's fullscreen button now applies only in the wide layout that the 960 × 540 embed uses.
  itch's own fullscreen shows the game without that button, and on a 16:10 screen the space took 40 pixels of height off
  the board: 1,266 × 712 instead of 1,337 × 752 at 1440 × 900.
- The config check limits `sentuhan.sudut_bingkai_px` to twice the button size, and now also checks
  `sentuhan.jarak_min_px`.

## [1.3.4] - 2026-12-01

### Fixed

- On the itch page, the restart button no longer sits under itch's own fullscreen button. itch draws that button
  (30 × 30 pixels) over the bottom-right corner of the embedded game, so a click on restart there made the page go
  fullscreen instead; earlier versions had the same overlap. When the game runs in a frame, the action buttons now keep
  that corner clear (config `sentuhan.sudut_bingkai_px`, 40). Played at the top level, as on GitHub Pages, nothing moves.

## [1.3.3] - 2026-12-01

### Changed

- A larger board for desktop players. The on-screen pad no longer appears when the mouse only moves over the game or
  clicks a menu; it appears on touch, or when the mouse presses the board. Until then the side columns hold a single
  column of buttons, so in the 960 × 540 itch frame the board grows from 632 × 355 to 789 × 444 pixels (from 43 % to 68 %
  of the frame), and from 824 × 463 to 981 × 552 at 1152 × 648. Phones and tablets keep the pad from the start.
- On a computer, the level 1 hint now says the house can also be moved by dragging on the board.

### Added

- A star for par: the level select marks a level finished at par with ★, and the win card says "at par".

## [1.3.2] - 2026-12-01

A third independent review, of the v1.3.1 build as deployed, found no blocker and no confirmed high-severity issue. This
version fixes what it raised.

### Fixed

- Sound on phones: a tap now also starts audio when the finger is lifted (`pointerup`, `touchend`, `click`), which is what
  the HTML specification counts as a gesture for touch; iOS Safari could otherwise stay silent.
- Audio pauses while the page is in a background tab and resumes when it comes back, so a voter who opens the next entry
  does not keep hearing this one.
- Sound effects are 1.5 dB quieter (`audio.volum_sfx` 0.42), so a footstep on a music peak no longer clips.
- The title's sound button reads "Sound: on" or "Sound: off", like Settings, so it reads as a state, not as a command.
- The level select opens at the top again when reopened after a late level, with its title and Back button in view.
- A sound file that fails to decode no longer leaves an unhandled error in the console.

## [1.3.1] - 2026-12-01

### Added

- A kampung ambience, generated in code like the music: sparrows and the soft coo of a zebra dove (*burung merbuk*) in
  the morning, crickets at dusk. It follows the time of day of the scene, fading from one to the other over about a
  second, and sits well under the music (birds -37.9 LUFS, crickets -40.3 LUFS, music -22.9 LUFS), balanced left and right
  within 1 dB. Its 16 s loop runs against the 19.2 s music, so the two only line up every 96 s. Mute silences it with
  everything else; config `audio.suasana` sets its volume, and 0 turns it off. An independent review found no blocker;
  each cricket is now one oscillator, so the ambience is built in about 10 ms instead of up to 60 ms.

## [1.3.0] - 2026-12-01

Part 2: a second house and sixteen new levels, 26 in all. Levels 1 to 10 keep their layouts and par; an independent review
of this version found no blocker, and its findings are fixed below.

### Added

- Levels 11 to 26, the second house, with its own morning-to-dusk light and its own feast. Every new level is checked like
  the first ten: the solver writes its par, and the tests hold its par range, the rules it must need, the number of
  shortest solutions and, with buffaloes, how many positions lie within par. The dead-end warning is checked against the
  rules on every position a nudge can lead to on every buffalo level.
- The feast now follows the last level of each part, so a player who finishes the first house still sees it after
  level 10.
- The level select heads each part with its name and scrolls the current card into view. The arrow keys now move between
  the cards there.
- A hint on level 11: a buffalo can only be nudged onto open ground, never onto a footbridge.

### Changed

- Level 10 is now called "The first plot" and level 26 "The second plot". On the last level of a part the win card's
  button says "On to the feast" instead of "Next level".
- The early config download asks the server to revalidate, so a cached older config is never paired with a newer build.

## [1.2.1] - 2026-11-30

It acts on an independent review of v1.2.0.

### Fixed

- The dead-end warning missed the likeliest dead end on level 8: the search gave up after 8,000 positions, and that lost
  region holds 16,094. A dedicated search over the same rules now proves every lost position of every level, and it takes
  milliseconds instead of the hundreds the old search spent inside the key press. It is checked move for move against the
  rules engine on every reachable position of levels 7 to 10.
- The status line no longer keeps the warning after Undo, a restart or a new level.
- The level 8 hint says the house must turn first at the start, not for the whole level.

### Changed

- Level 7's card in the level select carries a small "New: the buffalo" tag.
- The mark that pops up over a woken buffalo is larger.

## [1.2.0] - 2026-11-30

It acts on an independent review of v1.1.0, which found no blocker but silent dead ends after a nudge, a difficulty spike at
level 8 and a replay glitch.

### Added

- When a nudge leaves no way to the plot, the hint under the board turns gold and says so, and the status line announces
  it; Undo takes the nudge back. The game proves it after each nudge with its own search (config `penyelesai.had_buntu`).
- A nudged buffalo wakes: its eyes open, its ears flick, it snorts a puff of breath and a small mark pops up over its
  head, then it dozes off again. The snort is generated in code.
- A sleeping buffalo lies on the track on the title screen.
- Hints for level 8 (turn first) and level 9 (plan each nudge).

### Changed

- Every level is open from the level select (config `semua_level_dibuka`); Play still goes on with the first level not
  yet finished.
- Buffalo in the lane is now level 8 and Fence maze level 9, so difficulty rises after the buffalo's first level: par 12,
  19, 28 and 25.
- The music loop is a composed eight-bar pentatonic tune with a bass line, a rebana (frame drum) pattern and a soft gong,
  instead of a random walk; same length (19.2 s) and same loudness.
- The level 7 hint speaks of legs, as levels 2 and 5 do, and says the floor cannot pass over a buffalo.
- On a narrow phone in portrait, the level name wraps to two lines instead of being cut off.

### Fixed

- Choosing the same level again from the level select after a win no longer shows the house already set down (since
  1.0.0).
- The solver counts only the positions within par; it also counted some one move past it (level 8, the lane: 1,284, not
  1,526).
- README: total par 134 (it still said 128) and the GIF's description; `AI_USAGE.md` no longer says levels 7 to 10 were
  checked by hand.

## [1.1.0] - 2026-11-30

One new mechanic, the sleeping buffalo, after an independent review of v1.0.0 named puzzle depth as the main gap.

### Added

- Sleeping water buffaloes, drawn in code. A carrier who walks into one nudges it one tile on, if that tile is open ground
  with no other buffalo; the floor cannot pass over a buffalo and a turn cannot land on one. A nudged buffalo slides with the
  house and comes back on undo; a blocked nudge marks the buffalo in red.
- The solver searches the house and the buffaloes together and proves that each buffalo level needs a nudge.

### Changed

- Levels 7 to 10 rebuilt around the buffalo: The sleeping buffalo (par 12), Fence maze (par 28, one shortest route),
  Buffalo in the lane (par 19, one shortest route) and The last plot (par 25). Total par is 134.
- The GIF shows level 7, the buffalo nudged off the new plot.

## [1.0.1] - 2026-11-30

Fixes from an independent review of v1.0.0; no new mechanics or levels.

### Added

- README in Malay (`README.ms.md`), a logo drawn as SVG, and community files: contributing guide, code of conduct,
  security policy, issue and pull request templates. Documentation only; the game is unchanged.
- `AI_USAGE.md`: how AI was used to make the game, its checks and its limits, linked from both READMEs. Documentation
  only; the game is unchanged.
- Continuous integration on GitHub Actions running the same gate as the local and Depot gates; a GitHub Pages copy of
  the release build, unpacked from the itch zip; a GitHub release with the zip for each version. Repository only; the game is unchanged.

### Changed

- The board stays large in wide frames: in the itch embed at 960 × 540 it grows from 512 × 288 to 632 × 355 pixels, and
  in any 16:9 fullscreen the controls sit at the sides.
- Audio mix: the music is louder (from -33 to -23 LUFS) and the sound effects softer, with no clipping.
- Hints follow the device: phone players get touch wording on levels 1 and 4. In English, moves are counted as shifts.
- Levels 8 to 10 are lighter, still dusk with the lamps lit, so the board stays readable.
- A new itch cover (morning light, no buttons) and screenshots taken from this version.
- The AI disclosure in both READMEs and `AI_USAGE.md` matches the jam form: Almost everything - predominantly AI-generated.

## [1.0.0] - 2026-11-20

The first frozen build, made from 7 to 20 November 2026.

### Added

- Rules engine in pure TypeScript (`src/rules/`): a 4 by 2 house with carrier ends and a raised floor, moves, 90° turns,
  unlimited undo, win on the four foundation stones.
- Breadth-first solver (`pnpm levels:par`) that writes par into each level and checks it in the tests: the mechanic each
  level teaches is required, and no dead end lies more than three steps from a shortest path.
- Ten levels, from morning to dusk, with a total par of 128.
- Art drawn in code with Canvas 2D: the kampung, the stilt house, twelve carriers, coconut palms, power poles, neighbours'
  houses, bamboo fences, chickens, streams and footbridges, a title scene at dusk with twenty villagers and lanterns.
- Animation: 120 ms moves, 180 ms turns with a 3° sway, dust at the carriers' feet, and a win where the house is set down
  and the villagers gather. Reduced motion turns these off.
- Level select, a Skip button after 90 seconds or two restarts, progress saved in the browser, the feast card after the
  last level and a tradition card with three cited sources.
- Audio: CC0 sound effects by Kenney, and a rooster crow and pentatonic music loop generated in code with Web Audio. Audio
  starts only after the first input; mute with M.
- Keyboard (arrows or WASD, Q and E, Z, R, Esc, M, F), swipe, an on-screen pad and turn buttons. Shift is never bound.
- English and Malay text, following the browser language, switchable on the title screen.
- `pnpm zip`: the itch.io zip built from a git tag in a clean export, with the same sha256 every time; `pnpm zip:semak`
  serves it from a nested subfolder and plays it in WebKit and Chromium.

[Unreleased]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.7...HEAD
[1.3.7]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.6...v1.3.7
[1.3.6]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.5...v1.3.6
[1.3.5]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.4...v1.3.5
[1.3.4]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.3...v1.3.4
[1.3.3]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/aimanmalib/angkat-rumah/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/aimanmalib/angkat-rumah/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/aimanmalib/angkat-rumah/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/aimanmalib/angkat-rumah/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/aimanmalib/angkat-rumah/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/aimanmalib/angkat-rumah/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/aimanmalib/angkat-rumah/releases/tag/v1.0.0
