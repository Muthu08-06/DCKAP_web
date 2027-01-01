import { expect, test } from '@playwright/test';
import { mockSupabase } from './mocks.js';

test.describe('Isolated Admin Console (/#/admin)', () => {
  test('renders standalone login with noindex and no public navbar/footer', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/admin');
    await expect(page.getByRole('heading', { name: 'Administrator Sign In' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(0);
    await expect(page.locator('footer.footer')).toHaveCount(0);

    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toBe('noindex, nofollow');
  });

  test('denies authenticated non-admin users', async ({ page }) => {
    await mockSupabase(page, { isAdmin: false });
    await page.goto('./#/admin');
    await page.getByLabel(/Email address/i).fill('student@gct.ac.in');
    await page.getByLabel(/Password/i).fill('not-an-admin-password');
    await page.getByRole('button', { name: /Sign In to Console/i }).click();

    await expect(page.getByRole('heading', { name: 'Access Denied' })).toBeVisible();
  });

  test('authorized mocked admin sees Overview, Applications, and Media Library', async ({ page }) => {
    await mockSupabase(page, { isAdmin: true, notifyEmailStatus: 'skipped_duplicate' });
    await page.goto('./#/admin');
    await page.getByLabel(/Email address/i).fill('admin@dckap.com');
    await page.getByLabel(/Password/i).fill('mock-password-only');
    await page.getByRole('button', { name: /Sign In to Console/i }).click();

    // Overview tab
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(page.getByText('Total Projects')).toBeVisible();

    // Applications tab
    await page.getByRole('tab', { name: 'Applications' }).click();
    await expect(page.getByText('GridSense AI')).toBeVisible();
    await page.getByText('GridSense AI').click();
    await page.getByLabel(/Application Status/i).selectOption('under_review');
    await page.getByLabel(/Send status-update email/i).check();
    await page.getByRole('button', { name: /Save Review/i }).click();
    await expect(page.getByText(/duplicate skipped/i)).toBeVisible();

    // Media Library tab
    await page.getByRole('tab', { name: 'Media Library' }).click();
    await expect(page.getByRole('heading', { name: 'Media Library' })).toBeVisible();

    // Sign out
    await page.getByRole('button', { name: 'Sign Out' }).click();
    await expect(page.getByRole('heading', { name: 'Administrator Sign In' })).toBeVisible();
  });
});
