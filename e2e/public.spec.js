import { expect, test } from '@playwright/test';
import { mockSupabase } from './mocks.js';

test.describe('Public website & SEO', () => {
  test('homepage loads, has no JS errors, and hides /admin from navigation', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await mockSupabase(page);

    await page.goto('./#/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Have an Idea?');
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();

    // Admin must NEVER appear in public navbar or footer
    const adminLinks = await page.locator('a[href*="/admin"]').count();
    expect(adminLinks).toBe(0);

    // SEO metadata checks
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toBe('index, follow');
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    expect(ogTitle).toContain('DCKAP Incubation Centre');
    const ldJson = await page.locator('script[type="application/ld+json"]').textContent();
    expect(() => JSON.parse(ldJson || '')).not.toThrow();

    expect(errors).toEqual([]);
  });

  test('startups page displays only published projects and hides drafts', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/startups');
    await expect(page.getByRole('heading', { name: 'Smart Play Bank AI' })).toBeVisible();
    await expect(page.getByText('Secret Draft Project')).toHaveCount(0);
    await expect(page.getByText('Featured', { exact: true })).toBeVisible();
  });

  test('events and activities render stats and descriptions', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/events');
    await expect(page.getByText('PORIKKALAM ’26')).toBeVisible();
    await expect(page.getByText('600+')).toBeVisible();
    await expect(page.getByText('Chennai Pitching Visit')).toBeVisible();
    await expect(page.getByText('Student founders pitched early prototypes to mentors.')).toBeVisible();
  });

  test('process page and invalid route fallback work cleanly', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/process');
    await expect(page.getByRole('heading', { name: 'Incubation Process' })).toBeVisible();

    await page.goto('./#/this-route-does-not-exist');
    await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toBe('noindex, nofollow');
  });

  test('robots.txt and sitemap.xml are served and exclude /admin', async ({ request }) => {
    const robotsRes = await request.get('./robots.txt');
    expect(robotsRes.ok()).toBe(true);
    expect(await robotsRes.text()).toContain('Disallow: /#/admin');

    const sitemapRes = await request.get('./sitemap.xml');
    expect(sitemapRes.ok()).toBe(true);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('#/apply');
    expect(sitemapText).not.toContain('/admin');
  });
});
