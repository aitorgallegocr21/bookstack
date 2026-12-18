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
  await page.getByRole('button', { name: 'Añadir libro', exact: true }).click();
  await expect(page.locator('#create-modal-title')).toBeHidden();
}

test.describe('Bidirectional Physical <-> eBook Sync & Global Undo/Redo E2E', () => {
  test('undoes and redoes book creation via Sidebar buttons and Ctrl+Z / Ctrl+Shift+Z', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/books');

    const undoBtn = page.getByTestId('sidebar-undo-btn').first();
    const redoBtn = page.getByTestId('sidebar-redo-btn').first();
    await expect(undoBtn).toBeDisabled();
    await expect(redoBtn).toBeDisabled();

    // Create a book
    await page.getByRole('button', { name: 'Crear nuevo libro' }).click();
    await page.locator('#create-book-title').fill('El Hobbit');
    await page.locator('#create-book-author').fill('J. R. R. Tolkien');
    await page.locator('#create-book-total-pages').fill('310');
    await page.getByRole('button', { name: 'Añadir libro', exact: true }).click();
    await expect(page.locator('#create-modal-title')).toBeHidden();
    await expect(page.getByText('El Hobbit')).toBeVisible();

    await expect(undoBtn).toBeEnabled();

    // Undo via Ctrl+Z
    await page.keyboard.press('Control+z');
    await expect(page.getByText('No hay libros todavía.')).toBeVisible();
    await expect(redoBtn).toBeEnabled();

    // Redo via Sidebar button
    await redoBtn.click();
    await expect(page.getByText('El Hobbit')).toBeVisible();
    await expect(undoBtn).toBeEnabled();
  });

  test('syncs manual physical reading session to eBook and shows adjust-without-logging pill in reader', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await createBookWithSampleEpub(page, 300);

    // Log a manual reading session of 150 pages (50%)
    await page
      .getByRole('button', { name: 'Registrar lectura de El Nombre del Viento Ebook' })
      .click();
    await expect(page.getByRole('heading', { name: 'Registrar lectura' })).toBeVisible();
    await page.locator('app-reading-log-editor input[name="pagesRead"]').fill('150');
    await page.locator('app-reading-log-editor button[type="submit"]').click();
    await expect(page.locator('app-reading-log-editor dialog')).toBeHidden();

    // Open book detail modal and verify physical progress is 150 / 300
    await page
      .getByRole('button', { name: 'Ver detalles: El Nombre del Viento Ebook', exact: true })
      .first()
      .click();
    await expect(page.getByTestId('detail-read-ebook-cta')).toBeVisible();
    await expect(page.getByText(/150\s*\/\s*300/).first()).toBeVisible();

    // Open eBook reader -> should land synced from physical progress with discreet pill
    await page.getByTestId('detail-read-ebook-cta').click();
    await expect(page).toHaveURL(/\/reader\//);
    await expect(page.getByTestId('reader-viewport-host')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('reader-physical-sync-pill')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('reader-physical-sync-pill')).toContainText('150');

    // Enter adjust-without-logging mode and confirm position
    await page.getByTestId('reader-adjust-position-btn').click();
    await expect(page.getByTestId('reader-confirm-position-btn')).toBeVisible();
    await page.getByTestId('reader-confirm-position-btn').click();
    await expect(page.getByTestId('reader-physical-sync-pill')).toBeHidden();

    // Return to library and confirm physical page 150 was NOT overwritten
    await page.getByTestId('reader-back-btn').click();
    await expect(page).toHaveURL(/\/books/);
    await page
      .getByRole('button', { name: 'Ver detalles: El Nombre del Viento Ebook', exact: true })
      .first()
      .click();
    await expect(page.getByText(/150\s*\/\s*300/).first()).toBeVisible();
  });
});
