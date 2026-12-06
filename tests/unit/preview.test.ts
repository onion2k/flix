// Holds the preview sheet's rule, which the build and the page both read: the
// sheet's order is every id once, sorted, whatever order they are given in; its
// size holds every copy with its edge; and the background a frame is given
// draws exactly its own copy across a 16 by 9 box, worked out here the long
// way, by where the sheet's pixels land in the box. Without this a frame could
// wait in its neighbour's picture, or show a sliver of it at an edge, and only
// an eye would see it. Each table is counted.
import { describe, expect, it } from 'vitest';
import {
  SHEET_COLUMNS,
  TILE_EDGE,
  TILE_HEIGHT,
  TILE_WIDTH,
  cellAt,
  previewPlaces,
  sheetIds,
  sheetSize,
} from '../../src/catalogue/preview';

const ids = Array.from(
  { length: 42 },
  (_, at) => `site-${String(at).padStart(2, '0')}`,
);

describe('sheetIds', () => {
  it('is every id once, sorted, whatever order they come in', () => {
    expect(sheetIds(['b', 'a', 'c', 'a', 'B'])).toEqual(['B', 'a', 'b', 'c']);
    expect(sheetIds([...ids].reverse())).toEqual(ids);
    expect(sheetIds([])).toEqual([]);
  });
});

describe('sheetSize and cellAt', () => {
  it('holds every copy with its edge, and no two cells overlap', () => {
    let reached = 0;
    for (const count of [1, 7, 8, 9, 16, 42]) {
      const size = sheetSize(count);
      expect(size.width).toBe(SHEET_COLUMNS * (TILE_WIDTH + 2 * TILE_EDGE));
      const seen = new Set<string>();
      for (let at = 0; at < count; at += 1) {
        const cell = cellAt(at);
        expect(cell.left + TILE_WIDTH + 2 * TILE_EDGE).toBeLessThanOrEqual(
          size.width,
        );
        expect(cell.top + TILE_HEIGHT + 2 * TILE_EDGE).toBeLessThanOrEqual(
          size.height,
        );
        seen.add(`${cell.left},${cell.top}`);
        reached += 1;
      }
      expect(seen.size).toBe(count);
    }
    expect(reached).toBe(83);
  });
});

/** The four percentages of a place, read back from its words. */
function read(place: string | undefined) {
  const found = /^([\d.]+)% ([\d.]+)%\/([\d.]+)% ([\d.]+)%$/.exec(place ?? '');
  if (found === null) throw new Error(`not a place: ${place}`);
  const [x, y, width, height] = found.slice(1).map(Number);
  return {
    x: x ?? NaN,
    y: y ?? NaN,
    width: width ?? NaN,
    height: height ?? NaN,
  };
}

describe('previewPlaces', () => {
  it('draws exactly a card’s own copy across a 16 by 9 box', () => {
    let reached = 0;
    const places = previewPlaces([...ids].reverse());
    // A box of any size: the percentages do not depend on it.
    for (const box of [
      { width: 160, height: 90 },
      { width: 389, height: 218.8 },
    ])
      for (const [at, id] of ids.entries()) {
        const place = read(places.get(id));
        const size = sheetSize(ids.length);
        // The sheet as drawn, and where its top left is put.
        const drawnWidth = (box.width * place.width) / 100;
        const drawnHeight = (box.height * place.height) / 100;
        const left = ((box.width - drawnWidth) * place.x) / 100;
        const top = ((box.height - drawnHeight) * place.y) / 100;
        // The copy's own pixels, inside its edge, as drawn.
        const cell = cellAt(at);
        const scaleX = drawnWidth / size.width;
        const scaleY = drawnHeight / size.height;
        expect(left + (cell.left + TILE_EDGE) * scaleX).toBeCloseTo(0, 6);
        expect(top + (cell.top + TILE_EDGE) * scaleY).toBeCloseTo(0, 6);
        expect(TILE_WIDTH * scaleX).toBeCloseTo(box.width, 6);
        expect(TILE_HEIGHT * scaleY).toBeCloseTo(box.height, 6);
        reached += 1;
      }
    expect(reached).toBe(84);
  });

  it('gives no place to an id the sheet does not hold, and one to each it does', () => {
    expect(previewPlaces(ids).get('nobody')).toBeUndefined();
    expect(previewPlaces([]).size).toBe(0);
    expect(previewPlaces([...ids, ...ids]).size).toBe(ids.length);
  });

  it('gives two different cards two different places', () => {
    expect(new Set(previewPlaces(ids).values()).size).toBe(ids.length);
  });
});
