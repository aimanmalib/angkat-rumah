# Credits

All graphics in Angkat Rumah are drawn in code (Canvas 2D) at runtime. There are no image files, no AI-generated images and
no third-party artwork.

## Font

- **Young Serif** by The Young Serif Project Authors,
  https://github.com/noirblancrouge/YoungSerif. Licensed under the SIL Open Font License 1.1
  (https://openfontlicense.org). Bundled from the npm package `@fontsource/young-serif` 5.3.0 (latin subset, woff2 only).
  Used for the title, level names and dialog headings.

## Audio

Sound effects are human-made CC0 recordings by Kenney Vleugels (Kenney.nl), downloaded without an account, converted to
mono MP3 (`ffmpeg`, peak-normalised) and stored in `public/audio/`. Licence for every Kenney file: Creative Commons Zero
(CC0 1.0), http://creativecommons.org/publicdomain/zero/1.0/ (text of each pack's `License.txt`: "You may use these assets
in personal and commercial projects").

| File in `public/audio/` | Used for | Kenney pack and source URL | Original file |
|---|---|---|---|
| `langkah-1.mp3`, `langkah-2.mp3`, `langkah-3.mp3` | the carriers' step | Impact Sounds, https://kenney.nl/assets/impact-sounds | `footstep_grass_000/001/002.ogg` |
| `pusing-1.mp3`, `pusing-2.mp3` | rotating the house (wood creak) | RPG Audio, https://kenney.nl/assets/rpg-audio | `creak1.ogg`, `creak2.ogg` |
| `tolak.mp3` | a refused move (short knock) | Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactWood_light_000.ogg` |
| `pagar.mp3` | the floor passing over a fence | Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_medium_000.ogg` |
| `kibar.mp3` | the chicken flapping | RPG Audio, https://kenney.nl/assets/rpg-audio | `cloth1.ogg` |
| `kompang.mp3` | level won: one hit, played three times in rhythm | Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_heavy_000.ogg` |
| `butang.mp3` | menu buttons | UI Audio, https://kenney.nl/assets/ui-audio | `click1.ogg` |
| `undo.mp3` | undo | Interface Sounds, https://kenney.nl/assets/interface-sounds | `back_001.ogg` |
| `kenduri.mp3` | the feast card | Music Jingles, https://kenney.nl/assets/music-jingles | `Pizzicato jingles/jingles_PIZZI07.ogg` |

Generated in code (Web Audio, no files): the rooster's crow (no CC0 crow was found), the sleeping buffalo's snort
(v1.2.0), the kampung ambience (v1.3.1: sparrow chirps and the coo of a zebra dove, burung merbuk, by morning; crickets by
dusk; `src/audio/suasana.ts`, config `audio.suasana`), and the music loop. Since v1.2.0 the loop is a composed eight-bar pentatonic tune with a bass line, a rebana
(frame drum) pattern and a soft gong, at most 20 s long, written in `src/audio/gelung.ts` and shaped by
`public/config/game.json` `audio.muzik` (seed, tempo, scale). Audio: partly generated in code.
