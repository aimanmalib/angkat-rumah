// Early config fetch (P6, D-37): a tiny classic script that starts downloading the runtime config while the game bundle
// is still on its way, instead of after it (PRD H1: title within 2 s on Fast 3G). The bundle picks the promise up in
// muatConfig() and falls back to its own fetch when this script is missing or failed. No logic lives here.
window.__configAwal = fetch('./config/game.json').catch(() => null);
