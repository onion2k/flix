// Brings in the pictures of the late cards (every card but the first row's
// first four; see Row.astro). Their addresses are in data- attributes, which a
// browser does not fetch, so that nothing the window is not showing costs the
// page its weight budget. When a late picture's frame comes within MARGIN of
// showing, down the page or along its row, this moves its addresses into
// srcset and src, which is what makes the browser fetch them, and stops
// watching it. It watches each picture and not its row: a row's later cards
// are out of sight along the strip, and fetching them with the first ones is
// what put the page over its budget when the cards took painted covers. Where
// the browser has no IntersectionObserver, and when the page is about to be
// printed, every late picture is brought in at once. It builds no markup from
// a string, since the content policy refuses that, and it keeps nothing that
// grows. Without it a late card would show only its waiting colour where the
// picture should be, and the alt words would never be set; with script off the
// <noscript> beside each picture is the whole of it. It also gives each late
// frame the colour it waits in, which the build wrote as data-waiting and
// which is checked here as a colour before it is used, and it marks each
// picture arrived when it has loaded, or failed, so that the stylesheet, which
// keeps a late picture clear until then, shows it or its alt words.

import { asColour } from '../catalogue/colour';

/**
 * How far from showing a picture may be, in pixels, and still be fetched:
 * below the window, or along its row past the strip's edge. The pictures are
 * fetched a moment before they are seen, so a reader scrolling at a walk does
 * not meet an empty frame, but it must stay small: at a desk's width
 * (1440x1000) the second row's pictures start about 350px below the window,
 * and a margin that reached them would fetch a row nobody has scrolled to.
 * The margin along a row is the observer's scrollMargin, which a browser
 * without it ignores: there a picture is fetched as its frame's edge shows.
 */
const MARGIN = 300;

/**
 * Marks a picture as done with, whether it loaded or not: the stylesheet keeps
 * a late picture clear until this, and a picture that failed must not stay
 * clear, or its alt words would be hidden.
 */
function markArrived(image: HTMLImageElement): void {
  image.dataset['arrived'] = '';
}

/** Moves one frame's picture's addresses to where a browser fetches from. */
function bringIn(frame: Element): void {
  for (const source of frame.querySelectorAll<HTMLSourceElement>(
    'source[data-srcset]',
  )) {
    source.srcset = source.dataset['srcset'] ?? '';
    delete source.dataset['srcset'];
  }
  for (const image of frame.querySelectorAll<HTMLImageElement>(
    'img[data-src]',
  )) {
    // The sources' srcset first, then the img's src: the img is what starts
    // the fetch, and it should find the sources already set.
    image.addEventListener('load', () => markArrived(image), { once: true });
    image.addEventListener('error', () => markArrived(image), { once: true });
    image.src = image.dataset['src'] ?? '';
    image.alt = image.dataset['alt'] ?? '';
    delete image.dataset['src'];
    delete image.dataset['alt'];
  }
}

// Each late frame waits in its picture's own colour. The attribute is text the
// build wrote, and is used only if it is a colour; the custom property is set
// through the CSSOM, which the content policy allows where it refuses a style
// attribute.
const frames = [...document.querySelectorAll<HTMLElement>('.frame[data-late]')];
for (const frame of frames) {
  const colour = asColour(frame.dataset['waiting'] ?? '');
  if (colour !== null) frame.style.setProperty('--waiting', colour);
}

function bringInAll(): void {
  for (const frame of frames) bringIn(frame);
}

if (typeof IntersectionObserver === 'undefined') {
  bringInAll();
} else {
  // scrollMargin is newer than TypeScript's own list of an observer's options.
  const options: IntersectionObserverInit & { scrollMargin: string } = {
    rootMargin: `0px 0px ${MARGIN}px 0px`,
    scrollMargin: `0px ${MARGIN}px`,
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      bringIn(entry.target);
      observer.unobserve(entry.target);
    }
  }, options);
  for (const frame of frames) observer.observe(frame);
}

// A printed page has no scrolling to wait for.
window.addEventListener('beforeprint', bringInAll);
