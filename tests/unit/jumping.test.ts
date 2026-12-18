// Holds the rule for which row the bar of the rows' links names
// (src/catalogue/jumping.ts).
import { describe, expect, it } from 'vitest';
import { currentRow } from '../../src/catalogue/jumping';

describe('currentRow', () => {
  const tops = [300, 800, 1300, 1800];

  it('is none before the first row reaches the bar', () => {
    expect(currentRow({ tops, line: 50, stuck: true, atFoot: false })).toBe(-1);
  });

  it('is the last row whose top is at or above the bar', () => {
    expect(
      currentRow({
        tops: [-200, 40, 600],
        line: 50,
        stuck: true,
        atFoot: false,
      }),
    ).toBe(1);
    expect(
      currentRow({
        tops: [-900, -400, 20, 700],
        line: 50,
        stuck: true,
        atFoot: false,
      }),
    ).toBe(2);
  });

  it('counts a row that stops exactly at the bar, a pixel either way, as the one', () => {
    expect(
      currentRow({
        tops: [-500, 50, 600],
        line: 50,
        stuck: true,
        atFoot: false,
      }),
    ).toBe(1);
    expect(
      currentRow({
        tops: [-500, 51, 600],
        line: 50,
        stuck: true,
        atFoot: false,
      }),
    ).toBe(1);
    expect(
      currentRow({
        tops: [-500, 52, 600],
        line: 50,
        stuck: true,
        atFoot: false,
      }),
    ).toBe(0);
  });

  it('is the last row at the page’s foot, though its top never reaches the bar', () => {
    expect(
      currentRow({
        tops: [-900, -400, 200, 500],
        line: 50,
        stuck: true,
        atFoot: true,
      }),
    ).toBe(3);
  });

  it('is none while the bar is not yet stuck at the top, rows under it or not', () => {
    expect(
      currentRow({ tops: [60, 600], line: 50, stuck: false, atFoot: false }),
    ).toBe(-1);
    expect(
      currentRow({ tops: [-900, 20], line: 50, stuck: false, atFoot: true }),
    ).toBe(-1);
  });

  it('is none for a page with no rows', () => {
    expect(currentRow({ tops: [], line: 50, stuck: true, atFoot: false })).toBe(
      -1,
    );
    expect(currentRow({ tops: [], line: 50, stuck: true, atFoot: true })).toBe(
      -1,
    );
  });

  it('is every row in turn as the page is scrolled down', () => {
    const seen: number[] = [];
    for (let scrolled = 0; scrolled <= 1800; scrolled += 50) {
      const index = currentRow({
        tops: tops.map((top) => top - scrolled),
        line: 50,
        stuck: true,
        atFoot: false,
      });
      if (seen.at(-1) !== index) seen.push(index);
    }
    expect(seen).toEqual([-1, 0, 1, 2, 3]);
  });
});
