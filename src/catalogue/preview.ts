// The preview sheet: one small picture that holds a tiny copy of every card's
// picture, side by side, which a late card's frame draws enlarged, and so
// blurred, until its own picture arrives. This says which copy is a card's and
// where it is, for the build that makes the sheet (src/build/preview-sheet.ts)
// and for the script that places it in a frame (src/scripts/pictures.ts), so
// that the two cannot disagree: a card's copy is found from its id's place
// among every card's ids, sorted, which each side can work out by itself and
// which costs the page's markup nothing. Each copy has an edge of its own
// outermost pixels round it, so that enlarging one never draws its neighbour
// into the frame. Without this the build and the page would each say the
// sheet's shape, and a card could wait in another card's picture.

/** A copy's size in the sheet, in pixels: 16 by 9, as the pictures are. */
export const TILE_WIDTH = 16;
export const TILE_HEIGHT = 9;
/** The edge round each copy, in pixels, a repeat of its outermost ones. */
export const TILE_EDGE = 1;
/** How many copies a row of the sheet holds. */
export const SHEET_COLUMNS = 8;

const CELL_WIDTH = TILE_WIDTH + 2 * TILE_EDGE;
const CELL_HEIGHT = TILE_HEIGHT + 2 * TILE_EDGE;
const SHEET_WIDTH = SHEET_COLUMNS * CELL_WIDTH;

/** The ids the sheet holds, in its order: each once, sorted by code unit. */
export function sheetIds(ids: readonly string[]): string[] {
  // With no comparer a sort is by code unit, which is the order meant.
  return [...new Set(ids)].sort();
}

/** The sheet's size for this many copies, in pixels, and its rows. */
export function sheetSize(count: number): {
  rows: number;
  width: number;
  height: number;
} {
  const rows = Math.max(1, Math.ceil(count / SHEET_COLUMNS));
  return {
    rows,
    width: SHEET_WIDTH,
    height: rows * CELL_HEIGHT,
  };
}

/** Where copy number `index` starts in the sheet, edge and all, in pixels. */
export function cellAt(index: number): { left: number; top: number } {
  return {
    left: (index % SHEET_COLUMNS) * CELL_WIDTH,
    top: Math.floor(index / SHEET_COLUMNS) * CELL_HEIGHT,
  };
}

/**
 * The place and size of the background that fills a 16 by 9 box with the copy
 * of each id and nothing else, as the background shorthand writes them ("x% y%
 * / width% height%"), by id. A background's place in percent sets that point
 * of the picture on the same point of the box, so a copy's start, c pixels
 * into a sheet w wide drawn in a box of 16, is at c / (w - 16).
 */
export function previewPlaces(ids: readonly string[]): Map<string, string> {
  const sorted = sheetIds(ids);
  const height =
    Math.max(1, Math.ceil(sorted.length / SHEET_COLUMNS)) * CELL_HEIGHT;
  const size = `${(SHEET_WIDTH / TILE_WIDTH) * 100}% ${(height / TILE_HEIGHT) * 100}%`;
  return new Map(
    sorted.map((id, index) => [
      id,
      `${(((index % SHEET_COLUMNS) * CELL_WIDTH + TILE_EDGE) / (SHEET_WIDTH - TILE_WIDTH)) * 100}% ${
        ((Math.floor(index / SHEET_COLUMNS) * CELL_HEIGHT + TILE_EDGE) /
          (height - TILE_HEIGHT)) *
        100
      }%/${size}`,
    ]),
  );
}
