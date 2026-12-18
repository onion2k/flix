# A polished pink

State: built 2026-12-18, Claude, at the owner's ask: "it needs more gloss and
shine. It's good fun but quite boring", then, after a mock of glossy
highlights, "I meant that it needs to look like a really well polished
website". Claude went over the page for what looked unfinished and mocked the
answer over the built page (`plans/polish-look/`: the page before, and the
mock at a desk and a phone, with the stylesheet that drew it). The owner said
"Build it". Not yet seen live by the owner.

## What changed

- [x] One header: the rows' links moved from under the hero into the header
      beside the wordmark (`Base.astro`'s `nav` slot), which is one slim bar
      that stays at the top of the window on every page, with a hairline
      under it. The wordmark is smaller (`--size-mark` 1.9rem, a phone's
      1.5rem). The links are one line at every width, swiped along where they
      do not all fit: wrapped, they made the header two lines tall at 1024px
      and three at 700px. `jump.ts` reads the header's place and height.
- [x] The hero's picture ends on a crisp edge, where it faded into the pink;
      from 64rem the boxed panel hangs below it by `--size-hero-hang` (3rem).
- [x] A calm ground: the five clouds went; the home page is one pink that
      lifts a little in the middle (`--color-space-lift`), and each row's
      glow shows at `--share-row-glow` (35%).
- [x] Quieter cards: a front's label is its kind alone where it said "<Kind>
      · Play now" (In the workshop and Top pick stay, as they say something),
      at `--size-card-label` and weight 600; the title is 1.6rem. The privacy
      page's "A card that says Play now" became "A card's Play link".
- [x] Round arrows: a row's Previous and Next are discs as wide as an arrow
      is drawn, centred on the pictures, where they were slabs as tall as them.
- [x] The footer starts with the site's name in the wordmark's face.
- [x] Found on the way: the skip link slid in under the sticky header, so it
      stands above it now (`keyboard.spec.ts` said so, and names the covered
      stop now).

## Checks

- Unit: the labels (`rows.test.ts`, four tests seen failing with "Play now"
  put back); the ground's colours are 7:1 for small words now, so the test
  that said a cloud was too dark for them was replaced by that pair.
- End to end: the header holds the wordmark and the rows' links, the footer
  the name (`page.spec.ts`); the header is at the top and each row jumped to
  sits below it (`jump.spec.ts`); the panel hangs by the hang
  (`hero.spec.ts`, seen failing with the hang taken out); the arrows are
  round and centred (`rows.spec.ts`, seen failing with square ones).
- `npm run check`, the look written again (25 pictures) and the weight
  baseline (no request added; the document is smaller).
- Looked at headless at 1440, 1024, 700, 412 and 320.

## Not done

- A mouse with no sideways wheel cannot drag the bar along where its links do
  not all fit; it reaches them by Tab or as the rows go by.
- Cards keep room under their titles where a row's tallest back sets its
  height.
- No real phone, and Chromium alone.
