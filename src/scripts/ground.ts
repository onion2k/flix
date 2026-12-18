// Gives each row the colours it glows in behind its cards, on the home page's
// deep space ground. The build wrote them on the row as data-glow, its first
// pictures' own colours made light and kept to the page's family (Row.astro,
// glowColour); each is
// checked as a colour before it is used, as a waiting colour is, and set as a
// custom property through the CSSOM, which the content policy allows where it
// refuses a style attribute. The stylesheet draws the glow, and the clouds
// behind it, which need no script but are drawn only once script has
// run (a row marked data-arrows), since with script off a card's label is
// written on the ground itself. Without this every row would sit on the same
// ground, and the page's colour would not follow what it shows.

import { asColour } from '../catalogue/colour';

for (const row of document.querySelectorAll<HTMLElement>('section.row')) {
  for (const [at, text] of (row.dataset['glow'] ?? '').split(' ').entries()) {
    const colour = asColour(text);
    if (colour !== null) row.style.setProperty(`--glow-${at + 1}`, colour);
  }
}
