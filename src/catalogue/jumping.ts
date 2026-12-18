// Says which row the reader is in, for the bar of the rows' links that stays
// at the top of the window (src/scripts/jump.ts underlines that row's link).
// It is a pure function of where each row's top is in the window and where
// the bar ends, so that a test holds it with no page. Without it the bar would
// name no row, or one the reader has scrolled past.

/** Where the bar and the rows are, read from the page. */
export interface Places {
  /** Each row's top in the window, in the page's order (top to bottom). */
  readonly tops: readonly number[];
  /** The bar's foot in the window. */
  readonly line: number;
  /** Whether the bar is stuck at the window's top, the page under it. */
  readonly stuck: boolean;
  /** Whether the page is scrolled to its very foot. */
  readonly atFoot: boolean;
}

/**
 * The index, from 0, of the row the reader is in: none, -1, until the bar is
 * stuck at the top (above that the reader is on the feature, and the first
 * row sits just under the bar in the page's flow); then the last row whose
 * top is at or above `line` (the bar's foot, in the window's pixels, so that a row
 * just jumped to, which stops at the line, is the one). Before the first
 * row's top reaches the line it is none. At the page's very foot, where a
 * short last row can never reach the line, it is the last.
 */
export function currentRow({ tops, line, stuck, atFoot }: Places): number {
  if (tops.length === 0 || !stuck) return -1;
  if (atFoot) return tops.length - 1;
  let found = -1;
  // A pixel of rounding either way is the line's own.
  for (const [at, top] of tops.entries()) if (top <= line + 1) found = at;
  return found;
}
