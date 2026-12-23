// Holds that a card's picture waits until it is near showing: every card but
// the first row's first four is late, and at a desk's width and a phone's, once
// the page has loaded and gone idle, the pictures asked for are exactly those
// whose frames are within the margin of the window, down the page and along
// their strips (worked out here from the boxes, not by the page's code), with
// the feature's and the first four written plainly; scrolling to a row, going
// to its address and Tabbing into it bring in the pictures near showing there,
// drawn, and no others, and moving along the strip brings in the rest; a
// browser with no IntersectionObserver, and printing, bring them all in at
// once; and the markup itself holds no address a browser could fetch from,
// with the plain picture beside it in a <noscript>. Without this a lazy
// attribute that Chromium reads loosely (it fetched the pictures of every row,
// 2031px down a 1000px window, and every card along a row) would pass every
// other test, and the page's weight would only be seen over its budget. Each
// test counts what it reached and waits on a state, never on a time.
import { expect, type Page } from '@playwright/test';
import { test } from '../clock';
import { readRows } from './catalogue';

const catalogue = readRows();

/** What a desk's width draws of the first row at once: Row.astro's rule. */
const EAGER_CARDS = 4;
/** Every card but the first row's first: the rule in Row.astro. */
const isLate = (rowAt: number, cardAt: number): boolean =>
  rowAt > 0 || cardAt >= EAGER_CARDS;
const lateIds = catalogue.rows.flatMap((row, rowAt) =>
  row.entries.filter((_, cardAt) => isLate(rowAt, cardAt)),
);
const first = catalogue.rows[0];
if (first === undefined) throw new Error('no rows were read');
const plain = [catalogue.feature, ...first.entries.slice(0, EAGER_CARDS)];
/** The rows after the second, which no first window is near. */
const late = catalogue.rows.slice(2);
/** How near showing a picture is fetched: MARGIN in src/scripts/pictures.ts. */
const MARGIN = 300;

const SIZES = [
  { name: 'a desk', width: 1440, height: 1000 },
  { name: 'a phone', width: 390, height: 844 },
];

/** Picture files are named by their entry's id, then a hash: `id.hash_x.avif`. */
function isPictureOf(url: string, id: string): boolean {
  return new URL(url).pathname.startsWith(`/_astro/${id}.`);
}

/** Starts listening for picture requests, and says which entries were asked for. */
function watch(page: Page): { urls: string[] } {
  const seen = { urls: [] as string[] };
  page.on('request', (request) => {
    if (request.resourceType() === 'image') seen.urls.push(request.url());
  });
  return seen;
}

function fetched(seen: { urls: string[] }, ids: string[]): string[] {
  return ids.filter((id) => seen.urls.some((url) => isPictureOf(url, id)));
}

/** Two frames drawn: where an observer's callback has had its turn. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
}

/** The page has loaded, script has run, and the network has gone quiet. */
async function idle(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('section.row[data-arrows]').first()).toBeAttached();
  await page.waitForLoadState('networkidle');
  await settled(page);
}

const ids = (rows: typeof late) => rows.flatMap((each) => each.entries);

/**
 * The late cards whose frames are near showing now, or not: within the margin
 * below the window, and within it of their strip's edges.
 */
function lateCards(
  page: Page,
  near: boolean,
  within = 'main',
): Promise<string[]> {
  return page.evaluate(
    ([margin, wanted, scope]) =>
      [
        ...document.querySelectorAll<HTMLElement>(
          `${scope} li.card:has(.frame[data-late])`,
        ),
      ]
        .filter((card) => {
          const box = card.querySelector('.frame')?.getBoundingClientRect();
          const strip = card.closest('.strip')?.getBoundingClientRect();
          if (box === undefined || strip === undefined) return false;
          const isNear =
            box.bottom > 0 &&
            box.top < innerHeight + margin &&
            box.right > strip.left - margin &&
            box.left < strip.right + margin;
          return isNear === wanted;
        })
        .map((card) => card.dataset['entry'] ?? ''),
    [MARGIN, near, within] as const,
  );
}

/** A row's near pictures are drawn and its others never asked for. */
async function nearDrawn(
  page: Page,
  seen: { urls: string[] },
  rowId: string,
): Promise<void> {
  const scope = `section[id="${rowId}"]`;
  await drawn(page, seen, await lateCards(page, true, scope));
  await settled(page);
  expect(fetched(seen, await lateCards(page, false, scope))).toEqual([]);
}

/** Every picture of these entries is asked for, and drawn. */
async function drawn(
  page: Page,
  seen: { urls: string[] },
  entries: string[],
): Promise<void> {
  expect(entries.length).toBeGreaterThan(0);
  await expect.poll(() => fetched(seen, entries)).toEqual(entries);
  for (const id of entries) {
    const img = page.locator(`li[data-entry="${id}"] img`);
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
}

test('the catalogue has late cards to hold, along a row and down the page', () => {
  expect(late.length).toBeGreaterThan(0);
  expect(ids(late).length).toBeGreaterThan(0);
  expect(first.entries.length).toBeGreaterThan(EAGER_CARDS);
  expect(lateIds.length).toBeGreaterThan(ids(late).length);
});

/** The row with the most cards, which no window here shows the whole of. */
const longest = late.reduce((most, each) =>
  each.entries.length > most.entries.length ? each : most,
);

for (const size of SIZES) {
  test.describe(`at ${size.name}'s width`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test('only the pictures near showing have been asked for', async ({
      page,
    }) => {
      const seen = watch(page);
      await idle(page);
      const near = await lateCards(page, true);
      const far = await lateCards(page, false);
      expect(near.length + far.length).toBe(lateIds.length);
      // Along the first row some wait, and down the page whole rows do.
      expect(far).toEqual(expect.arrayContaining(ids(late)));
      expect(far).toContain(first.entries[first.entries.length - 1]);
      expect(fetched(seen, far)).toEqual([]);
      expect(fetched(seen, near)).toEqual(near);
      // The feature's and the plainly written cards' are fetched as before.
      expect(fetched(seen, plain)).toEqual(plain);
    });

    test('scrolling to a late row brings in its pictures near showing, drawn, and no others', async ({
      page,
    }) => {
      const seen = watch(page);
      await idle(page);
      expect(fetched(seen, longest.entries)).toEqual([]);
      await page.locator(`section[id="${longest.id}"]`).evaluate((el) => {
        el.scrollIntoView();
      });
      await nearDrawn(page, seen, longest.id);
      const waiting = await lateCards(
        page,
        false,
        `section[id="${longest.id}"]`,
      );
      expect(waiting.length).toBeGreaterThan(0);
    });

    test('moving along a strip brings in the rest of its row', async ({
      page,
    }) => {
      const seen = watch(page);
      await idle(page);
      const section = page.locator(`section[id="${longest.id}"]`);
      await section.evaluate((el) => {
        el.scrollIntoView();
      });
      await nearDrawn(page, seen, longest.id);
      await section.locator('.strip').evaluate((el) => {
        el.scrollTo({ left: el.scrollWidth, behavior: 'instant' });
      });
      const last = longest.entries[longest.entries.length - 1];
      if (last === undefined) throw new Error('an empty row');
      await drawn(page, seen, [last]);
    });

    test('the first row’s later cards wait for its strip to be moved', async ({
      page,
    }) => {
      const seen = watch(page);
      await idle(page);
      const last = first.entries[first.entries.length - 1];
      if (last === undefined) throw new Error('an empty row');
      expect(fetched(seen, [last])).toEqual([]);
      await page.locator(`section[id="${first.id}"] .strip`).evaluate((el) => {
        el.scrollTo({ left: el.scrollWidth, behavior: 'instant' });
      });
      await drawn(page, seen, [last]);
    });

    test('a row further down is brought in once it is near', async ({
      page,
    }) => {
      const seen = watch(page);
      await idle(page);
      const last = late[late.length - 1];
      if (last === undefined) throw new Error('no late row');
      expect(fetched(seen, last.entries)).toEqual([]);
      await page.locator(`section[id="${last.id}"]`).evaluate((el) => {
        el.scrollIntoView();
      });
      await nearDrawn(page, seen, last.id);
    });

    // A row's id is an address that has been given out, and going to it is
    // how a link from anywhere reaches the row now that the header has none.
    test('going to a late row’s address loads it', async ({ page }) => {
      const seen = watch(page);
      await idle(page);
      const row = late[0];
      if (row === undefined) throw new Error('no late row');
      expect(fetched(seen, row.entries)).toEqual([]);
      await page.goto(`/#${row.id}`);
      await nearDrawn(page, seen, row.id);
    });

    test('Tabbing into a late row loads it', async ({ page }) => {
      const seen = watch(page);
      await idle(page);
      const row = late[0];
      if (row === undefined) throw new Error('no late row');
      const inRow = `section[id="${row.id}"] :focus`;
      let pressed = 0;
      while ((await page.locator(inRow).count()) === 0 && pressed < 80) {
        await page.keyboard.press('Tab');
        pressed += 1;
      }
      await expect(page.locator(inRow)).toHaveCount(1);
      await nearDrawn(page, seen, row.id);
    });

    test('printing brings every late picture in', async ({ page }) => {
      const seen = watch(page);
      await idle(page);
      expect(fetched(seen, ids(late))).toEqual([]);
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      await drawn(page, seen, lateIds);
    });
  });
}

test('with no IntersectionObserver every late picture is brought in at once', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  const seen = watch(page);
  await page.goto('/');
  expect(await page.evaluate(() => typeof window.IntersectionObserver)).toBe(
    'undefined',
  );
  await expect(page.locator('section.row[data-arrows]').first()).toBeAttached();
  await drawn(page, seen, lateIds);
});

test('a card’s picture is one in the accessibility tree, before and after it loads', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await idle(page);
  const cards = page.locator('main li.card');
  const total = await cards.count();
  expect(total).toBeGreaterThan(ids(late).length);
  for (const id of ids(late)) {
    // Not yet loaded: nothing of it for a reader, and no alt words drawn.
    await expect(
      page.locator(`[data-entry="${id}"]`).getByRole('img'),
    ).toHaveCount(0);
  }
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  for (let at = 0; at < total; at += 1) {
    await expect(cards.nth(at).getByRole('img')).toHaveCount(1);
    await expect(cards.nth(at).getByRole('img')).toHaveAccessibleName(/\S/);
  }
});

// The markup, as the server sends it, with no script run over it.
test('a late picture’s markup holds no address to fetch, and the plain picture is beside it in a noscript', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  const sections = html.split('<section class="row"').slice(1);
  expect(sections.length).toBe(catalogue.rows.length);
  let reached = 0;
  let plainly = 0;
  for (const [at, section] of sections.entries()) {
    const body = section.split('</section>')[0] ?? '';
    const cards = body.split('<li ').slice(1);
    expect(cards.length).toBe(catalogue.rows[at]?.entries.length);
    for (const [cardAt, card] of cards.entries()) {
      const out = card.replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
      expect(out).toContain('<picture');
      if (!isLate(at, cardAt)) {
        // Written plainly, for the browser to find by itself.
        expect(card).not.toContain('<noscript>');
        expect(card).not.toContain('data-late');
        expect(out).toMatch(/<img src="[^"]+\.jpeg"/);
        expect(out).not.toContain('loading="lazy"');
        plainly += 1;
        continue;
      }
      expect(out).toContain('data-late');
      expect(card.match(/<noscript>/g)?.length).toBe(1);
      // Nothing a browser would fetch: no src or srcset, only data- ones.
      expect(out).not.toMatch(/\s(src|srcset)=/);
      expect(out).toMatch(/\sdata-srcset="[^"]+\.avif /);
      expect(out).toMatch(/\sdata-src="[^"]+\.jpeg"/);
      // The plain picture, as an early card has it.
      const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(card)?.[1] ?? '';
      expect(noscript).toMatch(/<source srcset="[^"]+\.avif /);
      expect(noscript).toMatch(/<img src="[^"]+\.jpeg"/);
      expect(noscript).toContain('loading="lazy"');
      // The JPEG is one address there too, the one script would use, and only
      // the two modern formats are written at each width: four more JPEG
      // addresses on every late card are what the page's weight budget cannot
      // carry, and only a browser with no script and no WebP would read them.
      const plain = noscript.match(/[^"\s]+\.jpeg/g) ?? [];
      expect(plain).toEqual([/\sdata-src="([^"]+)"/.exec(out)?.[1]]);
      expect(noscript.match(/\.avif \d+w/g)?.length).toBe(4);
      expect(noscript.match(/\.webp \d+w/g)?.length).toBe(4);
      reached += 1;
    }
  }
  expect(plainly).toBe(EAGER_CARDS);
  expect(reached).toBe(lateIds.length);
});
