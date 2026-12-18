# Hot pink, 90s

State: built 2026-12-18, Claude, at the owner's ask ("a truly incredible
looking gaming portal ... a hot pink theme with 90s vibes"). Not yet seen by
the owner.

## What changed

- [x] The look's five colours are pink: a plum-black ground (`#14041a`), a
      panel a shade lighter (`#240826`), a pink-white text (`#fff4fb`) and a
      hot pink accent (`#ff7ad0`), 8.4:1 on the ground and 7.9:1 on the panel.
      The page mark is a pale pink.
- [x] Four pop colours, decoration only (`--color-pop-*`): cyan, yellow,
      white and violet. No word is written in them or on them.
- [x] The wordmark and the feature's title are 90s chrome, a gradient clipped
      to the letters with a hard horizon, set off a hard shadow. Their colour
      is still the accent and the text, which a browser without
      `background-clip: text` draws.
- [x] The header ends in a cyan rule, inside it, so nothing lies over the
      hero; at a desk a Memphis cluster (a cyan ring, pink dots, a yellow
      slashed bar) sits at its right. Pink pennants hung under the rule at
      first, and the owner had them taken out the same day.
- [x] The feature's panel is a sticker: a border of the pop colours that
      turns with the scroll (`@property --spin`, a scroll timeline), and a hard
      violet shadow. Its Play button stands on a cyan shadow and presses into
      it under a pointer.
- [x] The deep space ground is neon: magenta, violet, blue and cyan clouds,
      and a synthwave horizon: a striped sun low at the right and a grid floor
      running to it in perspective, which runs toward the reader as the page
      scrolls. The sun and the grid are cloud colours, held to large text
      4.5:1 and the accent and a mark 3:1 as the clouds are.
- [x] A row's title stands off a hard pink shadow, its bar is a stripe of
      pink, cyan and yellow, and it slides in, its skew straightening, on a
      view timeline as the row enters.
- [x] The footer is set off by a band of the four colours.
- [x] `GLOW_MOST` came down from 0.12 to 0.095 so that the pink accent is
      still 3:1 on the heaviest glow.

## What was kept

- The two faces (Big Shoulders, Atkinson Hyperlegible): a new display face
  would have put the page with fonts and no pictures over its budget, which
  is the owner's, and the condensed capitals take the 90s treatment well.
- The cards' finishes, which are light tiles held at 7:1 with dark ink.
- The stars stay their cream.

## Not seen

Chromium alone, headless. The chrome text, the conic border and the view
timeline are not seen in Safari or Firefox; Firefox has no scroll timelines,
so its grid, border and titles are still.
