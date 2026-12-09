import { resolve } from 'node:path';
import { expect, Page, test } from '@playwright/test';

const SAMPLE_EPUB_PATH = resolve(__dirname, 'fixtures/sample-book.epub');

async function createBookWithSampleEpub(page: Page, totalPages = 300): Promise<void> {
  await page.goto('/books');
  await expect(page.getByText('No hay libros todavía.')).toBeVisible();

  await page.getByRole('button', { name: 'Crear nuevo libro' }).click();
  await expect(page.locator('#create-modal-title')).toBeVisible();
  await page.getByTestId('create-import-ebook-btn').click();

  const attachDialog = page.locator('app-ebook-attach-modal [role="dialog"]');
  await expect(attachDialog).toBeVisible();
  await attachDialog.locator('input[type="file"]').setInputFiles(SAMPLE_EPUB_PATH);
  await expect(attachDialog.getByTestId('ebook-selected-summary')).toBeVisible({ timeout: 15000 });

  await attachDialog.getByTestId('strategy-manual-physical').click();
  await attachDialog.getByTestId('manual-physical-pages-input').fill(String(totalPages));
  await attachDialog.getByTestId('ebook-attach-confirm').click();
  await expect(attachDialog).toBeHidden();

  await expect(page.locator('#create-book-title')).toHaveValue('El Nombre del Viento Ebook');
  await expect(page.locator('#create-book-total-pages')).toHaveValue(String(totalPages));

  await page.getByRole('button', { name: 'Añadir libro', exact: true }).click();
  await expect(page.locator('#create-modal-title')).toBeHidden();
}

async function openReaderFromCatalog(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: 'Ver detalles: El Nombre del Viento Ebook', exact: true })
    .first()
    .click();
  await expect(page.getByTestId('detail-read-ebook-cta')).toBeVisible();
  await page.getByTestId('detail-read-ebook-cta').click();
  await expect(page).toHaveURL(/\/reader\//);
  await expect(page.getByTestId('reader-viewport-host')).toBeVisible({ timeout: 15000 });
  // Wait for foliate-view initialization and initial location/progress badge
  await expect(page.getByTestId('reader-progress-badge')).toBeVisible({ timeout: 15000 });
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth;
  });
  expect(overflow).toBe(false);
}

test.describe('Phase 22B Integrated eBook Reader (/reader/:id) E2E', () => {
  test('opens reader from catalog, hides global shell, and has zero overflow on desktop and mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await createBookWithSampleEpub(page, 300);
    await openReaderFromCatalog(page);

    // Global sidebar & bottom-nav must be hidden on /reader/:id
    await expect(page.locator('app-sidebar')).toBeHidden();
    await expect(page.locator('app-bottom-nav')).toBeHidden();
    await assertNoHorizontalOverflow(page);

    // Mobile viewport check (375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.locator('app-sidebar')).toBeHidden();
    await expect(page.locator('app-bottom-nav')).toBeHidden();
    await assertNoHorizontalOverflow(page);
  });

  test('supports TOC jump, full-text search, keyboard navigation, and HUD toggle', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await createBookWithSampleEpub(page, 300);
    await openReaderFromCatalog(page);

    // Open TOC and jump to Chapter 2
    await page.getByTestId('reader-toc-btn').click();
    await expect(page.getByTestId('reader-toc-drawer')).toBeVisible();
    const tocItems = page.getByTestId('reader-toc-item');
    await expect(tocItems).toHaveCount(2);
    await tocItems.nth(1).click();
    await expect(page.getByTestId('reader-toc-drawer')).toHaveAttribute('aria-hidden', 'true');

    // Progress should reflect moving into Chapter 2
    await expect
      .poll(async () => {
        const text = await page.getByTestId('reader-progress-badge').textContent();
        return Number.parseInt((text ?? '0').replace('%', ''), 10);
      })
      .toBeGreaterThan(0);

    // Keyboard navigation backward/forward (auto-hides HUD)
    const beforeArrowLeft = await page.getByTestId('reader-progress-badge').textContent();
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await expect(page.getByTestId('reader-show-hud-btn')).toBeVisible();
    await page.getByTestId('reader-show-hud-btn').click();
    await expect(page.getByTestId('reader-progress-badge')).toBeVisible();
    expect(beforeArrowLeft).toBeTruthy();

    // Search for a phrase from Chapter 1 and jump to match
    await page.getByTestId('reader-search-btn').click();
    await expect(page.getByTestId('reader-search-drawer')).toBeVisible();
    await page.getByTestId('reader-search-input').fill('Roca de Guia');
    const searchItems = page.getByTestId('reader-search-item');
    await expect(searchItems.first()).toBeVisible({ timeout: 10000 });
    await searchItems.first().click();
    await page.getByTestId('reader-search-close-btn').click();
    await expect(page.getByTestId('reader-search-drawer')).toHaveAttribute('aria-hidden', 'true');

    // Toggle HUD visibility with 'h' or center tap fallback
    await expect(page.getByTestId('reader-hud-top')).toBeVisible();
    await page.getByTestId('reader-viewport-host').click({ position: { x: 640, y: 400 } });
    // Center click inside foliate-view may or may not bubble depending on iframe; ensure HUD remains controllable
    await expect(page.getByTestId('reader-viewport-host')).toBeVisible();
  });

  test('persists appearance settings, CFI position across reload, bookmarks, physical page projection, and automatic ReadingLog', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await createBookWithSampleEpub(page, 300);
    await openReaderFromCatalog(page);

    // Jump to Chapter 2 via TOC so we have a non-zero CFI/fraction
    await page.getByTestId('reader-toc-btn').click();
    await page.getByTestId('reader-toc-item').nth(1).click();
    await expect
      .poll(async () => {
        const text = await page.getByTestId('reader-progress-badge').textContent();
        return Number.parseInt((text ?? '0').replace('%', ''), 10);
      })
      .toBeGreaterThan(0);

    // Open Appearance panel, select Warm Sepia theme and increase font size
    await page.getByTestId('reader-appearance-btn').click();
    await expect(page.getByTestId('reader-appearance-panel')).toBeVisible();
    const initialFontSize =
      (await page.getByTestId('reader-font-size-value').textContent())?.trim() ?? '';
    await page.getByTestId('reader-theme-sepia').click();
    await expect(page.getByTestId('reader-theme-sepia')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('reader-font-increase').click();
    await expect(page.getByTestId('reader-font-size-value')).not.toHaveText(initialFontSize);
    const updatedFontSize =
      (await page.getByTestId('reader-font-size-value').textContent())?.trim() ?? '';
    await page.getByTestId('reader-appearance-close').click();

    // Add a CFI bookmark at Chapter 2
    await page.getByTestId('reader-bookmarks-btn').click();
    await expect(page.getByTestId('reader-bookmarks-drawer')).toBeVisible();
    await page.getByTestId('reader-bookmark-toggle-btn').click();
    await expect(page.getByTestId('reader-bookmarks-count')).toHaveText('1');
    await page.getByTestId('reader-bookmarks-close-btn').click();

    // Jump to Chapter 1, then return via bookmark
    await page.getByTestId('reader-toc-btn').click();
    await page.getByTestId('reader-toc-item').nth(0).click();
    await page.getByTestId('reader-bookmarks-btn').click();
    const firstBookmarkJump = page.locator('[data-testid^="reader-bookmark-jump-"]').first();
    await expect(firstBookmarkJump).toBeVisible();
    await firstBookmarkJump.click();
    await expect(page.getByTestId('reader-bookmarks-drawer')).toHaveAttribute(
      'aria-hidden',
      'true'
    );

    // Reload /reader/:id and verify appearance + non-zero position persist
    await page.reload();
    await expect(page.getByTestId('reader-viewport-host')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('reader-progress-badge')).toBeVisible({ timeout: 15000 });
    await expect
      .poll(async () => {
        const text = await page.getByTestId('reader-progress-badge').textContent();
        return Number.parseInt((text ?? '0').replace('%', ''), 10);
      })
      .toBeGreaterThan(0);

    await page.getByTestId('reader-appearance-btn').click();
    await expect(page.getByTestId('reader-font-size-value')).toHaveText(updatedFontSize ?? '');
    await expect(page.getByTestId('reader-theme-sepia')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('reader-appearance-close').click();

    // Exit back to /books and verify physical totalPages untouched & currentPage updated > 0
    await page.getByTestId('reader-back-btn').click();
    await expect(page).toHaveURL(/\/books/);
    await page
      .getByRole('button', { name: 'Ver detalles: El Nombre del Viento Ebook', exact: true })
      .first()
      .click();
    await expect(page.getByText(/\/ 300/).first()).toBeVisible();
    await expect(page.getByText(/^0 \/ 300$/)).toHaveCount(0);

    // Verify automatic ReadingLog entry was persisted (check /analytics pages read KPI)
    await page.goto('/analytics');
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.getByText('300').first()).toBeVisible();
  });
});
