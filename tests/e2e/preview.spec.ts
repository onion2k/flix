// Holds the blur-up: a late card's frame waits in a tiny copy of its own
// picture, drawn enlarged from the one preview sheet, until the picture
// arrives. With a row's picture requests held back (a route that is not
// released, never a timeout) every frame in it is marked, draws the sheet, and
// what it draws is its own picture's and no other card's: the colours of each
// quarter of the frame as drawn while waiting are nearer the same quarters of
// its own picture, drawn once released, than those of any other card in the
// row. The sheet is asked for once however many frames draw it, a card
// written plainly has none, a picture that fails loses its preview so that its
// alt words can be read, the copy is cropped at its sides as the picture is on
// a phone, and with script off the sheet is never asked for. Without this a
// sheet in another order than the page reads it in, a preview left behind
// alt words or a sheet fetched with script off would pass every other test.
// Each test counts what it reached.
import { expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import { test } from '../clock';
import { readRows } from './catalogue';

const catalogue = readRows();
const toys = catalogue.rows[2];
if (toys === undefined) throw new Error('no third row');
const SHEET = '/previews.webp';

function isPictureOf(url: string, id: string): boolean {
  return new URL(url).pathname.startsWith(`/_astro/${id}.`);
}

/** Holds these entries' pictures at a route until released; fails some. */
async function hold(
  page: Page,
  entries: string[],
  fail: string[] = [],
): Promise<() => void> {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((done) => {
    release = done;
  });
  await page.route(/\/_astro\/.*\.(avif|webp|jpe?g|png)$/, async (route) => {
    const url = route.request().url();
    if (fail.some((id) => isPictureOf(url, id))) {
      await route.abort();
      return;
    }
    if (entries.some((id) => isPictureOf(url, id))) await gate;
    await route.continue().catch(() => undefined);
  });
  return release;
}

/** Counts the requests for the sheet. */
function watchSheet(page: Page): { count: number } {
  const seen = { count: 0 };
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === SHEET) seen.count += 1;
  });
  return seen;
}

/** Opens the page and brings the Toys row to the top of the window. */
async function near(page: Page): Promise<Locator> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('section.row[data-arrows]').first()).toBeAttached();
  const row = page.locator(`section[id="${toys?.id}"]`);
  await row.evaluate((el) => {
    el.scrollIntoView();
  });
  // A phone's row is longer than the lead a late picture is given along it,
  // so the strip is taken to its end and back, a window at a time, for every
  // frame to have been near showing.
  await row.locator('.strip').evaluate(async (strip) => {
    const frame = () =>
      new Promise((done) => requestAnimationFrame(() => done(null)));
    strip.style.scrollBehavior = 'auto';
    strip.style.scrollSnapType = 'none';
    for (let x = 0; x < strip.scrollWidth; x += strip.clientWidth / 2) {
      strip.scrollLeft = x;
      await frame();
      await frame();
    }
    strip.scrollLeft = 0;
    strip.style.scrollBehavior = '';
    strip.style.scrollSnapType = '';
  });
  await expect(row.locator('img[data-src]')).toHaveCount(0);
  return row;
}

/**
 * Starts waiting for the sheet, before the page is opened; the answer resolves
 * once it has arrived whole and two frames have been drawn since.
 */
function sheetDrawn(page: Page): () => Promise<void> {
  const arrived = page.waitForResponse(
    (response) => new URL(response.url()).pathname === SHEET && response.ok(),
  );
  return async () => {
    await (await arrived).finished();
    await page.evaluate(
      () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
  };
}

/** The mean colour of each quarter of a frame as drawn: twelve numbers. */
async function quarters(frame: Locator): Promise<number[]> {
  const shot = await frame.screenshot();
  const { data } = await sharp(shot)
    .removeAlpha()
    .resize(2, 2, { fit: 'fill', kernel: 'cubic' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect(data.length).toBe(12);
  return [...data];
}

function distance(a: number[], b: number[]): number {
  return Math.hypot(...a.map((each, at) => each - (b[at] ?? 0)));
}

test.beforeEach(async ({ page }) => {
  // No ease on arrival, so that a picture released is drawn whole at once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.describe('at a desk’s width', () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test('each waiting frame draws its own picture’s copy from the one sheet, and no other card’s', async ({
    page,
  }) => {
    const seen = watchSheet(page);
    const release = await hold(page, toys.entries);
    const drawn = sheetDrawn(page);
    const row = await near(page);
    await drawn();
    const frames = row.locator('.frame[data-late]');
    expect(await frames.count()).toBe(toys.entries.length);
    const waiting: number[][] = [];
    for (let at = 0; at < toys.entries.length; at += 1) {
      const frame = frames.nth(at);
      await expect(frame).toHaveAttribute('data-preview', '');
      await expect(frame.locator('img')).toHaveCSS('opacity', '0');
      expect(
        await frame.evaluate(
          (el) => getComputedStyle(el, '::before').backgroundImage,
        ),
      ).toContain(SHEET);
      waiting.push(await quarters(frame));
    }
    release();
    const arrived: number[][] = [];
    for (let at = 0; at < toys.entries.length; at += 1) {
      const img = frames.nth(at).locator('img');
      await expect(img).toHaveAttribute('data-arrived', '');
      await expect(img).toHaveCSS('opacity', '1');
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
      arrived.push(await quarters(frames.nth(at)));
    }
    let reached = 0;
    for (const [at, was] of waiting.entries()) {
      const own = distance(was, arrived[at] ?? []);
      for (const [other, picture] of arrived.entries()) {
        if (other === at) continue;
        expect(
          own,
          `${toys.entries[at]} waits nearer its own picture than ${toys.entries[other]}’s`,
        ).toBeLessThan(distance(was, picture));
        reached += 1;
      }
    }
    expect(reached).toBe(toys.entries.length * (toys.entries.length - 1));
    // One sheet for every frame that draws it.
    expect(seen.count).toBe(1);
  });

  test('a card written plainly has no preview, and every late one has its own place', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      page.locator('section.row[data-arrows]').first(),
    ).toBeAttached();
    const plain = page.locator('main li.card .frame:not([data-late])');
    expect(await plain.count()).toBe(4);
    await expect(
      page.locator('main li.card .frame[data-preview]:not([data-late])'),
    ).toHaveCount(0);
    const late = page.locator('main li.card .frame[data-late]');
    const places = await late.evaluateAll((all) =>
      all.map((el) => {
        const style = (el as HTMLElement).style;
        return [
          el.hasAttribute('data-preview'),
          style.getPropertyValue('--preview'),
        ].join(' ');
      }),
    );
    expect(places.length).toBeGreaterThan(30);
    for (const place of places)
      expect(place).toMatch(/^true [\d.]+% [\d.]+%\/[\d.]+% [\d.]+%$/);
    expect(new Set(places).size).toBe(places.length);
  });

  test('a picture that fails loses its preview, and the others keep theirs', async ({
    page,
  }) => {
    const broken = toys.entries[0];
    if (broken === undefined) throw new Error('an empty row');
    await hold(page, [], [broken]);
    const row = await near(page);
    const frame = row.locator(`[data-entry="${broken}"] .frame`);
    await expect(frame.locator('img')).toHaveAttribute('data-arrived', '');
    await expect(frame).not.toHaveAttribute('data-preview', '');
    expect(
      await frame.evaluate((el) => getComputedStyle(el, '::before').content),
    ).toBe('none');
    await expect(
      row.locator(`[data-entry="${toys.entries[1]}"] .frame`),
    ).toHaveAttribute('data-preview', '');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the copy is its frame’s size, 16 by 9 and centred, whole as the picture is', async ({
    page,
  }) => {
    const release = await hold(page, toys.entries);
    const row = await near(page);
    const frames = row.locator('.frame[data-preview]');
    expect(await frames.count()).toBe(toys.entries.length);
    for (let at = 0; at < toys.entries.length; at += 1) {
      const box = await frames.nth(at).evaluate((el) => {
        const frame = el.getBoundingClientRect();
        const copy = getComputedStyle(el, '::before');
        return {
          frameWidth: frame.width,
          frameHeight: frame.height,
          width: parseFloat(copy.width),
          height: parseFloat(copy.height),
          left: parseFloat(copy.left),
        };
      });
      expect(box.frameWidth).toBeCloseTo((box.frameHeight * 16) / 9, 0);
      expect(box.height).toBeCloseTo(box.frameHeight, 0);
      expect(box.width).toBeCloseTo((box.frameHeight * 16) / 9, 0);
      // Its middle on the frame's: left is half the frame, less half itself.
      expect(box.left).toBeCloseTo(box.frameWidth / 2, 0);
    }
    release();
  });
});

test.describe('with script off', () => {
  test.use({ javaScriptEnabled: false });

  test('the sheet is never asked for, and no frame is marked', async ({
    page,
  }) => {
    const seen = watchSheet(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('main li.card').count()).toBeGreaterThan(30);
    await expect(page.locator('.frame[data-preview]')).toHaveCount(0);
    expect(seen.count).toBe(0);
  });
});
