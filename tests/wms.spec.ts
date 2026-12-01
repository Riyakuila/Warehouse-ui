import { test, expect, type Page } from '@playwright/test';

const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || 'demo_admin';
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || '';
const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor';
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || '';
const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician';
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || '';

async function login(page: Page, username: string, password: string) {
  await page.goto('/');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');
  await expect(page.getByText('Warehouse Floor Map (5×5)')).toBeVisible({ timeout: 10000 });
}

test.describe('Warehouse Management System E2E', () => {
  test('Technician can load and unload a pallet and view shuttle status', async ({ page }) => {
    await login(page, TECH_USER, TECH_PASS);

    // Technician should NOT see Auditor or Users tabs
    await expect(page.getByRole('button', { name: 'Auditor' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Users' })).toBeHidden();

    // Pick a free cell (B1 is free in seeded data, or find any FREE cell)
    const freeCell = page.locator('button[data-testid^="cell-"]', { hasText: 'FREE' }).first();
    const cellTestId = await freeCell.getAttribute('data-testid');
    const targetCode = cellTestId!.replace('cell-', '');

    // Open Load Modal via the top Load Pallet button
    await page.getByRole('button', { name: 'Load Pallet' }).click();

    const uniqueSuffix = Date.now().toString().slice(-6);
    const palletNum = `PLT-E2E-${uniqueSuffix}`;
    const barcode = `BC-E2E-${uniqueSuffix}`;

    await page.fill('#pallet_number', palletNum);
    await page.fill('#barcode', barcode);
    await page.fill('#item_name', 'Playwright Test Motor');
    await page.fill('#quantity', '12');
    await page.selectOption('#destination', targetCode);
    await page.getByRole('button', { name: 'Confirm Load' }).click();

    // Verify success and cell is now OCCUPIED
    await expect(page.getByText(`Pallet ${palletNum} loaded to ${targetCode}`)).toBeVisible();
    const updatedCell = page.getByTestId(`cell-${targetCode}`);
    await expect(updatedCell).toContainText('OCCUPIED');
    await expect(updatedCell).toContainText(palletNum);

    // Select the cell and Unload to leave the warehouse clean
    await updatedCell.click();
    await page.getByRole('button', { name: `Unload from ${targetCode}` }).click();
    await expect(page.getByText(`Pallet ${palletNum} unloaded from ${targetCode}`)).toBeVisible();
    await expect(updatedCell).toContainText('FREE');

    // Verify Shuttle Status page is accessible
    await page.getByRole('button', { name: 'Shuttle' }).click();
    await expect(page.getByText('Shuttle Status')).toBeVisible();
    await expect(page.getByText('SH-01')).toBeVisible();
    await expect(page.getByText('Battery Level')).toBeVisible();
  });

  test('Auditor has read-only map access and can view Auditor Dashboard', async ({ page }) => {
    await login(page, AUDITOR_USER, AUDITOR_PASS);

    // Auditor should NOT see Load Pallet button or Users tab
    await expect(page.getByRole('button', { name: 'Load Pallet' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Users' })).toBeHidden();

    // Navigate to Auditor Dashboard
    await page.getByRole('button', { name: 'Auditor' }).click();
    await expect(page.getByText('Auditor Dashboard')).toBeVisible();
    await expect(page.getByText('Occupied Locations')).toBeVisible();
    await expect(page.getByText('7-Day Occupancy vs. Free Capacity')).toBeVisible();
  });

  test('Admin can access User Administration and view all tabs', async ({ page }) => {
    await login(page, ADMIN_USER, ADMIN_PASS);

    // Admin sees all navigation tabs
    await expect(page.getByRole('button', { name: 'Auditor' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Users' })).toBeVisible();

    // Navigate to Users tab and verify demo users are listed
    await page.getByRole('button', { name: 'Users' }).click();
    await expect(page.getByText('User Administration')).toBeVisible();
    await expect(page.getByText(ADMIN_USER)).toBeVisible();
    await expect(page.getByText(AUDITOR_USER)).toBeVisible();
    await expect(page.getByText(TECH_USER)).toBeVisible();
  });
});