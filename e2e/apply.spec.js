import { expect, test } from '@playwright/test';
import { mockSupabase } from './mocks.js';

async function fillValidApplication(page) {
  await page.getByLabel(/Full Name/i).fill('Priya Raman');
  await page.getByLabel(/Email Address/i).fill('priya@gct.ac.in');
  await page.getByLabel(/Phone Number/i).fill('+91 98765 43210');
  await page.getByLabel(/Startup \/ Project Name/i).fill('GridSense AI');
  await page
    .getByLabel(/Problem Statement/i)
    .fill('Small factories lose energy because machine inefficiencies go undetected.');
  await page
    .getByLabel(/Proposed Solution/i)
    .fill('Low-cost IoT sensors paired with anomaly detection alerts for operators.');
}

test.describe('Public application workflow (/#/apply)', () => {
  test('shows accessible validation errors on empty submission', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/apply');
    await page.getByRole('button', { name: /Submit Application/i }).click();
    await expect(page.getByText(/Please fix the highlighted fields/i)).toBeVisible();
    await expect(page.getByLabel(/Full Name/i)).toHaveAttribute('aria-invalid', 'true');
  });

  test('submits valid application via mocked Edge Function and shows reference code', async ({ page }) => {
    await mockSupabase(page);
    await page.goto('./#/apply');
    await fillValidApplication(page);
    await page.getByRole('button', { name: /Submit Application/i }).click();

    await expect(page.getByText('DCKAP-2027-TEST99')).toBeVisible();
    await expect(page.getByText(/email delivery is not configured yet/i)).toBeVisible();
  });

  test('handles duplicate submission (409) and service unavailable (503) without fake success', async ({ page }) => {
    await mockSupabase(page, {
      submitStatus: 409,
      submitBody: { error: 'A duplicate application for this startup was already submitted today.' },
    });
    await page.goto('./#/apply');
    await fillValidApplication(page);
    await page.getByRole('button', { name: /Submit Application/i }).click();
    await expect(page.getByText(/duplicate application/i)).toBeVisible();

    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await mockSupabase(page, { submitStatus: 503, submitBody: { error: 'Service unavailable.' } });
    await page.getByRole('button', { name: /Submit Application/i }).click();
    await expect(page.getByText(/Service unavailable/i)).toBeVisible();
    await expect(page.getByText('DCKAP-2027-TEST99')).toHaveCount(0);
  });
});
