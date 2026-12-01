# Contributing

Thanks for playing and for helping. Angkat Rumah is a Game Off 2026 entry, so the rules for changes are strict while the
jam is being rated: no new features after the `v1.3.6` tag. Bug fixes are welcome and are released as `v1.3.x`.

## Set up

Node 22 (see `.nvmrc`) and pnpm.

```sh
pnpm i
pnpm dev                        # the game at the address Vite prints
bash scripts/gerbang-ujian.sh   # the gate: lint, typecheck, unit tests, solver, build, size, no external URLs, i18n parity
pnpm e2e                        # Playwright: WebKit (iPhone 13) and Chromium
```

## Before you open a pull request

- Run `bash scripts/gerbang-ujian.sh` and `pnpm e2e`.
- `src/rules/` stays pure: no DOM, no `window`. The solver and the tests run it in Node.
- A level change goes in `levels/NN-slug.json`. Run `pnpm levels:par` to write par; never type it by hand. The level tests
  fail if a level can be solved without the mechanic it teaches, or has a dead end more than three steps from a shortest
  path.
- Text on screen goes in `src/i18n/en.json` and `src/i18n/ms.json`, with the same keys in both.
- Values that may change (colours, timings, thresholds, audio file names) go in `public/config/game.json`, not in code.
- Art is drawn in code in `src/render/seni/`. No image files, no image generators, no `filter: blur` or `backdrop-filter`.
- Audio files must be CC0 and listed in `CREDITS.md` with their pack, URL and original file name.
- The game makes no requests to other servers at runtime (it loads only its own files): no CDN, no web fonts from elsewhere, no analytics.
- Do not bind the Shift key (it opens Sticky Keys on Windows).
- One topic per pull request; say how you tested it.

## Reporting security issues

Please don't open a public issue. See [`SECURITY.md`](SECURITY.md).

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE) and that you follow the
[Code of Conduct](CODE_OF_CONDUCT.md).
