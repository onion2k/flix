// Makes public/stars.svg, the star field of the home page's ground
// (src/styles/site.css, the deep space rules; tokens.css says how it is
// drawn): small dots, most of them faint and a few bright, on a square that
// is drawn tiled, twice, at two sizes, so that no row of stars repeats where
// an eye would catch it. No dot crosses the square's edge, so the tile joins
// the next one. The seed is fixed, so it makes the same file every time.
// Run it from the project's root: node tools/stars.mjs
import { writeFileSync } from 'node:fs';

const SIZE = 480;
const STARS = 64;
let seed = 23;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Three kinds, drawn as one path each: faint, plain and bright. A dot is a
// line of no length with round ends, which is the shortest way to write one.
const kinds = [
  { width: 1.2, opacity: 0.45, share: 0.6, dots: [] },
  { width: 1.8, opacity: 0.7, share: 0.3, dots: [] },
  { width: 2.6, opacity: 0.95, share: 0.1, dots: [] },
];
for (let at = 0; at < STARS; at += 1) {
  const pick = random();
  const kind =
    pick < kinds[0].share
      ? kinds[0]
      : pick < kinds[0].share + kinds[1].share
        ? kinds[1]
        : kinds[2];
  const x = Math.round(4 + random() * (SIZE - 8));
  const y = Math.round(4 + random() * (SIZE - 8));
  kind.dots.push(`M${x} ${y}h0`);
}
const paths = kinds
  .map(
    (kind) =>
      `<path stroke-width="${kind.width}" opacity="${kind.opacity}" d="${kind.dots.join('')}"/>`,
  )
  .join('');
writeFileSync(
  'public/stars.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}"><g fill="none" stroke="#f4f1e8" stroke-linecap="round">${paths}</g></svg>\n`,
);
