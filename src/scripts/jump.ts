// Underlines, in the bar of the rows' links, the row the reader is in
// (src/catalogue/jumping.ts says which), by marking its link
// aria-current="location", which the stylesheet draws and a screen reader
// says. It reads the rows' places at most once a frame, on scroll and resize,
// and moves the bar along to the link where the bar is one line too narrow to
// show every one (a phone's), without moving the page, and again whenever a
// link or the bar changes size: the links' font may come after the bar was
// first moved, and wider links before the current one push its end out of the
// bar, as a phone turned upright does. A window that changes in height alone, as
// when a phone's address bar hides, changes neither, so a bar the reader has
// swiped along stays where they left it while the row is the same. The
// links are in the header, which is what stays at the top, so its place is the
// bar's, and it also says the header's height, for the page's scroll padding.
// With script off the bar still lists and links every row; none is underlined.

import { currentRow } from '../catalogue/jumping';

const bar = document.querySelector<HTMLElement>('nav.jump');
const list = bar?.querySelector<HTMLElement>('ul') ?? null;
const header = bar?.closest<HTMLElement>('.site-header') ?? bar;
const links = [...(bar?.querySelectorAll<HTMLAnchorElement>('a') ?? [])];
const rows = links.map((link) =>
  document.getElementById(decodeURIComponent(link.hash.slice(1))),
);

let shown = -2;
let asked = false;

function mark(): void {
  asked = false;
  if (header === null) return;
  const place = header.getBoundingClientRect();
  // A row jumped to stops its scroll margin below the bar, so the margin is
  // counted as the row's own.
  const tops = rows.map((row) =>
    row === null
      ? Infinity
      : row.getBoundingClientRect().top -
        parseFloat(getComputedStyle(row).scrollMarginTop || '0'),
  );
  const page = document.documentElement;
  const atFoot = page.scrollTop + window.innerHeight >= page.scrollHeight - 2;
  const index = currentRow({
    tops,
    line: place.bottom,
    stuck: place.top <= 0.5,
    atFoot,
  });
  if (index === shown) return;
  shown = index;
  for (const [at, link] of links.entries()) {
    if (at === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  bringIn(links[index]);
}

/**
 * Moves the bar along until a link is wholly in it, along the bar alone:
 * scrollIntoView would move the page as well. A browser leaves a link that
 * is partly in where it is when Tab reaches it, so a focused one is brought
 * in too.
 */
function bringIn(link: HTMLElement | undefined): void {
  if (list === null || link === undefined) return;
  const start = link.offsetLeft - list.offsetLeft;
  const end = start + link.offsetWidth;
  if (start < list.scrollLeft) list.scrollLeft = start;
  else if (end > list.scrollLeft + list.clientWidth)
    list.scrollLeft = end - list.clientWidth;
}

function ask(): void {
  if (asked) return;
  asked = true;
  requestAnimationFrame(mark);
}

if (bar !== null && header !== null && links.length > 0) {
  // What is scrolled to stops below the bar, however many lines its links
  // wrap to; without script the stylesheet's one line stands in.
  new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      '--jump-height',
      `${String(header.offsetHeight)}px`,
    );
  }).observe(header);
  const sizes = new ResizeObserver(() => {
    bringIn(links[shown]);
  });
  for (const each of [list, ...links]) if (each !== null) sizes.observe(each);
  bar.addEventListener('focusin', (event) => {
    if (event.target instanceof HTMLAnchorElement) bringIn(event.target);
  });
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask, { passive: true });
  mark();
}
