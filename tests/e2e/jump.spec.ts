// Holds the bar of the rows' links (plans/clean.md): it stays at the top of
// the window as the page scrolls, the row the reader is in is its one link
// marked aria-current="location" (and underlined), a row jumped to stops
// below the bar and is the one marked, on a phone the marked link is brought
// wholly into the one-line bar without the page moving sideways, and stays
// wholly in it when a font arrives after it was brought there, and with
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

test.describe('at 390 wide, the bold font late', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // The links' own font, the bold, is held at a route until the bar has been
  // brought to its last link in the fallback's letters, then let go: the links
  // before the last one widen and push it along, and nothing scrolls or
  // changes row. Left there it ended 6.6px past the bar, and the look's
  // picture of the home page showed that or not by which font came last. The
  // other fonts are not held: with the wordmark's late as well, the bar widens
  // when it comes and hides the fault.
  test('the marked link is still wholly in the bar once it comes', async ({
    page,
  }) => {
    const html = await (await page.request.get('/')).text();
    const bold = [...html.matchAll(/@font-face\s*\{[^}]*\}/g)]
      .map(([rule]) => rule)
      .filter((rule) => /font-weight:\s*700\b/.test(rule))
      .map((rule) => /url\("?([^")]+)"?\)/.exec(rule)?.[1]);
    expect(bold, 'the page has one bold font').toEqual([expect.any(String)]);
    let release: () => void = () => undefined;
    const gate = new Promise<void>((done) => {
      release = done;
    });
    await page.route(`**${bold[0] ?? ''}`, async (route) => {
      await gate;
      await route.continue().catch(() => undefined);
    });
    /** How many of the page's fonts have come, and how many are on the way. */
    const fonts = (): Promise<{ loaded: number; loading: number }> =>
      page.evaluate(() => {
        const all = [...document.fonts].map((face) => face.status);
        return {
          loaded: all.filter((status) => status === 'loaded').length,
          loading: all.filter((status) => status === 'loading').length,
        };
      });
    // The page's load waits for its fonts, so it is not waited for.
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('.row[data-arrows]').first().waitFor();
    await expect.poll(fonts).toEqual({ loaded: 2, loading: 1 });
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    const last = page.locator('nav.jump a').last();
    await expect(last).toHaveAttribute('aria-current', 'location');
    // How far the link's end is past the bar's: under a pixel is wholly in.
    const past = (): Promise<number> =>
      last.evaluate((link) => {
        const list = link.closest('ul');
        if (list === null) throw new Error('the link is in no list');
        return (
          link.getBoundingClientRect().right -
          list.getBoundingClientRect().right
        );
      });
    expect(await past()).toBeLessThanOrEqual(1);
    release();
    await expect.poll(fonts).toEqual({ loaded: 3, loading: 0 });
    await page.evaluate(
      () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
    expect(await past()).toBeLessThanOrEqual(1);
  });
});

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
