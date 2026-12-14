import { expect, Page, test } from '@playwright/test';

async function delay(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockProgressiveCatalogApis(page: Page): Promise<void> {
  await page.route('https://itunes.apple.com/search**', async (route) => {
    await delay(40);
    const url = decodeURIComponent(route.request().url());
    const isSecond = url.toLowerCase().includes('second');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        results: isSecond
          ? [
              {
                trackId: 2001,
                trackName: 'Second Query Result',
                artistName: 'Author Two',
                releaseDate: '2022-01-01T00:00:00Z',
              },
            ]
          : [],
      }),
    });
  });

  await page.route('https://www.googleapis.com/books/v1/volumes**', async (route) => {
    await delay(50);
    const url = decodeURIComponent(route.request().url());
    const isSecond = url.toLowerCase().includes('second');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        items: isSecond
          ? [
              {
                id: 'gb-second-1',
                volumeInfo: {
                  title: 'Second Query Result',
                  authors: ['Author Two'],
                  publisher: 'Second Press',
                  publishedDate: '2022-01-01',
                  pageCount: 250,
                },
              },
            ]
          : [
              {
                id: 'gb-fast-dune',
                volumeInfo: {
                  title: 'Dune Fast Google',
                  authors: ['Frank Herbert'],
                  publisher: 'Ace Books',
                  publishedDate: '1965-08-01',
                  pageCount: 412,
                  industryIdentifiers: [{ type: 'ISBN_13', identifier: '9780441172719' }],
                },
              },
            ],
      }),
    });
  });

  await page.route('https://openlibrary.org/search.json**', async (route) => {
    await delay(1800);
    const url = decodeURIComponent(route.request().url());
    const isSecond = url.toLowerCase().includes('second');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        docs: isSecond
          ? []
          : [
              {
                key: '/works/OL111W',
                title: 'Dune Slow OpenLibrary',
                author_name: ['Frank Herbert'],
                first_publish_year: 1965,
              },
            ],
      }),
    });
  });

  await page.route('https://query.wikidata.org/sparql**', async (route) => {
    await delay(1800);
    const url = decodeURIComponent(route.request().url());
    const isSecond = url.toLowerCase().includes('second');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        results: {
          bindings: isSecond
            ? []
            : [
                {
                  book: { value: 'http://www.wikidata.org/entity/Q12345' },
                  bookLabel: { value: 'Dune Chronicles Wikidata' },
                  authorLabel: { value: 'Frank Herbert' },
                  pubDate: { value: '1969-01-01T00:00:00Z' },
                },
              ],
        },
      }),
    });
  });

  await page.route('https://archive.org/advancedsearch.php**', async (route) => {
    await delay(1800);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ response: { docs: [] } }),
    });
  });

  await page.route('https://api.crossref.org/works**', async (route) => {
    await delay(1800);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ message: { items: [] } }),
    });
  });
}

test.describe('Phase 23H — Progressive Metadata Search Latency', () => {
  test('renders fast provider results immediately with non-blocking indicator and completes with slow providers', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await mockProgressiveCatalogApis(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/books');

    await page.getByRole('button', { name: 'Crear nuevo libro' }).click();
    await expect(page.locator('#create-modal-title')).toBeVisible();

    const lookupPanel = page.locator('app-book-metadata-lookup');
    await lookupPanel.getByRole('button', { name: 'Buscar libro', exact: true }).click();
    await page.locator('#metadata-search-input').fill('Dune');

    const startTime = Date.now();
    await lookupPanel.locator('form button[type="submit"]').click();

    await expect(
      lookupPanel.getByRole('heading', { name: 'Dune Fast Google', exact: true })
    ).toBeVisible({ timeout: 1500 });
    const fastElapsedMs = Date.now() - startTime;
    expect(fastElapsedMs).toBeLessThan(1500);

    const indicator = lookupPanel.locator('[data-testid="lookup-enriching-indicator"]');
    await expect(indicator).toBeVisible();
    await expect(
      lookupPanel.getByRole('heading', { name: 'Dune Slow OpenLibrary', exact: true })
    ).toBeHidden();

    await expect(
      lookupPanel.getByRole('heading', { name: 'Dune Slow OpenLibrary', exact: true })
    ).toBeVisible({ timeout: 3000 });
    await expect(indicator).toBeHidden();
    expect(consoleErrors).toEqual([]);
  });

  test('aborts in-flight search cleanly when user submits a rapid follow-up query', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await mockProgressiveCatalogApis(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/books');

    await page.getByRole('button', { name: 'Crear nuevo libro' }).click();
    const lookupPanel = page.locator('app-book-metadata-lookup');
    await lookupPanel.getByRole('button', { name: 'Buscar libro', exact: true }).click();

    const searchInput = page.locator('#metadata-search-input');
    const submitBtn = lookupPanel.locator('form button[type="submit"]');

    await searchInput.fill('Dune');
    await submitBtn.click();
    await expect(
      lookupPanel.getByRole('heading', { name: 'Dune Fast Google', exact: true })
    ).toBeVisible({ timeout: 500 });

    // Submit a second query while slow providers from the first query are still in flight
    await searchInput.fill('Second Query');
    await submitBtn.click();

    await expect(
      lookupPanel.getByRole('heading', { name: 'Second Query Result', exact: true })
    ).toBeVisible({ timeout: 1000 });

    // Wait past the slow provider delay of the aborted first search to ensure no stale overwrite
    await page.waitForTimeout(1900);
    await expect(
      lookupPanel.getByRole('heading', { name: 'Dune Slow OpenLibrary', exact: true })
    ).toHaveCount(0);
    await expect(
      lookupPanel.getByRole('heading', { name: 'Second Query Result', exact: true })
    ).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
