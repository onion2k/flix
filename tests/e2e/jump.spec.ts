// Holds the bar of the rows' links (plans/clean.md): it stays at the top of
// the window as the page scrolls, the row the reader is in is its one link
// marked aria-current="location" (and underlined), a row jumped to stops
// below the bar and is the one marked, on a phone the marked link is brought
// wholly into the one-line bar without the page moving sideways, and with
// script off the bar still lists every row and marks none. Without it the bar
// could cover what it jumps to, or name a row the reader has left.
import { expect, type Page } from '@playwright/test';
import { test } from '../clock';
import { readRows } from './catalogue';

const catalogue = readRows();

async function ready(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('.row[data-arrows]').first().waitFor();
}

function marked(page: Page): Promise<string[]> {
  return page
    .locator('nav.jump a[aria-current="location"]')
    .evaluateAll((all) => all.map((el) => el.textContent?.trim() ?? ''));
}

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
]) {
  test.describe(`at ${viewport.width} wide`, () => {
    test.use({ viewport });

    test('the bar stays at the top, and marks each row jumped to, below it', async ({
      page,
    }) => {
      await ready(page);
      const bar = page.locator('nav.jump');
      await expect(bar.locator('a')).toHaveCount(catalogue.rows.length);
      // Nothing is marked before the first row reaches the bar.
      expect(await marked(page)).toEqual([]);
      let reached = 0;
      for (const row of catalogue.rows) {
        const link = bar.getByRole('link', { name: row.title, exact: true });
        await link.click();
        await expect(page).toHaveURL(new RegExp(`#${row.id}$`));
        await expect(link).toHaveAttribute('aria-current', 'location');
        expect(await marked(page)).toEqual([row.title]);
        const barBox = await page.locator('header.site-header').boundingBox();
        const title = await page
          .locator(`section.row#${row.id} h2`)
          .boundingBox();
        // The header that holds the bar is at the window's top, and the row's
        // title below it.
        expect(barBox?.y).toBeCloseTo(0, 0);
        expect(title?.y ?? -1).toBeGreaterThanOrEqual(
          (barBox?.y ?? 0) + (barBox?.height ?? 0) - 1,
        );
        // The marked link is wholly in the bar, and the page never sideways.
        const linkBox = await link.boundingBox();
        expect(linkBox?.x ?? -1).toBeGreaterThanOrEqual(-1);
        expect((linkBox?.x ?? 0) + (linkBox?.width ?? 0)).toBeLessThanOrEqual(
          viewport.width + 1,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollLeft),
        ).toBe(0);
        reached += 1;
      }
      expect(reached).toBe(catalogue.rows.length);
    });

    test('scrolling back to the top marks none again', async ({ page }) => {
      await ready(page);
      await page.locator('nav.jump a').last().click();
      await expect(page.locator('nav.jump a').last()).toHaveAttribute(
        'aria-current',
        'location',
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => marked(page)).toEqual([]);
    });
  });
}

test.describe('with script off', () => {
  test.use({ javaScriptEnabled: false });

  test('the bar lists and links every row, and marks none', async ({
    page,
  }) => {
    await page.goto('/');
    const links = page.locator('nav.jump a');
    await expect(links).toHaveCount(catalogue.rows.length);
    for (const [at, row] of catalogue.rows.entries())
      await expect(links.nth(at)).toHaveAttribute('href', `#${row.id}`);
    await links.last().click();
    expect(await marked(page)).toEqual([]);
  });
});
