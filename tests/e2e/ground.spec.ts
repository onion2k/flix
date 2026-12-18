// Holds the home page's ground: soft clouds of pink fixed behind the pink page
// (hot pink since 2026-12-18, the words on it a dark ink; its stars and
// halftone dots went with the 90s look the same day, and nothing is drawn in
// their layers), and each row glowing in a light colour of its own covers.
// The words that sit on it must still be read, so with everything but the
// ground hidden the darkest pixel drawn,
// at a desk and a phone and at the top, middle and foot of the page, keeps a
// row title 4.5:1 (it is large) and the accent and a page mark 3:1; and no
// small word sits on the ground at all, the header and footer keeping the
// plain one. Each row's glow
// is the colours the build wrote on it and nothing else is ever set from that
// attribute. The ground is drawn only where script has run, never on the 404
// or privacy pages, and not at all under forced colours; it moves only with
// the reader's own scroll, and not under reduced motion. Without this a
// darker cloud, a filter or a blend added for looks could put words under
// the bar with every token still passing. Each test counts what it reached.
import { expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { GLOW_LEAST } from '../../src/catalogue/colour';
import { test } from '../clock';

const TEXT = '#1a0414';

function light(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function weight(r: number, g: number, b: number): number {
  return 0.2126 * light(r) + 0.7152 * light(g) + 0.0722 * light(b);
}

function hexWeight(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return weight(r ?? 0, g ?? 0, b ?? 0);
}

/** The pseudo-elements' content, as computed: 'none' where not drawn. */
/** The clouds' layer, then the two the stars and the dots were drawn in. */
async function layers(page: Page): Promise<string[]> {
  return page.evaluate(() => [
    getComputedStyle(document.body, '::before').content,
    getComputedStyle(document.body, '::after').content,
    getComputedStyle(document.querySelector('main')!, '::before').content,
  ]);
}

async function open(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('.row[data-arrows]').first().waitFor();
}

/** Leaves only the ground drawn: clouds and glows, no parts. */
async function bare(page: Page): Promise<number> {
  return page.evaluate(() => {
    const parts = document.querySelectorAll<HTMLElement>(
      'body > header, body > footer, main > :not(.row), .row > *',
    );
    for (const part of parts) part.style.visibility = 'hidden';
    return parts.length;
  });
}

/** The darkest pixel of the window as drawn, the dark ink's worst. */
async function darkest(page: Page): Promise<number> {
  const { data } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let least = 1;
  for (let at = 0; at < data.length; at += 3)
    least = Math.min(
      least,
      weight(data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0),
    );
  return least;
}

test.describe('the deep space ground', () => {
  test('is drawn on the home page once script has run', async ({ page }) => {
    await open(page);
    expect(await layers(page)).toEqual(['""', 'none', 'none']);
  });

  test('gives each row the colours the build wrote on it', async ({ page }) => {
    await open(page);
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('section.row')].map((row) => ({
        said: (row.dataset['glow'] ?? '').split(' '),
        set: [1, 2, 3].map((n) => row.style.getPropertyValue(`--glow-${n}`)),
        drawn: getComputedStyle(row, '::before').backgroundImage,
      })),
    );
    expect(rows.length).toBeGreaterThan(3);
    for (const row of rows) {
      // A row of fewer than three cards says as many colours as it has.
      expect(row.said.length).toBeGreaterThan(0);
      expect(row.said.length).toBeLessThanOrEqual(3);
      for (const colour of row.said) {
        expect(colour).toMatch(/^#[0-9a-f]{6}$/);
        expect(hexWeight(colour)).toBeGreaterThanOrEqual(GLOW_LEAST);
      }
      expect(row.set.filter((colour) => colour !== '')).toEqual(row.said);
      expect(row.drawn).toContain('radial-gradient');
    }
  });

  test('sets nothing from a glow that is not a colour', async ({ page }) => {
    await page.route('/', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        /data-glow="#[0-9a-f]{6}/,
        'data-glow="red',
      );
      await route.fulfill({ response, body });
    });
    await open(page);
    const first = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>('section.row');
      return {
        said: row?.dataset['glow'] ?? '',
        set: [1, 2, 3].map((n) => row?.style.getPropertyValue(`--glow-${n}`)),
      };
    });
    expect(first.said.startsWith('red ')).toBe(true);
    expect(first.set[0]).toBe('');
    expect(first.set[1]).toMatch(/^#[0-9a-f]{6}$/);
  });

  for (const [name, width, height] of [
    ['a desk', 1440, 900],
    ['a phone', 390, 844],
  ] as const) {
    test(`keeps the words read over its lightest pixel, at ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      expect(await bare(page)).toBeGreaterThan(10);
      const mark = await page.evaluate(() => {
        const probe = document.createElement('i');
        probe.className = 'page-mark';
        document.body.append(probe);
        const colour = getComputedStyle(probe).borderTopColor;
        probe.remove();
        return colour;
      });
      const [r, g, b] = (mark.match(/\d+/g) ?? []).map(Number);
      const markWeight = weight(r ?? 0, g ?? 0, b ?? 0);
      expect(markWeight).toBeLessThan(0.1);
      const most = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      let looked = 0;
      for (const share of [0, 0.25, 0.5, 0.75, 1]) {
        await page.evaluate((top) => {
          window.scrollTo({ top, behavior: 'instant' });
        }, most * share);
        const ground = await darkest(page);
        // Something is drawn: the plain pink weighs about 0.37, so a ground
        // as dark as black would be a fault of the measure.
        expect(ground, `at ${share}`).toBeGreaterThan(0.1);
        const over = (ink: number): number => (ground + 0.05) / (ink + 0.05);
        expect(over(hexWeight(TEXT)), `title at ${share}`).toBeGreaterThan(4.5);
        expect(
          over(hexWeight('#1a0414')),
          `accent at ${share}`,
        ).toBeGreaterThan(3);
        expect(over(markWeight), `mark at ${share}`).toBeGreaterThan(3);
        looked += 1;
      }
      expect(looked).toBe(5);
    });
  }

  for (const width of [1440, 390, 320]) {
    test(`has only large words on it, the header and footer on the plain ground, at ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const found = await page.evaluate(() => {
        const bare = (el: Element): boolean => {
          for (
            let at: Element | null = el;
            at !== null && at !== document.body;
            at = at.parentElement
          ) {
            const style = getComputedStyle(at);
            if (
              style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
              style.backgroundImage !== 'none'
            )
              return false;
          }
          return true;
        };
        const small: string[] = [];
        let large = 0;
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
        );
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const el = node.parentElement;
          if (el === null || (node.textContent ?? '').trim() === '') continue;
          const style = getComputedStyle(el);
          const box = el.getBoundingClientRect();
          // Words hidden for a screen reader alone are a pixel or less.
          if (
            style.visibility === 'hidden' ||
            box.width <= 1 ||
            box.height <= 1
          )
            continue;
          if (!bare(el)) continue;
          const size = parseFloat(style.fontSize);
          // WCAG's large text: 24px, or 18.66px bold.
          if (size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700))
            large += 1;
          else small.push((node.textContent ?? '').trim());
        }
        const ground = (selector: string): string =>
          getComputedStyle(document.querySelector(selector) ?? document.body)
            .backgroundColor;
        return {
          small,
          large,
          header: ground('.site-header'),
          footer: ground('.site-footer'),
        };
      });
      expect(found.small).toEqual([]);
      expect(found.large).toBeGreaterThan(3);
      expect(found.header).toBe('rgb(255, 110, 199)');
      expect(found.footer).toBe('rgb(255, 110, 199)');
    });
  }

  test('is not drawn on the 404 or the privacy page', async ({ page }) => {
    for (const address of ['/404.html', '/privacy/']) {
      await page.goto(address);
      await page.waitForLoadState('load');
      expect(await layers(page), address).toEqual(['none', 'none', 'none']);
    }
  });

  test('is not drawn under forced colours', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await open(page);
    expect(await layers(page)).toEqual(['none', 'none', 'none']);
    expect(
      await page.evaluate(
        () =>
          getComputedStyle(document.querySelector('section.row')!, '::before')
            .content,
      ),
    ).toBe('none');
  });

  test('moves only with the scroll, and not under reduced motion', async ({
    page,
  }) => {
    await open(page);
    const moving = await page.evaluate(() =>
      document.getAnimations().flatMap((animation) => {
        const name = (animation as CSSAnimation).animationName;
        return name === 'space-drift'
          ? [`${name}:${animation.timeline?.constructor.name ?? 'none'}`]
          : [];
      }),
    );
    expect(moving).toEqual(['space-drift:ScrollTimeline']);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    expect(await layers(page)).toEqual(['""', 'none', 'none']);
    const still = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((animation) =>
            /-drift$/.test((animation as CSSAnimation).animationName ?? ''),
          ).length,
    );
    expect(still).toBe(0);
  });
});

test.describe('the ground with script off', () => {
  test.use({ javaScriptEnabled: false });

  test('is the plain ground, where a card’s label is written on it', async ({
    page,
  }) => {
    await page.goto('/');
    expect(await page.locator('section.row').count()).toBeGreaterThan(3);
    // The row still says its colours; nothing reads them.
    const html = await page.content();
    expect(html).toContain('data-glow="#');
    expect(await layers(page)).toEqual(['none', 'none', 'none']);
  });
});
