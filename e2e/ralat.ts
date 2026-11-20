import type { Page } from '@playwright/test';

/**
 * Collects the page's console errors and uncaught exceptions, and takes screenshots without counting their side effect.
 * Playwright's WebKit screenshot injects its own stylesheet, which the staging CSP (D-15) refuses and logs as a console error.
 * Console errors are ignored only while a screenshot is being taken; everything the game itself logs still fails the test.
 * A spec that took a screenshot without this filter passed on `vite preview` (no CSP) and failed against staging (D-44).
 */
export function pantauRalat(page: Page): { ralat: string[]; tangkap: (laluan: string) => Promise<void> } {
  const ralat: string[] = [];
  let dalamTangkapan = false;
  page.on('console', (m) => m.type() === 'error' && !dalamTangkapan && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  const tangkap = async (laluan: string): Promise<void> => {
    dalamTangkapan = true;
    try {
      await page.screenshot({ path: laluan, caret: 'initial' });
    } finally {
      dalamTangkapan = false;
    }
  };
  return { ralat, tangkap };
}
