import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockSupabase } from './mocks.js';

const VIEWPORTS = [
  { name: 'small-mobile', width: 360, height: 740 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'large-mobile', width: 430, height: 932 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'large-desktop', width: 1920, height: 1080 },
];

for (const vp of VIEWPORTS) {
  test(`no horizontal overflow at ${vp.name} (${vp.width}px)`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await mockSupabase(page);

    for (const hash of ['#/', '#/startups', '#/process', '#/events', '#/apply', '#/admin']) {
      await page.goto(`./${hash}`);
      await page.waitForLoadState('domcontentloaded');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow on ${hash} at ${vp.width}px`).toBe(false);
    }
  });
}

test('axe-core finds zero critical/serious accessibility violations on core routes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockSupabase(page);

  for (const hash of ['#/', '#/startups', '#/events', '#/apply', '#/admin']) {
    await page.goto(`./${hash}`);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const blockers = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(
      blockers,
      `A11y violations on ${hash}: ${blockers.map((b) => `${b.id} (${b.impact})`).join(', ')}`,
    ).toEqual([]);
  }
});
