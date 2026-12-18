# Hot pink, 90s

State: its 90s details (the pop colours, the turning border, the chrome
title, the stars and the halftone) were taken out on 2026-12-18 for a cleaner
look, `plans/clean.md`; the pink, the stickers and the backs stand. Before
that: round two built 2026-12-18 from the owner's notes on round one;
round one built the same day, Claude, at the owner's ask ("a truly incredible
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

## Round two, from the owner's notes (2026-12-18)

Kept, as liked: the feature panel's chrome title, turning border and shadow;
the row titles' pink shadow.

- [x] Taken out: the Memphis cluster in the header ("doesn't add anything"),
      the wordmark's chrome gradient (now the plain accent on its cyan
      shadow), the bar before each row title, and the synthwave sun and grid
      ("a bit 80s").
- [x] The clouds are hot pinks: `--color-space-pink`, `-magenta`, `-orchid`
      and one `-violet`, under a wash of magenta, each as deep as the accent's
      3:1 on it allows; and a field of dark halftone dots over them at the
      upper left and lower right, which can only darken the ground.
- [x] Every card's corners are rounded (`--radius-card`, 14px; the picture
      `--radius-picture`, 8px; a phone's sheet at its top), as a trading
      card's, which the owner wondered about. Kept on purpose, although
      large rounded corners are a default the house rules list: here they
      say "trading card".
- [x] From looking at game portals and streaming services: the hero's picture
      fades at its foot into the page (`--height-hero-fade`), and the rows
      are listed by name under the hero, each a link to its row's own anchor
      (`RowNav.astro`, a navigation landmark named Rows), as stickers on their
      own panel so that no small word sits on the space ground. They wrap.

Seen headless in Chromium at 1440, 390 and 320. The tile and picture specs
read past the rounded corners now (`darkestOfTile` in two bands; the picture
compared inside its corners).

## Round three: a pink page (2026-12-18)

The owner: "It's not pink enough. The main theme is still black." Two mocks
were made as overrides on the built page (`plans/pink-look/`): A, the page hot
pink with dark words, and B, a deep magenta page with light words. The owner
chose A.

- [x] The page's five are pink: ground `#ff6ec7`, panel `#ff8fd6`, and the
      text and accent a plum-black ink `#1a0414` (7.75:1 on the ground). The
      page mark is a dark rose.
- [x] The dark parts are stickers (`--color-sticker-*`, the old dark five),
      put in place inside the feature's panel, a card's faces, a row's
      arrows, the hero's button and the rows' links. A card's own ring and a
      sticker control's ring are drawn on the pink, in the dark.
- [x] The clouds are lighter (pink, magenta, a pale orchid, a lilac), the
      halftone dots the darkest of them, and a row's glow is now light:
      `GLOW_LEAST` (0.4) replaces `GLOW_MOST`, mixing toward white where a hue
      cannot weigh that alone.
- [x] Row and page titles stand off a white shadow; the wordmark is the ink
      on its cyan shadow.
- [x] The specs that read the dark page's colours read the stickers' now,
      and the ground spec measures the darkest pixel under the dark ink.
- [x] A card's back is the page's pink with its ink, at a desk and in a
      phone's sheet (the owner: "make the cards' backs pink too"); the Play
      link is the ink with pink words, and a back has no finish or glare.
- [x] The feature's panel is the page's pink with its ink, no sticker; its
      title a dark chrome, the ink and a deep violet band (`#3d1275`, 5.4:1 on
      the pink), on a cyan shadow (the owner: "make the hero card pink too").
- [x] After a review of the palette: the reverse finish is a pink pearl (its
      greys pinks, its mint and sky a blush and a lilac) and the ice a lilac
      frost, each of the weight it had, where they were cool silver-blue on
      the pink; and a row's glow keeps its hue only inside the arc from the
      cyan to the pink (185° to 318°), an orange or red going to the pink and
      a green to the cyan (`intoGlowArc`).
