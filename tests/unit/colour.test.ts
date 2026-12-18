// Holds the check that stands between a colour written into the page at build
// and the script that uses it: text from outside comes back as a colour only
// if it is a hash and six lower-case hex digits, and as nothing otherwise. The
// content policy refuses a style attribute, so the colour travels as a data-
// attribute and is set through the CSSOM, and anything that could carry a
// second declaration (a semicolon, a url(), a name) must be refused here.
// Upper case is refused on purpose: the build writes lower case alone, so one
// spelling is the only one the page ever holds and a different one is a sign
// that something else wrote it. Each group counts what it tried, so that an
// empty list is a failure and not a pass.
import { describe, expect, it } from 'vitest';
import {
  GLOW_LEAST,
  GLOW_HUE_FROM,
  GLOW_HUE_TO,
  intoGlowArc,
  WAITING_LIGHTNESS,
  asColour,
  glowColour,
  waitingColour,
} from '../../src/catalogue/colour';

function refused(values: string[]): void {
  expect(values.length).toBeGreaterThan(0);
  for (const value of values) expect(asColour(value), value).toBeNull();
}

describe('asColour', () => {
  it('returns a hash and six lower-case hex digits as it was given', () => {
    const good = ['#000000', '#ffffff', '#0a1b2c', '#18251f', '#abcdef'];
    for (const value of good) expect(asColour(value), value).toBe(value);
  });

  it('refuses the wrong number of digits', () => {
    refused(['#', '#f', '#fff', '#ffff', '#fffff', '#fffffff', '#ffffffff']);
  });

  it('refuses a missing hash and digits that are not hex', () => {
    refused(['ffffff', '#gggggg', '#12345g', '#12 456', '##123456', '#-12345']);
  });

  it('refuses upper case, since the build writes lower case alone', () => {
    refused(['#FFFFFF', '#AbCdEf', '#ABCDEF']);
  });

  it('refuses names, functions and url()', () => {
    refused([
      'red',
      'rebeccapurple',
      'transparent',
      'rgb(1, 2, 3)',
      'hsl(0 0% 0%)',
      'var(--color-text)',
      'url(x)',
      'url(https://example.com/x.png)',
    ]);
  });

  it('refuses empty text and white space, which it does not trim', () => {
    refused(['', ' ', ' #ffffff', '#ffffff ', '#ffffff\n', '\t#ffffff']);
  });

  it('refuses anything with a semicolon, or anything after the colour', () => {
    refused([
      '#ffffff;',
      '#ffffff; background: url(x)',
      'red; background: url(x)',
      ';#ffffff',
      '#ffffff !important',
      '#ffffff}',
      '#ffffff/**/',
    ]);
  });
});

// The colour a late frame waits in is worked out from a small copy of its
// picture. These hold what that colour must be like: the picture's own hue,
// taken from its most saturated pixels and not from whatever fills most of
// it, and always at the one dark lightness, so that a white page and a black
// one both wait inside the site's dark look.
describe('the colour a picture waits in', () => {
  const pixels = (...rgb: [number, number, number][]): Uint8Array =>
    Uint8Array.from(rgb.flat());
  const repeat = (
    colour: [number, number, number],
    times: number,
  ): [number, number, number][] => Array.from({ length: times }, () => colour);
  const channels = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  /** Lightness as HSL has it: the middle of the brightest and darkest channel. */
  const lightness = (hex: string): number => {
    const [r, g, b] = channels(hex);
    return (Math.max(r, g, b) + Math.min(r, g, b)) / 2 / 255;
  };

  it('is a colour the page will accept', () => {
    const colour = waitingColour(pixels([10, 200, 30], [0, 0, 0]));
    expect(asColour(colour)).toBe(colour);
  });

  it('takes the hue of the saturated pixels, not of the black that fills most of the picture', () => {
    // A purple toy on a black ground: nine parts black to one of purple.
    const colour = waitingColour(
      pixels(...repeat([0, 0, 0], 90), ...repeat([110, 60, 200], 10)),
    );
    const [r, g, b] = channels(colour);
    expect(b).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(g);
  });

  it('takes the hue of a few strong pixels over that of a dull ground with a tint of its own', () => {
    // A plain mean would follow the ground, which is nine tenths of the
    // picture and faintly green; the picture is of the purple thing on it.
    const colour = waitingColour(
      pixels(...repeat([90, 104, 90], 90), ...repeat([120, 40, 210], 10)),
    );
    const [r, g, b] = channels(colour);
    expect(b).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(g);
  });

  it('is as dark for a white page as for a black one', () => {
    const onWhite = waitingColour(
      pixels(...repeat([250, 250, 250], 90), ...repeat([40, 90, 220], 10)),
    );
    const onBlack = waitingColour(
      pixels(...repeat([4, 4, 4], 90), ...repeat([40, 90, 220], 10)),
    );
    expect(lightness(onWhite)).toBeCloseTo(WAITING_LIGHTNESS, 1);
    expect(lightness(onBlack)).toBeCloseTo(WAITING_LIGHTNESS, 1);
    expect(lightness(onWhite)).toBeLessThan(0.4);
  });

  it('stays grey for a picture with no colour in it', () => {
    const [r, g, b] = channels(
      waitingColour(
        pixels(...repeat([30, 30, 30], 50), ...repeat([200, 200, 200], 50)),
      ),
    );
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(2);
  });

  it('gives different pictures different colours', () => {
    const green = waitingColour(pixels(...repeat([60, 180, 70], 100)));
    const sand = waitingColour(pixels(...repeat([200, 180, 120], 100)));
    expect(green).not.toBe(sand);
  });

  it('gives the same picture the same colour every time', () => {
    const picture = pixels(
      ...repeat([9, 9, 9], 40),
      ...repeat([220, 40, 90], 7),
    );
    expect(waitingColour(picture)).toBe(waitingColour(picture));
  });

  it('refuses a picture with no pixels, or with a stray byte', () => {
    expect(() => waitingColour(new Uint8Array(0))).toThrow(/no pixels/);
    expect(() => waitingColour(Uint8Array.from([1, 2, 3, 4]))).toThrow(
      /three bytes/,
    );
  });
});

/** WCAG relative luminance, worked out here and not taken from the rule. */
function weight(colour: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(colour.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe('glowColour', () => {
  it('makes black a grey, which has no hue to glow in', () => {
    const got = glowColour('#000000');
    expect(got.slice(1, 3)).toBe(got.slice(3, 5));
    expect(got.slice(3, 5)).toBe(got.slice(5, 7));
    expect(weight(got)).toBeGreaterThanOrEqual(GLOW_LEAST);
  });

  it('brings a colour, dark or light, to GLOW_LEAST and no less', () => {
    const colours = ['#ffffff', '#ffb81c', '#7733cc', '#22aa66', '#c04040'];
    for (const colour of [...colours, '#18251f', '#2a0a3c', '#40303a']) {
      const got = glowColour(colour);
      expect(asColour(got), colour).toBe(got);
      expect(weight(got), colour).toBeGreaterThanOrEqual(GLOW_LEAST);
      expect(weight(got), colour).toBeLessThan(GLOW_LEAST * 1.1);
    }
  });

  it('makes a dull colour purer: its saturation, as HSL has it, rises', () => {
    // Saturation as HSL has it, and not the channels' spread, since a light
    // glow is mixed toward white where its hue alone cannot weigh GLOW_LEAST,
    // which narrows the spread of a colour that is no less pure for it.
    const saturation = (colour: string): number => {
      const c = [1, 3, 5].map(
        (at) => parseInt(colour.slice(at, at + 2), 16) / 255,
      );
      const [most, least] = [Math.max(...c), Math.min(...c)];
      if (most === least) return 0;
      return (most - least) / (1 - Math.abs(most + least - 1));
    };
    for (const dull of ['#6d4c58', '#493861', '#55604a'])
      expect(saturation(glowColour(dull)), dull).toBeGreaterThan(
        saturation(dull) + 0.2,
      );
  });

  it('holds every colour of a coarse sweep at GLOW_LEAST or over', () => {
    let tried = 0;
    for (let r = 0; r < 256; r += 15)
      for (let g = 0; g < 256; g += 15)
        for (let b = 0; b < 256; b += 15) {
          const colour = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
          expect(weight(glowColour(colour)), colour).toBeGreaterThanOrEqual(
            GLOW_LEAST,
          );
          tried += 1;
        }
    expect(tried).toBe(18 ** 3);
  });

  it('keeps a hue inside the arc: a blue stays blue, its heaviest channel blue', () => {
    const got = glowColour('#2244cc');
    const [r, g, b] = [1, 3, 5].map((at) =>
      parseInt(got.slice(at, at + 2), 16),
    );
    expect(b).toBeGreaterThan(g ?? 0);
    expect(g).toBeGreaterThan(r ?? 0);
  });

  it('takes a hue outside the arc to its nearer end: orange and red to pink, green to cyan', () => {
    expect(intoGlowArc(30 / 360)).toBe(GLOW_HUE_TO);
    expect(intoGlowArc(0)).toBe(GLOW_HUE_TO);
    expect(intoGlowArc(350 / 360)).toBe(GLOW_HUE_TO);
    expect(intoGlowArc(120 / 360)).toBe(GLOW_HUE_FROM);
    expect(intoGlowArc(250 / 360)).toBe(250 / 360);
    // A green glows cyan: green and blue level-ish, both over red.
    const [r, g, b] = [1, 3, 5].map((at) =>
      parseInt(glowColour('#22aa66').slice(at, at + 2), 16),
    );
    expect(Math.min(g ?? 0, b ?? 0)).toBeGreaterThan(r ?? 0);
    // An orange glows pink: red heaviest, blue over green.
    const [r2, g2, b2] = [1, 3, 5].map((at) =>
      parseInt(glowColour('#d9772b').slice(at, at + 2), 16),
    );
    expect(r2).toBeGreaterThan(b2 ?? 0);
    expect(b2).toBeGreaterThan(g2 ?? 0);
  });

  it('glows inside the arc for every coloured colour of a coarse sweep', () => {
    let tried = 0;
    for (let r = 0; r < 256; r += 51)
      for (let g = 0; g < 256; g += 51)
        for (let b = 0; b < 256; b += 51) {
          if (r === g && g === b) continue;
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
          const got = glowColour(hex);
          const [gr, gg, gb] = [1, 3, 5].map(
            (at) => parseInt(got.slice(at, at + 2), 16) / 255,
          );
          const most = Math.max(gr ?? 0, gg ?? 0, gb ?? 0);
          const least = Math.min(gr ?? 0, gg ?? 0, gb ?? 0);
          if (most - least < 0.02) continue;
          const spread = most - least;
          let sixths: number;
          if (most === gr) sixths = (((gg ?? 0) - (gb ?? 0)) / spread + 6) % 6;
          else if (most === gg) sixths = ((gb ?? 0) - (gr ?? 0)) / spread + 2;
          else sixths = ((gr ?? 0) - (gg ?? 0)) / spread + 4;
          const degrees = sixths * 60;
          // Made purer and lighter in linear light, a hue moves a few degrees
          // as sRGB reads it, so an end may be passed by up to 10°; the
          // arc stops at 318° so that the pinks land by the page's own 323°.
          expect(degrees, `${hex} glows ${got}`).toBeGreaterThanOrEqual(175);
          expect(degrees, `${hex} glows ${got}`).toBeLessThanOrEqual(335);
          tried += 1;
        }
    expect(tried).toBeGreaterThan(150);
  });

  it('stops on text that is not a colour', () => {
    expect(() => glowColour('red')).toThrow(/not a colour/);
    expect(() => glowColour('#FFF')).toThrow(/not a colour/);
  });
});
