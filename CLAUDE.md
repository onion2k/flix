# Ooerflix

A static website that shows the games and toys its owner builds, as a
featured entry and rows of cards that scroll sideways and flip over for
their details. It is built
with Astro into plain files and served by Netlify from `main`, at
`https://flix.ooer.com`. There is no server and no saved state.

This file says how the project is changed. It was written on 2026-11-22
from commit `d955f12`, when only the scaffold existed; each part of
`plans/first-site.md` moved it on as it landed, `plans/cards.md` moved
it on, on 2026-11-23, `plans/foils.md` on 2026-11-24, and the painted
covers, the late cards, the deep space ground and the whole 16 by 9 pictures
on 2026-12-06, and the hot pink look (`plans/pink.md`, then without its 90s
details, `plans/clean.md`, then polished, `plans/polish.md`) on 2026-12-18. How work is done is the
guardrails kit's: this project carries no copy of it, and is held to
`~/projects/guardrails/GUARDRAILS.md` and, as a website, to
`~/.claude/rules/websites.md`. The bar is WCAG 2.2 AAA, less 3.1.3 to
3.1.6, and less 1.4.10 for the rows, which scroll sideways at every width
(the owner's choice; see Keeps).

## Commands

    npm run dev          the dev server, at http://localhost:4321
    npm run build        the site, as files in dist/, and last (postbuild)
                         dist/_headers, the whole content policy
    npm run preview      the built site, at http://localhost:4390
    npm run check:quick  the pre-commit hook: see below
    npm run test:e2e     Playwright, tests/e2e, against the built site:
                         the page, contrast as drawn, motion, axe, policy
    npm run look         the twenty-five pictures, tests/look, against baselines
    npm run look:update  writes them again, for a change meant to move them
    npm run weight       page weight, tests/gates, against gates/weight.json
    npm run weight:update  writes that baseline again, on purpose
    npm run check        the quick check, a build, e2e, look, weight (~20s)
    npm run format       the formatter, writing

Two gates need the network and so are not in `check`; run them before a
publish, with a build made:

    npm run links        every https address a card links to is alive (a
                         gone one fails; others are listed as unverified)
    npm run headers -- <address>   the live address sends the whole CSP (not
                         frame-ancestors alone), HSTS, nosniff, a referrer
                         policy and X-Frame-Options (the preview sends none)
    npm run audit        npm audit at high
    npm run loops [-- <site id>]   records each game's loop from its public
                         address, for approval (reaches the network; never in
                         check; writes tools/loops/out, not committed)

`npm install` points git at `.githooks/`, and `pre-commit` there runs the
quick check, which is, cheapest first:

    npm run secrets      gitleaks over what is staged
    prettier --check .   the formatter, as a check
    npm run types        astro check: types in .astro and .ts, strict
    npm run lint         eslint, type-aware, over .ts alone
    npm run test:unit    vitest, tests/unit

A build needs the network: Astro fetches the two fonts at build time and
hosts them itself. Dependencies are pinned exact, and each arrives in a
commit of its own that says what it is for.

## Layout

- `src/catalogue/` is **the thing**: plain TypeScript with no Astro in
  it, importing nothing of the page and nothing outside the folder but
  `astro/zod`. `schema.ts` holds the shape of an entry (its kind a
  game, a toy or a tool, `KINDS`; the label says it) and of the catalogue file, and `rows.ts` builds the page's model from them, refuses
  a catalogue that does not hold together (naming file and id) and returns
  the sites that have a file and are not listed. `paging.ts` says, from a strip's
  scroll position, whether its Previous and Next arrows are live, where
  each goes, the row's stops (its pages: a window on from the last, the end standing
  in for a stop with less than a card left) and which one it is at; a press
  is sent to a stop and the browser lands it on the card's start nearest it,
  within half a card's step, which the rule already takes to be at that
  stop. `dragging.ts` says, from a mouse's press and where it is now, whether that is a drag and where the strip is then scrolled. `colour.ts` says whether text is a colour the page may
  use (`#` and six lower-case hex digits, nothing else), and works out the
  colour a picture waits in from the pixels of a small copy of it, and the
  colour a row glows in from that (`glowColour`: its hue taken into the arc
  from the page's cyan to its pink, `GLOW_HUE_FROM` to `GLOW_HUE_TO`, 185° to
  318°, at the nearer end if outside (`intoGlowArc`), made purer and
  given light to `GLOW_LEAST`, 0.4 of relative luminance, mixed toward white
  where its hue alone cannot weigh that, so the dark row title is 4.5:1 over
  it).
  `fitting.ts` says what a site needs to be played (`NEEDS`: `keyboard`,
  `mouse`, `gamepad`, each one required; an empty list plays by touch,
  mouse or keys alike), whether it fits a touch screen (`fitsTouch`: only an
  empty list does), its words (`needsWords`: "Plays on a phone or a
  computer." or "Needs a keyboard."), and the order a touch screen's row is
  drawn in (`touchFirst`, a stable partition). `buildPage` refuses, naming
  file and id, a linked entry that says no `needs`.
  `webgpu.ts` says what a browser feature a site requires may be
  (`REQUIRES`: `webgpu`), the words for a browser that lacks it
  (`WEBGPU_WORDS`), how long the page waits for its answer (`WEBGPU_WAIT_MS`,
  3 s) and the verdict (`webgpuVerdict`: lacks with no API, a null adapter or
  a refusal; has with an adapter; unknown while the request is open).
  `hero.ts` says what the moving hero does at load (play its loop, offer
  it on a button, or leave the still) from three facts, the Pause
  button's words (`pauseWords`) and the cards' (`cardPauseWords`).
  `paging.ts` also has `whollyIn`: whether a focused card is wholly in its
  strip's window, less the scroll padding; and `trim`: how much narrower a
  row's cards are drawn so that no card a strip rests with wholly in the
  window lies under an arrow (nought except in a few bands of window width
  where a card's clamped width would leave one ending there). `moving.ts` says where an
  arrow-key or gamepad move lands among the cards' live controls, which
  direction a pad holds, and when a held one fires (time handed in).
  `flipping.ts` says what a press (flip, unflip, Escape) does: which card is
  flipped next, which was turned back, and where focus goes. `playing.ts`
  says which card's loop plays (`inFocus`: one with a loop, its picture
  arrived, its frame wholly in the window and its front showing; the
  pointed or focused card first; failing that, with no mouse (`nearest`, the
  default), the nearest the window's centre, and with one none; none while
  more than half the hero's frame shows) and when (`settled`,
  `SETTLE_MS`, time handed in). `shine.ts` says where a card's sheen is
  and how far it tilts (`MOST_TILT`), under a mouse or from its place in the
  window. `today.ts` says which candidate is the day's feature, from a
  count and the clock's reading handed in (whole days since 1970-01-01 UTC,
  modulo the count). `buildPage` returns `candidates`: `feature`, then the
  optional `features` list of `catalogue.json`, each refused by name if it
  has no file, repeats or is `feature` itself; and marks a row's card
  `best` where `catalogue.json`'s `best` names it, refusing by name an id
  with no file, one said twice and one in no row; and gives every row card
  a `finish` (`Finish`, `FINISHES`): `holo` for a best card, `gold`,
  `galaxy` or `ice` where `catalogue.json`'s `finishes` lists it, else
  `reverse`, refusing by name an id with no file, one said twice (in a list
  or two), one in no row and a best one (it is holo already). A card's words are said
  there: `aboutName` ("About <title>"), `closeName` ("Close <title>"),
  `linkText`/`linkName`, and a best card's label "<Kind> · Top pick"
  (`BEST_WORDS`) where an unlinked one's says "<Kind> · In the workshop" and
  any other's its kind alone (the owner, 2026-12-18: "Play now" on nearly
  every card was noise). Nothing
  in `src/` calls the language's global random: the page has no chance.
- `src/build/` is build-time code that is not the thing: `picture-colour.ts`
  makes that small copy with `sharp` (Node, so not in `src/catalogue/`)
  and hands its pixels to `colour.ts`. `Card.astro` writes the answer on a
  late card's frame as `data-waiting`. `loops.ts` and `loop-address.ts` give
  an entry's `loop` or `heroLoop` (a path to a `.webm` in
  `src/content/loops/`, relative to its YAML) the hashed address the build
  made for it under `/_astro/`, as a picture has, and refuse by entry and
  field a path that names no file or not a `.webm` (`index.astro` checks
  every entry, listed or not). The address is written on the card as
  `data-loop`, and on a feature's section as `data-hero-loop`, which no
  browser fetches.
- `src/content/` is where the content lives: an entry a file, its
  picture, and `catalogue.json`, the one file that says which sites are
  listed (the `feature` and each row's `sites`), in which rows and in what
  order, and which shine (`best`). A site with a file that it does not name is not listed, and the
  build says so on its output ("Not listed in src/content/catalogue.json:
  ..."); nothing is deleted. `src/content.config.ts` tells
  Astro where each is and which of the catalogue's schemas it must meet.
- `src/layouts/`, `src/pages/`, `src/components/` and `src/scripts/` are
  **the page**. They draw what the catalogue returns and work nothing
  out. `Base.astro` is the head, skip link and header, one slim bar that
  stays at the top of the window on every page (`position: sticky`, a
  hairline under it): the wordmark, and what a page gives in its `nav` slot;
  `Wordmark.astro` is the word in it, on an arc (the owner's, 2026-11-25,
  after Netflix's mark): its eight letters drawn one by one and hidden from
  the tree, beside the word whole and in its own case for a screen reader;
  `site.css` stretches each letter down from its head by its place
  (`sibling-index()`) so the ends stand `--share-mark-arc` (18%) taller, and
  cuts the foot to an ellipse, inside an `@supports` (a browser without
  `text-box`, `sibling-index()` or `abs()` draws the word straight);
  `Footer.astro` (drawn by `Base` on every page: the site's name in the
  wordmark's face, `p.footer-mark`, then Privacy, the licences, Source); `OutsideLink.astro` and `NewWindowIcon.astro` draw a link that
  leaves the site (words: `NEW_WINDOW`, `rows.ts`); `RowNav.astro` lists the rows by name in the header's `nav` slot, beside the
  wordmark, each a link to its row's anchor (the page's one navigation
  landmark, named Rows), one line at every width, swiped along where the links
  do not all fit (wrapped, they made the header three lines tall at 700px), the row the reader is
  in marked `aria-current="location"` and underlined by `src/scripts/jump.ts`
  from `currentRow` (`src/catalogue/jumping.ts`: none until the header is
  stuck, then the last row whose top, less its scroll margin, is at the
  header's foot, the last at the page's foot), which also brings that link,
  and one Tab reaches, wholly into the bar (the current one again when a link
  or the bar changes size, since the links' font may come after and a phone may
  be turned), and sets `--jump-height` to the
  header's height so that the page's `scroll-padding-top` keeps what is
  scrolled to below it (a page without the bar has the stylesheet's one line);
  `index.astro`, `404.astro` and `privacy.astro` are the pages, `Feature`, `Row` and
  `Card` the parts, `robots.txt.ts` and `sitemap.xml.ts` the endpoints.
  `src/scripts/rows.ts` works each row's edge arrows (its Previous and Next,
  hidden from the tree where there is nothing that way), its page marks and
  the words that say the page, from `paging.ts`, brings a focused card that
  is not `whollyIn` its window to its own start (but not while a pointer is
  pressed and its click has not come: a card moved then left the pointer, and
  under reduced motion the click was lost and the card never flipped), sets
  `--card-trim` on the row from `trim` whenever the strip's size changes
  (`.card`'s width and the arrows' fallback height read it), and marks the row
  `data-arrows` once it has, which is what hides the strip's scrollbar and
  what specs wait on to know script has run. The arrows are round buttons
  (since 2026-12-18; slabs as tall as the pictures before), as wide as an
  arrow is drawn, centred on the row's first picture by anchor positioning
  (`--row-frame`), on a 16 by 9 where a browser cannot. **A strip rests on a card's start**
  however it is moved, with motion or without: `.strip` in `site.css` snaps
  `mandatory`, and its scroll padding is the gutter or an arrow's width
  (`--size-arrow-width`, never less than `--size-target`), whichever is
  wider, so a card at rest starts clear of Previous; the first card, at the
  strip's very start, rests at the gutter, where no Previous shows. `src/scripts/pictures.ts` brings in the
  pictures of the **late cards** (every card but the first row's first four,
  `isLate` in `Row.astro`): a late card's `<picture>` holds its addresses in
  `data-` attributes and the ordinary picture sits beside it in a `<noscript>`
  (the JPEG as one address in both, not at each width), and one
  IntersectionObserver over every late frame moves them into `srcset` and
  `src` when the frame is within `MARGIN` (300px) of showing, below the
  window (`rootMargin`) or along its row past the strip's edge
  (`scrollMargin`), each picture by itself and not its row together;
  it gives each late frame its place in the **preview sheet**
  (`--preview`, and the mark `data-preview`), which `site.css` draws in the
  frame's `::before`, 16 by 9, as tall as the frame and centred, under the
  picture and over the waiting colour: the blur-up (the owner's, 2026-12-06).
  The sheet is `/previews.webp`, made at build by `src/pages/previews.webp.ts`
  and `src/build/preview-sheet.ts` (sharp): a 16 by 9 pixel copy of every
  card's picture with a one-pixel edge of its own, eight to a row, in the order
  of the cards' ids sorted, which `src/catalogue/preview.ts` says once for the
  build and the page (`sheetIds`, `cellAt`, `previewPlaces`). A picture that
  fails loses the mark, so its alt words are read on the waiting colour;
  it also checks each frame's `data-waiting` with
  `colour.ts` and sets `--waiting` through the CSSOM, and marks a picture
  `data-arrived` when it loads or fails. `src/scripts/drag.ts` lets a mouse drag a strip from `dragging.ts` (touch and pen are left to the browser). `src/scripts/moving.ts` reads the cards' live controls at each
  move and the gamepad (only while one is connected), and focuses, from
  `moving.ts`; its first button clicks a button (a flip button turns its
  card) and follows a link, opening a new window with `window.open` and
  going there in this one if the browser refuses. `src/scripts/asked.ts`
  reads, once, what the reader asked for (`lessMotion`, `savesData`), for
  both loops. Eleven scripts are imported by the one script block in
  `index.astro`: `rows`, `pictures`, `ground`, `drag`, `moving`, `flip`,
  `hero`, `playing`, `shine`, `webgpu` and `jump`. **The deep space ground** (the owner's,
  2026-12-06, from the mocks in `plans/ground-look/`): on the home page, once
  script has run (`body:has(.row[data-arrows])`), `site.css` draws behind
  everything one even pink that lifts a little in the middle
  (`--color-space-lift`, `body::before`), fixed to the window (its five clouds
  went for a calmer page, and its stars and halftone dots with the 90s look,
  all on 2026-12-18); and each row glows faintly (`--share-row-glow`) behind
  its cards (`.row::before`) in the colours of its first three covers, which
  `Row.astro` writes as `data-glow` (`pictureColour`, then `glowColour`) and
  `src/scripts/ground.ts` checks with `asColour` and sets as `--glow-1` to
  `--glow-3` through the CSSOM. Nothing is added, blended or filtered: the
  glows are laid over the pink, so no pixel of the ground is darker than the
  pink. **Only large words sit on it,** the row titles: every colour of it
  keeps large text 4.5:1 and the accent and a page mark 3:1, and since the
  clouds went the pink and its lift are 7:1 for small words too
  (`contrast.test.ts`), though none sit there; the header and the footer
  keep the plain ground on every page. It moves only with the reader's scroll
  (`animation-timeline: scroll()`, inside the no-preference block; the
  timeline is in a rule of its own, under a selector of its own, because the
  minifier folds it into the `animation` shorthand, which no browser then
  reads), so nothing moves while the reader is still. With script off, on the
  404 and privacy pages and under forced colours the ground is plain. **The card:** `li.card` (`data-entry`,
  `data-linked`, `data-loop`, `data-best`) holds `div.card-faces` with
  `div.face.front` (the frame, the label, the `h3` title and
  `button.card-flip[hidden]` named `aboutName`, laid over the whole front)
  and `div.face.back` (the label and title again, marked `data-repeat`, the
  description, the one link `a.card-link.button`, "Play <title>" and the
  new-window icon, and `button.card-unflip[hidden]` named `closeName`, whose
  `::after` covers the back so a press outside Play is a Close). With script
  off the faces flow one under the other, the repeat is not drawn, and the
  link's `::after` covers the card, so the card is one link. `flip.ts` marks
  each card `data-flips` and shows its buttons, and works the press by
  `flipping.ts`: `data-flipped` on the card, `inert` on the face turned
  away, focus as the rule says, and `data-turns` from the first press, which
  is what lets a face turn (`rotateY`, `--duration-flip`, in the
  no-preference block only). Under `data-flips` each face is a tile (below),
  with the front's label and title padded inside it. The faces share one grid
  cell, so a card is as tall as its taller face and one size flipped or
  not; a strip stretches a row's cards level, and the front's frame is
  16 by 9 on every card at every width, the picture whole in it, with the
  room a taller neighbour leaves under the words, in the tile (the owner,
  2026-12-06: a frame that grew to fill the room cropped the covers' sides
  and stood at a different height in each row). **On a phone** (to 40rem) a
  card is `--card-width-phone` (`max(56vw, 7.75rem)`, one and most of the
  next to a row, never narrower than the reader's text needs) wide, its
  label and title smaller, and
  never trimmed narrower than `--card-least-phone` (7rem: no word breaks
  above about 5.8rem, measured, and the tile's inset takes another 0.9rem), which `rows.ts` reads as the registered
  length `--card-least`; where clearing the arrows would take it under
  that, `trim()` makes one card fewer whole and the cards wider instead. Its
  back is not a face of the card but a sheet fixed to the foot of the window
  (`--height-sheet` at most, scrolling within itself), with every word,
  "Play <title>" and Close, so the card stays the height of its front; the
  faces lose their perspective, and a best card its tilt and lift, so that
  nothing frames the fixed sheet (the minifier merges `transform: none` and
  `scale: none` written together into a transform, so they are in rules of
  their own); a row's arrows stand above a card's parts and the sheet above
  them. On a touch screen there the arrows are not drawn (a swipe is the way
  along; the marks stay), the row says `--row-arrows: none` so `rows.ts`
  trims nothing, and a strip rests at the gutter. Rows never stack, at any
  width or text size. **The card most in focus:**
  `src/scripts/playing.ts` reads the cards' boxes on scroll, resize, hover,
  focus, a flip, an arrival and the tab hidden, counts the settle on
  `requestAnimationFrame`, and keeps one `video.card-loop` (muted, looping,
  `playsinline`, `aria-hidden`), made with its `src` from the card's
  `data-loop` when the card is settled on (the first any browser hears of
  it) and taken down when another takes over or its card stops qualifying.
  **With a mouse (hover and fine pointer) only the card it is over, or that
  holds keyboard focus, plays:** with the mouse on no card none does, and a
  loop goes when the mouse leaves its card; with no mouse (a touch screen)
  the card nearest the window's middle plays. Both wait out the settle.
  Whether it plays, waits for Play or is never offered is `heroStart`'s,
  from `asked.ts`. The one Pause button (`button.card-pause` in a
  `.card-pause-place` laid over the picture) is made by script and moved
  to the front of the card in focus, after its flip button in the Tab
  order: a small disc of the ground (`--size-pause-disc`) with a pause or
  play mark and its name hidden in it (`cardPauseWords`), in a 44px target
  drawn clear, at the picture's lower right. A pause holds every card loop for the visit, kept
  nowhere. A loop that fails goes with its button and its card is not
  tried again. **The shine and the tile:** every card has a finish, `data-finish` (`holo`,
  the top picks'; `gold`; `galaxy`; `ice`; `reverse`), and a card that flips
  (`data-flips`) is a **light tile** in it: `.front` is the finish's base
  colour under its layers (`--foil-tile`, with its size and place, set per
  finish in `site.css` from `tokens.css`), a dark edge, the picture set into
  it by `--space-tile-inset` (7px) with a thin ring, and the label and title
  in `--color-ground`, the ink (the accent cannot be on a light tile). The
  back is no tile: it is the page's hot pink (`--color-back`) with the page's
  ink (`--color-back-ink`), at a desk and in a phone's sheet alike (the owner,
  2026-12-18), its Play link the ink with pink words and a ring inside it the
  ink, with no finish or glare. With
  script off a card is as it was, no tile and no finish. **Nothing is laid
  over a picture or a loop** (the owner's choice, below): no layer span in
  the markup, no `.frame::before`. (A late frame's `::before` is its
  preview, under the picture and never over it.) The one exception, the
  owner's on 2026-12-18: a front's needs or WebGPU words are a small badge on
  the picture's top left (`p.card-needs[data-front]`, `p.card-webgpu`, set
  `position: absolute` in the front, the sticker's light words on its dark,
  `pointer-events: none`, short on the front, `WEBGPU_BADGE`, and whole on
  the back), so that every front's words are its label and title and a row's
  fronts are one height. `data-best` is the label's and no longer
  decides a look. Every tile has a glare (`.front::after`, a soft light where
  the pointer is; the tiles had sparkles too, and the owner had them taken
  out on 2026-11-24 as adding little, so nothing draws a tile's `::before`);
  the ice's `::after` is instead its lit shards (a grey set by the light, differenced
  with `public/foil-ice.svg`, sixteen greys, made by `tools/foil-ice.mjs`,
  then inverted, given a hard contrast and tinted: a few shards at a time).
  Rainbows are moved by their stops and never by their tile's place, so no
  seam shows. All are drawn from `--shine-x`/`--shine-y` and as much shows
  as `--foil-on` says: `--share-foil-rest` at rest on every screen, all of it
  under a mouse (which lifts the card: `scale`, a shadow; in a `(hover:
hover)` query, so a tap leaves nothing stuck) and, where nothing hovers, on
  the one card marked `data-foil-focus`. `.card-faces` tilts from
  `--tilt-x`/`--tilt-y` (up to `MOST_TILT`, 16). The five are registered with
  `@property` in `tokens.css`, which says every figure of every finish.
  **Every word on a tile is 7:1**, the ink on its darkest colour, at rest
  and at full shine with the light anywhere (`contrast.spec.ts` reads the
  darkest pixel under each word with the words hidden); the colours are all
  light enough, gold's deep stop only just (7.2:1), so nothing darker is laid
  over a tile (the gold's brushing is light lines only, and the shards only
  lighten). The ice's overlay share and base are what hold it.
  `src/scripts/shine.ts` drives every card through the CSSOM, at
  most once a frame and only while a card is in the window: a mouse (hover
  and fine pointer) moves the sheen and tilt of the card it is on and
  nothing else (a scroll writes nothing); with no mouse only the card
  `inFocus()` (`playing.ts`) picks moves, fed every card as having a loop
  and its picture (it shines without either), nobody pointed and no settle,
  the hero's half holding it, and it follows the scroll by its place, no
  tilt; the card that loses it has the mark and its sheen taken off.
  `src/scripts/reading.ts` is what it and `playing.ts` both read the page
  with. Under reduced motion it sets nothing (the fade and the lift then
  change at once). Forced colours draw no tile image or glare. The
  holo's look is round seven of the owner's mocks of 2026-11-23, after
  simeydotme's pen of trading cards, whose code (GPL-3.0) is not used; the
  tiles are the owner's mock of 2026-11-24, built as mocked. House lights
  (`:has()`) dim the pictures of a row's other cards while a card is hovered
  by a mouse or holds focus, loop with them, and no tile, so no word changes.
  **The moving hero:** the feature is a band across the window
  (`.feature`, at least `--height-hero` of its height and at most
  `--height-hero-max`) with its picture filling it (`sizes` is `100vw`,
  quality 40, said once in `Feature.astro`), its words on a solid panel at the
  lower left and the Pause button at the lower right (`FeatureWords.astro`),
  on one grid; the picture ends on a crisp edge at the panel's foot, and from
  64rem the panel hangs below it by `--size-hero-hang` (the owner,
  2026-12-18: the fade into the pink read as haze); below 64rem the picture
  is above the panel. Once the window's
  `load` event has come, `hero.ts` makes one `<video>` (muted, looping,
  `playsinline`, the still its poster) from the day's section's
  `data-hero-loop` and plays it; a hidden candidate's is never read. Pause
  holds and plays it, its words and `aria-label` (Pause/Play the title
  video) following the video's own state, with no `aria-pressed`; a pause
  holds for the visit and is kept nowhere. Reduced motion: no video, a button
  that reads Play and fetches the loop only when pressed. Save-Data or no
  `heroLoop`: the still alone and the button stays `hidden`. A loop that fails
  to load or play is taken down with its button. With script off: the still,
  the panel, no button. **The feature by the day:** with a list, `Feature.astro`
  writes a `section.feature` for each candidate (`data-place`, its own
  title id, all but the first `hidden`, pictures as a late card's, the
  first with a `<noscript>` picture), then one inline classic script,
  `src/scripts/today-inline.js`, which reads the clock once, shows the
  day's candidate and fills only its picture before first paint, with no
  help from the module. It says `today.ts`'s rule a second time (it cannot
  import), held equal by `today-inline.test.ts`. Astro hashes the scripts
  it bundles and not an `is:inline` one, so `astro.config.mjs` gives the
  policy that file's SHA-256 (`scriptDirective.hashes`, from
  `src/build/inline-script.ts`, the same file the page reads); with no
  list there is no script and no hash, and the page is as before. Building the catalogue in
  `index.astro` is also what stops the build on a broken one.
- `src/styles/tokens.css` says every colour, size and font once.
  `src/styles/site.css` reads them and holds no value of its own.
- `astro.config.mjs` holds the site's address, the fonts and the content
  policy's directives. `src/build/write-headers.mjs`, run as `postbuild`,
  hashes every inline script and style of every built page and writes
  `dist/_headers`: the one place the policy is sent from, `frame-ancestors`
  among it. `netlify.toml` holds the build and the other headers.
- `tests/unit/` is vitest. `tests/e2e/`, `tests/look/` and `tests/gates/`
  are Playwright (three projects), against the built site under
  `npm run preview`. `gates/` holds the weight baseline and its budgets,
  `scripts/` the two gates that need the network.
- `plans/` holds each plan, with its state line and its boxes.

**To set the features by the day:** `features` in `catalogue.json` is a
list of site ids (each with a file, none twice, none the `feature`); the
day's is `[feature, ...features]` at index whole days since 1970-01-01 UTC
modulo its length. `feature` is still what shows with script off and what
the social card uses. Empty or absent, the page is one feature as before.

**To say what a site needs:** `needs` in its YAML, a list of `keyboard`,
`mouse` and `gamepad` (each one the site cannot be used without; a mouse is a
pointer a finger cannot stand in for: hover, right-click, a wheel, a drag a
touch would scroll), or `[]` for one that plays by touch too. Every site with
a `url` must say it. The back of its card, a phone's sheet and the feature's
panel say the words on every device; on a touch-only screen (`any-pointer:
coarse` and not `fine`) a card with needs says them on its front too, as a
badge on its picture (CSS alone), and each row is drawn with the cards that play by touch
first, each group in the catalogue's order. That is done before the row is
drawn by `src/scripts/touch-first-inline.js`, a classic script defining
`flixTouchFirst()`, written once before the first row with its leading comment
taken off (`withoutLeadingComment`, `src/build/inline-script.ts`), and
`touch-first-call.js`, its one-line call after each row's strip, which finds
the strip as `document.currentScript`'s previous element. Both are allowed by
hash (`astro.config.mjs`); written whole in every row the function was 15 KB
and put the page over its budget. A desk, a phone with a mouse and script off
keep the catalogue's order. The needs written on 2026-11-26 are Claude's,
from trying each live site (see What is not held); the owner corrects them.

**To say a site requires WebGPU:** `requires: [webgpu]` in its YAML (eight
do, held by `catalogue-file.test.ts`: Artshape, Chess, Chopdrop, Coinpush,
Heist, Nuclear Fishin', Ooergolf, Pushminer, all on one engine with no
fallback). Its card and feature section are marked `data-requires="webgpu"`,
and no words are in the markup. `src/scripts/webgpu.ts` asks
`navigator.gpu.requestAdapter()` once, after `load`, and sets
`html[data-webgpu]` to the verdict; only where the browser lacks WebGPU does
it add `p.card-webgpu` to each marked card's front (after the title or a
front needs line, drawn as a badge on the picture with the short words,
`WEBGPU_BADGE`) and, with the whole words, its back, and to a marked feature's panel. With
an adapter, an answer slower than 3 s, or script off, nothing is said. Play is
never taken away. The privacy page says the page asks this.

**To set the best cards:** `best` in `catalogue.json` is a list of site
ids, each with a file, none twice, each in a row; those cards, wherever a
row draws them, carry the holo foil and "Top pick". Empty or absent, none shines.

**To set a card's finish:** `finishes` in `catalogue.json` is an object whose
keys are `gold`, `galaxy` and `ice` (each optional) and whose values are lists
of site ids, each with a file, in a row, none twice across the lists and none
in `best`; a card in no list is `reverse`. A finish is decoration: no word
changes.

**To list, unlist or move a site:** edit `src/content/catalogue.json`. A
new site also needs its `entries/<id>.yaml` and its picture in
`pictures/`. **To give a site a loop:** make it with
`npm run loops -- <id>`, have the owner approve it, copy it, bytes
unchanged, to `src/content/loops/<id>.webm` and name it in the site's YAML
as `loop: ../loops/<id>.webm`; a file that is missing or not `.webm` stops
the build and names the entry. A site with none keeps its picture, flips, and
never plays. **A site that may be the day's feature needs a hero loop** (960
wide) as well: `npm run loops -- <id>` makes both from one take; for one whose
card loop is approved already, `node tools/loops/hero-from-take.mjs <id>
<start second>` cuts it from the kept take in `tools/loops/out/work/<id>/`
at the second its card loop starts (found by matching the card loop's first
frame against the take's), so it is the approved loop at hero size; copy it,
bytes unchanged, to `src/content/loops/<id>.hero.webm` and name it `heroLoop:
../loops/<id>.hero.webm`. One more than 450,000 bytes fails `npm run weight`. Run `npm run check`. The look and weight baselines move when
the page does, and are then written again on purpose (`look:update`,
`weight:update`).

There is no persisted shape. What has been given out is an address: the
site's own, each row's anchor and each entry's id. They are kept, and
name a thing by what it is.

## Model features

- **Something the user sees:** `Card.astro`, held by `tests/e2e/page.spec.ts`
  (what a card draws and links), `flip.spec.ts` (its two faces: the flip by
  click, tap and Enter, what is in the tree, one size), `keyboard.spec.ts`
  (its ring and target) and `nojs.spec.ts` (one link with script off). Each
  spec counts what it reached.
- **The thing's logic:** `tests/unit/rows.test.ts`. It builds a small
  catalogue in the test, reads each refusal's message for the file and
  the id, and was mutation-checked by hand for each rule.
- **A gate to copy the shape of:** `tests/gates/weight.spec.ts`. The
  judging is a pure function in `judging.ts` with its own unit tests, the
  measuring is the spec, the baseline is a file written on purpose by a
  `:update` script, the wobble was measured and is written beside the
  tolerance, and it was seen failing on two faults put in on purpose.
- **A tool that measures:** `tests/unit/tokens.test.ts`. It reads the
  file as the build does, counts what it reached so that reading nothing
  is a failure, and was seen to fail with a token removed and with one
  said twice.

## The test API

A unit test imports from `src/catalogue/` and from `tokens.css` as text.
An end-to-end test opens the built site through Playwright's `baseURL`
(`playwright.config.ts`), on port 4390 (the config runs `astro preview
--ignore-lock`, since Astro 7 otherwise backgrounds the server and
Playwright reads that as it dying), which is this project's own so
that a test never meets a dev server on 4321. It never reuses a server
it finds there. The page is the same on every load: it has no chance.
What is in the accessibility tree is asked of the browser's own tree over
the DevTools protocol (`tests/e2e/tree.ts`), since Playwright's reading of
roles counts an `inert` face as there. `tests/e2e/card-loop.ts` brings a
card loop on in real time (the first row centred, the mouse put on its first
card, the settle waited out) for the specs that need one there; `playing.spec.ts` and `flip.spec.ts`
step the clock instead, as below. `moving.spec.ts` stands a gamepad in with
`addInitScript` (`navigator.getGamepads` returns what the test sets on
`window.__pad`: standard mapping, 17 buttons, 4 axes, and a count of
calls) and holds the clock with `page.clock.install` then `pauseAt`. Each
`runFor(16)` is one frame, since Playwright steps `requestAnimationFrame`,
`performance.now` and `Date` together, so the 400ms and 150ms are stepped;
`playing.spec.ts` steps the 600ms settle the same way, and asks a loop's
playing of the video (`currentTime`, `paused`), since media time is the
browser's.

**The clock.** With a list of features the page shows a different
feature each day, so every spec takes `test` from `tests/clock.ts` and
never from `@playwright/test` (`fixture-used.test.ts` fails for one that
does). Its auto fixture holds `Date` at noon on day 0 (1970-01-01 UTC,
which is the first candidate whatever the list's length) in every context,
before any page script runs, with `setFixedTime`: timers and frames still
run. A test that makes a context of its own calls `holdClock(context)`; a
test for another day calls `page.clock.setFixedTime(noonOf(day))` before
`goto`. `moving.spec.ts` and `playing.spec.ts` install the stepped clock
themselves on day 0, which replaces the held one.

**WebGPU.** The same holding (`holdClock`) also stands in a WebGPU adapter in
every context, since most browsers have one and headless Chromium has none:
`navigator.gpu.requestAdapter()` answers by `window.__gpu`, read when it is
called (`adapter` by default; `null`, `reject`, `pending`, or `none` for no
`navigator.gpu`), counts its calls in `window.__gpuCalls` and records whether
`load` had come in `window.__gpuCalledAfterLoad`. A spec sets `__gpu` with an
init script of its own.

## Edge cases

Every new thing is taken through each of these that it can reach.

- With script and without it. Late pictures arrive by script when it is on
  and from the `<noscript>` when it is off; each must be whole, and a card
  has exactly one picture in the accessibility tree either way.
- With script a row has no scrollbar and moves by its edge arrows, with
  script off it keeps its scrollbar and has no arrows or marks (a mouse
  with no sideways wheel has no other way along). A row never stacks: at
  320px, and at a phone's width with the reader's text 25% and 50% larger, it
  scrolls sideways and the page does not. At rest after an arrow press, a swipe, a wheel, a drag or
  a key, with motion and without, no card wholly in the window has any of
  itself under an arrow that shows, at its very start as at every rest: try
  each side of 40rem and 64rem, at 320 (where a mouse's row has one card
  fewer and wider, `trim` never narrowing past a card's least), and inside
  the bands where `trim` narrows
  the cards (680, 990, 1840, 2290). A mouse press on a card cut off at the
  strip's edge flips it, with motion and without.
- A mouse, a touch screen and a pen: only a mouse drags a strip, and a
  press that does not move is a click.
- By keyboard alone: order, a visible focus ring, nothing trapped. With
  focus on a card's live control or the feature's link, arrows move it and
  are the grid's even at an end; on a strip, a footer link, a row arrow or
  with a modifier, they are the browser's.
- A card flipped: by click, tap and Enter, turned back by Close, a press on
  the back and Escape; one flipped at a time; focus to Play (Close with no
  link) and back to the flip button; the face away inert and out of the
  tree; one size flipped or not, at a desk and a phone; reduced motion (the
  faces swap at once); a late card before and after its picture; text
  spacing with a card flipped; script off (no flip, one link).
- The card most in focus playing: with a mouse, only the card it is over (or
  that holds focus) and none with it on no card; the nearest the middle with
  no mouse; none while the hero's half shows, none short of the settle, none for a flipped card or one whose picture has not
  come; mouse and focus taking over; Pause holding every card for the visit
  and Play; reduced motion (Play, fetched on press), Save-Data (nothing), a
  loop that fails, a late row, a touch screen, script off.
- The shine and the tile: every card a light tile in its own finish, the best
  cards holo; at rest (a little) and under a mouse (all of it, the lift,
  sheen and tilt), touch (one card in focus whole by its place, the
  rest at rest, none while the hero's half shows, no tilt, a tap lifts
  nothing), reduced motion (still), script off (no tile), forced colours
  (none), a phone's sheet (pink); nothing over a picture, and a picture's
  pixels the same at rest and at full shine; every word of a tile, front and
  back, 7:1 at rest and at full shine with the light anywhere, the Play edge
  and the rings in a back 3:1; the house lights dim no tile.
- The date, with a list of features: each place in the list, 60 days
  running, the first and last millisecond of a day, a zone far either side
  of UTC (the day changes at midnight UTC for everyone), and the module
  never loading. Exactly one feature is in the accessibility tree.
- A gamepad: none connected reads nothing; connected, one read a frame;
  disconnected, none.
- A desk's width, a phone's (390px), 320px, 640px standing in for 200%
  zoom, and each side of every step in `site.css`: a fault can sit
  between two widths that both pass. WCAG 1.4.12 text spacing. A reader's
  larger text (the browser's standard font size, as a phone's setting sets
  it: `Page.setFontSizes` in `phone.spec.ts`), which moves every `rem`.
- A phone: cards that never stack, each picture whole at 16 by 9 and one
  height on every row, a card's sheet (a tap, Escape,
  Close, a tap on the sheet, another card), no arrows on touch and arrows for
  a mouse, a tap on a card cut off at the edge.
- `prefers-reduced-motion`: motion exists only inside a `no-preference`
  block.
- The ground: drawn on the home page with script, plain with script off, on
  the 404 and privacy pages and under forced colours; still under reduced
  motion and when nothing scrolls; a title, the accent and a mark over its
  lightest pixel at the top, middle and foot of the page, at a desk and a
  phone; no small word on it at any width (a new part of the home page that
  is not a tile or a panel needs a ground of its own or large words). A test that waits
  for animations to end counts only those on the document's timeline, since
  the ground's are on the scroll's and never end.
- `forced-colors`.
- The hero, on each feature day: a loop never asked for before `load` nor a
  hidden candidate's; Pause by click and by Enter; reduced motion, Save-Data,
  script off, a loop that fails; at 390 the picture above the panel.
- A card hovered (mouse) and focused (Tab): the others in its row dim,
  nothing else does, text stays 7:1. A tap on touch dims nothing.
- An entry with an address and one without. A link inside the site and
  one that leaves it (new window). A row that overflows and one
  that fits. A long title, a long description.
- A picture slow to arrive or missing: the words still stand.
- The 404 page and the privacy page.
- The rows' bar: stuck at the top at a desk and a phone, each row jumped to
  below it and marked, none marked at the page's top, a link Tab reaches
  wholly in a phone's bar, nothing Tab reaches under it, script off.

## Gates

| Gate                                | What it holds today                                        |
| ----------------------------------- | ---------------------------------------------------------- |
| `npm run secrets`                   | nothing staged looks like a key                            |
| `prettier --check .`                | one formatter decides every file it should                 |
| `npm run types`                     | no type error in `.astro` or `.ts`                         |
| `npm run lint`                      | type-aware mistakes in `.ts`                               |
| `tests/unit/tokens.test.ts`         | the five colours and every finish's, each said once,       |
|                                     | and every foil token read by site.css                      |
| `tests/unit/contrast.test.ts`       | listed pairs: text 7:1, edges and rings 3:1; the ink on    |
|                                     | every colour of every tile, the ice's floor; the text,     |
|                                     | a title, accent and page mark on every cloud and glow      |
| `tests/unit/schema.test.ts`         | an entry and the rows file refused by path or name         |
| `tests/unit/rows.test.ts`           | the page's model, best, finishes, the words, refusals      |
| `tests/unit/catalogue-file.test.ts` | the real catalogue.json and its site files                 |
| `tests/unit/structure.test.ts`      | `src/catalogue` imports only `astro/zod`; no               |
|                                     | global random anywhere in `src/`                           |
| `tests/unit/colour.test.ts`         | the colour check: one spelling, nothing else passes;       |
|                                     | a glow never lighter than `GLOW_LEAST`, purer than it was, |
|                                     | its hue in the arc from cyan to pink                       |
| `tests/unit/paging.test.ts`         | the paging rule, a pixel of tolerance; `whollyIn`;         |
|                                     | `trim`, every rest of every width 341 to 2600              |
| `tests/unit/flipping.test.ts`       | every press from every state: flipped, focus               |
| `tests/unit/playing.test.ts`        | which card plays or shines, mouse or none, hero's half     |
| `tests/unit/shine.test.ts`          | the sheen's place and the tilt, clamped; at rest           |
| `tests/unit/hero.test.ts`           | the start rule, every case; both buttons' words            |
| `tests/unit/loop-address.test.ts`   | a loop's built address; a missing file, by entry           |
| `tests/unit/moving.test.ts`         | where a move lands, the pad's direction, the repeat        |
| `tests/unit/dragging.test.ts`       | the drag rule: threshold, direction, both ends             |
| `tests/unit/today.test.ts`          | the day's index: day 0, steps, wraps, UTC, refusals        |
| `tests/unit/fixture-used.test.ts`   | no spec takes `test` from `@playwright/test`               |
| `tests/unit/prefixes.test.ts`       | every `user-select` beside its `-webkit-` twin             |
| `tests/unit/today-inline.test.ts`   | the inline script equals the rule, many dates              |
| `tests/unit/fitting.test.ts`        | needs words, fits touch, touchFirst stable, every row      |
| `tests/unit/preview.test.ts`        | the preview sheet: order, size, each card's own copy       |
| `tests/unit/webgpu.test.ts`         | the WebGPU verdict, every case; the words, the badge's     |
|                                     | short words, the wait                                      |
| `tests/unit/jumping.test.ts`        | the row the bar names: none till stuck, the line, the foot |
| `tests/unit/touch-first.test.ts`    | the touch-first script equals the rule; still on a         |
|                                     | desk, with a mouse, without matchMedia; static text        |
| `tests/unit/inline-script.test.ts`  | the policy's hash is the script file's, if listed          |
| `tests/unit/favicon.test.ts`        | the icon's colours equal the tokens'                       |
| `tests/unit/weight-judging.test.ts` | counts, both ways, the four budgets, card loops            |
| `tests/unit/headers-build.test.ts`  | the `_headers` step: union, hashes, what stops it          |
| `tests/e2e/page.spec.ts`            | the model drawn, labels, head, 404, footer, header,        |
|                                     | the rows' links (one landmark, one link a row)             |
| `tests/e2e/wordmark.spec.ts`        | the wordmark's arc from its pixels (ends 18% taller,       |
|                                     | the foot one curve), script off; heard whole, its case     |
| `tests/e2e/jump.spec.ts`            | the rows' bar: at the top, each row jumped to below it and |
|                                     | the one marked, wholly in a phone's bar, also when the     |
|                                     | bold font comes late or the phone is turned; a swiped bar  |
|                                     | left alone when only the height changes; none at the top;  |
|                                     | script off lists all and marks none                        |
| `tests/e2e/privacy.spec.ts`         | the privacy page: sections, links, 80-character line       |
| `tests/e2e/rows.spec.ts`            | edge arrows, marks and words, ends; a phone's rows         |
| `tests/e2e/arrows.spec.ts`          | at rest no card wholly in is under an arrow: presses       |
|                                     | to each end and back, 341 to 2290 and in the bands,        |
|                                     | the very start too, both motions; swipe                    |
| `tests/e2e/drag.spec.ts`            | a mouse drag, nothing flipped; touch left alone            |
| `tests/e2e/late.spec.ts`            | late cards: only those near showing fetched, down the      |
|                                     | page and along a row; scroll, a strip moved, address,      |
|                                     | Tab, print, no observer; no address in markup              |
| `tests/e2e/keyboard.spec.ts`        | real Tab: order, ring, uncovered; 44px; arrows, Pause      |
| `tests/e2e/moving.spec.ts`          | arrows through live controls; a stood-in pad, stepped      |
| `tests/e2e/contrast.spec.ts`        | drawn text 7:1 (large 4.5:1), Tab rings and Pause 3:1;     |
|                                     | every finish's words, front and back, on its tile as       |
|                                     | drawn (darkest pixel), light anywhere, rest and full;      |
|                                     | the Play edge and rings in a back 3:1                      |
| `tests/e2e/motion.spec.ts`          | all motion in no-preference; loop and shine still          |
| `tests/e2e/axe.spec.ts`             | axe, WCAG 2.0-2.2, best practice; flipped, playing         |
| `tests/e2e/policy.spec.ts`          | the meta policy's script-src has no unsafe-*               |
| `tests/e2e/header-policy.spec.ts`   | `_headers`: all hashes in; pages run under it, and         |
|                                     | the hero and a card loop play under Permissions-Policy     |
| `tests/e2e/today.spec.ts`           | the day's feature: four places, one picture fetched,       |
|                                     | no module, UTC, script off, arrows, clean console          |
| `tests/e2e/reflow.spec.ts`          | each side of every layout step, 320 to 1440, spaced;       |
|                                     | at 320 and 339 a row scrolls and the page does not         |
| `tests/e2e/phone.spec.ts`           | a phone: never stacks at any width or text size, whole     |
|                                     | 16 by 9 pictures, the sheet, no touch arrows               |
| `tests/e2e/nojs.spec.ts`            | whole with script off: a card one link, no flip            |
| `tests/e2e/preview.spec.ts`         | blur-up: each waiting frame its own picture's copy, one    |
|                                     | sheet asked for; none plain, failed or with script off;    |
|                                     | its frame's size, as the picture is, on a phone            |
| `tests/e2e/ground.spec.ts`          | the deep space ground: drawn with script on the home       |
|                                     | page only, each row's glow as written, a bad one unset;    |
|                                     | titles 4.5:1, accent and mark 3:1 over its lightest        |
|                                     | pixel; only large words on it, header and footer plain;    |
|                                     | none forced or script off; moves by scroll alone           |
| `tests/e2e/waiting.spec.ts`         | waiting frames: colour, arrival, ease, bad colour          |
| `tests/e2e/flip.spec.ts`            | the flip and back, one at a time, tree, one size           |
| `tests/e2e/playing.spec.ts`         | the pointed card plays, stepped; Pause; when not           |
| `tests/e2e/shine.spec.ts`           | each finish's tile, rest and mouse, forced colours;        |
|                                     | nothing over a picture (its pixels the same); the          |
|                                     | sheen and tilt under a mouse; touch: one card in focus;    |
|                                     | the ice's lit shards; no sparkle layer or file; a          |
|                                     | phone's sheet pink; the ice texture sent once; one         |
|                                     | border                                                     |
| `tests/e2e/hero.spec.ts`            | the moving hero, each feature day: load, Pause, off        |
| `tests/e2e/lights.spec.ts`          | a hovered or focused card dims its row's pictures, no      |
|                                     | tile; a tap does not                                       |
| `tests/e2e/origin.spec.ts`          | own origin only, clean console, a loop; nothing stored     |
| `tests/e2e/windows.spec.ts`         | outside links: target, rel, name, icon; one new page       |
| `tests/e2e/webgpu.spec.ts`          | no WebGPU: the line on exactly the eight, front, back,     |
|                                     | sheet, the panel by day; none with an adapter, a slow      |
|                                     | answer (stepped) or script off; asked once, after load     |
| `tests/e2e/needs.spec.ts`           | needs words on backs, sheet, panel; touch: front lines,    |
|                                     | touch-first order, also with the module blocked; desk,     |
|                                     | a phone with a mouse and script off keep the order         |
| `tests/look/look.spec.ts`           | twenty-five pictures of the built site, as written         |
| `tests/gates/weight.spec.ts`        | requests and bytes by kind, 1440 (three days), 390;        |
|                                     | hero and card loops apart, each to its own budget          |
| `scripts/links.mjs`                 | no card's address is gone (network; not in check)          |
| `scripts/headers.mjs`               | a live address sends the whole policy (not in check)       |

Where the figures are kept, never here. The look's baselines are the
pictures in `tests/look/baselines/` and its tolerance and the wobble
measured for it are `TOLERANCE` in `tests/look/look.spec.ts`. The weight's
baseline and its budgets are `gates/weight.json`; its tolerance (0, bytes
held exactly, with the evidence) is `TOLERANCE` in
`tests/gates/weight.spec.ts`. The budgets there are agreed figures, set
by the owner on 2026-11-22, the card loop's on 2026-11-23. The privacy page's words are the owner's, and
the date they were last reviewed is the last paragraph of
`src/pages/privacy.astro`: move it when they are read again. The contrast pairs are `TEXT` and `EDGES` in
`tests/unit/contrast.test.ts`.

## Done, here

The nine points of the definition of done, as this project has them.

1. Acceptance criteria are tests: `tests/unit/` for the catalogue,
   `tests/e2e/` for the page.
2. The edge cases above.
3. `npm run check`.
4. End to end is Playwright against the built site, working each control
   as a user does: a real Tab, a real click.
5. There is no fuzzer. See below.
6. Performance is page weight: `npm run weight`.
7. Looked at headless, at a desk's width, a phone's and 320px.
8. A new test is seen to fail with its fault put back.
9. What was not verified is said.

## What is not held

- **No fuzzer or saved shape,** and time is stepped only for the gamepad,
  the card loops' settle and the flip. A static page has no use for them.
  The catalogue's refusals at build are to stand in for "what comes from
  outside is checked". **There is no chance on the page** since Surprise me
  went, so there is no seed. Focus moved by script
  after a mouse press is ringed through `focus({ focusVisible: true })`,
  which Chromium honours and Safari and Firefox are not seen to.
- **The hero is seen in Chromium alone.** Safari's autoplay and a real phone
  are not tried. `autoplay=()` was found not to stop a muted video in this
  Chromium (a test page played under it, with and without the user-activation
  flag), so the `Permissions-Policy` change to `autoplay=(self)` is held by
  its text and by the hero playing under it, and by no browser that refuses
  it. The weight gate measures three days at a desk's width and one at a
  phone's, once the network is quiet; it times no start and counts nothing
  after (a reader pausing, reduced motion, Save-Data, scrolling).
- **A real touch device and Safari's video are not tried.** The loops are
  WebM (VP9): Chromium plays them here, and Safari 16+ and Firefox are only
  read of (caniuse), not seen. The loops are recordings of other sites made on
  one day and do not change when those sites do. Playwright's media time is
  the browser's and not the clock's, so a loop's playing is asked of the
  video (`currentTime`, `paused`), and the card-loop look pictures hold the
  loop paused at 2.0 s. A card that plays again asks the browser for its
  loop again (the video is taken down, not kept); Netlify's `immutable`
  header on `/_astro/*` is what answers that from cache, and nothing here
  reads it. Autoplay of a card loop is held as the hero's is, in Chromium.
- **Save-Data and touch are stood in** (the page's `navigator.connection`
  made to say so; a touch context and a dispatched `pointerenter`), not real;
  no real phone has been tried.
- **With a list of features the big picture is found by the inline
  script and not by the browser's look-ahead,** so it may start a moment
  later; nothing times that (the weight gate counts requests and bytes). A
  browser that blocks inline scripts (the hash is what allows it; seen with
  the script taken out) shows the first candidate with its words and link,
  and in its frame a broken-image mark with the picture's alt words in the
  panel colour, for good. The day changes at midnight UTC and only on a
  load: a page left open does not change.
- **Headers as served.** Nothing here meets Netlify. `dist/_headers` is
  read as text and, in `header-policy.spec.ts`, added to each document by
  the test itself, since the preview sends none. That Netlify sends it, and
  that `netlify.toml` leaves it alone, is read only by `npm run headers`
  against the live address, after a deploy.
- **The page Netlify serves is not quite the page built.** Netlify adds
  its "Powered by Netlify" badge script (`/.netlify/scripts/hud`) to every
  page at its edge. The content policy refuses the frame it draws in, so
  no badge shows and a live console has two Trusted Types refusals a page:
  Netlify's own docs say a policy without `'unsafe-inline'` does this and
  that nothing else is affected. No local test sees that script. The
  badge is switched off in Netlify (Project configuration, General) where
  the plan allows.
- **A card half cut off at a strip's edge is brought into view by
  script only.** With script off, Tab leaves it part hidden (the arrow
  keys scroll the strip).
- **The secret scan reaches only what is staged,** so run by hand outside
  a commit it scans nothing and passes. The history is not scanned.
- **The entries' YAML is held by the build alone.** No unit test parses
  it, since that would need a dependency the project does not have; a
  refusal there is a failed `npm run build`. `catalogue.json` is held by
  `catalogue-file.test.ts`. A site left out of it by accident is only
  said on the build's output, and nothing fails.
- **No licence or unused-dependency check.** `npm run audit` is by hand.
- **Late cards' pictures depend on script when it is on,** and that is
  now every card but the first row's first four (2026-12-06, for the
  painted covers). The margin along a row is the observer's `scrollMargin`
  (Chromium 120 and later; seen in Chromium alone): a browser without it
  fetches a picture as its frame's edge shows, with no lead, and nothing here
  sees that. A card paged or swiped to may show its waiting colour for a
  moment; nothing times it. The look pictures bring every late picture in
  first (`beforeprint`), so they hold the look and not the waiting. A phone's
  first screen fetches its second row too, which is within the margin. If
  The blur-up is seen in Chromium alone: the sheet is WebP, enlarged by the
  browser's own smoothing (no blur filter), and how another browser smooths
  sixteen pixels across a card is not seen; nothing times whether the sheet
  arrives before a picture would have. `preview.spec.ts` tells a frame's copy
  from its neighbours' by the colour of its four quarters, in one row.
  `reflow.spec.ts` still passes over a frame's preview, which no longer
  crops it. The page with fonts and no pictures is at
  its budget to the byte (70,000). If
  keep their waiting colour and no picture; the words stand and nothing
  holds that case. The waiting colour's rule is held by unit tests on
  made-up pixels; against the real pictures only the look picture shows
  it. `loading="lazy"` alone does not wait (Chromium fetched
  rows 2000px down), so the weight gate is what holds the waiting, by
  count and by the budget. It measures the home page alone and times no
  load or interaction.
- **The look is one machine's.** Its baselines are this Mac's Chromium
  and were looked at by one person, once. Another GPU or font stack would
  draw them a little differently. They are taken with Chromium's painting of
  part of a tile switched off (`--disable-partial-raster`, in
  `look.spec.ts`, with the measurements), which a reader's browser has on: it
  shades the edge of a picture's rounded corner by which picture came when.
  Nothing holds the 640 or forced-colors pictures. A whole page is pictured in a window as tall as the page, never
  with Playwright's full-page shot, which collapses the window's width as
  it captures and made one card draw from a different file by chance
  (`openWhole` in `tests/look/look.spec.ts` has the measurements).
- **House lights need `:has()`.** A browser without it shows no dimming,
  which is the page as it was, and has no fallback. Nothing holds a real
  touch device: the tap test is Chromium's mobile emulation, and no row of
  the catalogue mixes linked and unlinked cards, so that test makes one in
  the page.
- **Contrast of a hovered card's edge** (accent over a picture) is held
  by no gate, since no token says what is under it.
- **axe's incompletes** are attached to its report, counted and not
  failed; they are not read by anything.
- **Drag by a real mouse and a real touch screen.** The drag is tried
  with Playwright's mouse, and touch and pen with dispatched pointer
  events, which scroll nothing. How it feels is a person's to try.
- **Whether a real browser lets a gamepad's button open a window is not
  known.** `moving.ts` falls back to this window; a test stands in a
  refusal. Nothing here tries a real pop-up blocker.
- **One browser, Chromium, on one machine.** Firefox and a real phone are
  not looked at, and the owner has no iPhone. A screen reader is a person's
  to try.
- **Safari was tried once, through Playwright's WebKit** (27.2, build 2388,
  2026-11-26), by hand and not as a gate: the e2e specs run under a
  WebKit-only config, against a copy of `dist/` served on `localhost` with
  `upgrade-insecure-requests` taken out (WebKit upgrades `http://localhost`
  where Chromium does not, so the page as built fetches nothing in a local
  WebKit; on the live https site it does not matter). Desktop Safari, an
  iPhone 15 and 320px were pictured. The page, its script, the hero loop,
  the flip, late pictures and the wordmark's arc all ran. One fault was
  found and mended: a mouse drag along a strip selected card words, since
  WebKit selects by `-webkit-user-select` alone (`prefixes.test.ts`,
  seen failing first; the drag specs then passed in WebKit). What it cannot
  tell: Playwright's WebKit screenshots paint no 3D (a card's mirrored back
  shows over its front in every picture, and a textbook flip card does the
  same), so the tiles' contrast, the picture's pixels and the look are not
  read in WebKit; `tree.ts` is Chromium's protocol; and Safari's Tab reaches
  only form fields unless the reader turns on "Press Tab to highlight each
  item" (or uses Option-Tab), so the keyboard specs fail there by design of
  the browser. Seen and left: WebKit fetches a `loading="lazy"` picture only
  near the window, sideways too, so on a phone a row's later cards are
  fetched as a swipe nears them, where Chromium fetches them at once.
- **Node.** This machine runs 23.4.0, which vitest 5.1.1 does not list
  and on which npm 10.9.2 needed `--legacy-peer-deps` to install it.
  Netlify builds on 22. Neither has been seen to matter.
- **The fonts have no metric-matched fallback** (`optimizedFallbacks` is
  off, since the build fails with it on), so text may shift as they
  arrive.
- **No real controller has been tried.** The stand-in proves the reading
  and the timing, not a device. The standard mapping is assumed (d-pad
  buttons 12 to 15, left stick axes 0 and 1, first button 0); a pad with
  another mapping is ignored. The owner is to try one.
- **No mutation gate.** Mutations are by hand, and reported.
- **Frame times were measured once, and are not a gate.** Headless, CPU
  slowed 4x, Save-Data, median of three runs, before the finishes (`3b51efe`)
  and after: a phone's strip scroll p95 24 then 27ms, none over 33ms; a desk's
  mouse sweep p95 33 then 32ms, 18 frames over 33ms then 10. Nothing times
  them again, and not after the tiles of round two (2026-11-24).
- **The tiles' contrast is measured on the darkest pixel under a box,
  at seven places of the light and two strengths of shine**, one card of
  each finish (ice on two), and not on every card or every place: a tile's
  colours do not depend on the picture, so the darkest is the tile's, but a
  light between the seven could be darker by a pixel. Gold's deep stop is
  7.2:1, the least, and a mix of colours in the tile that is darker than a
  token (a new layer) would be seen only by this measure. The ice is paler
  than the owner's mock (base `#c4cfdb` under an 80% overlay, not `#a9b5c3`
  under 72%), which the ink at 7:1 on a black shard needed; it is a lilac of
  the same weight since 2026-12-18 (`#d4c8ec`), when the owner had the cool
  greys of the ice and the reverse warmed to the pink page (the reverse is a
  pink pearl, its rainbow's mint and sky a blush and a lilac). A phone's sheet
  is pink and its colours are held by the one spec above, not by a picture.
  A card flipped while it is the one in focus is untested.
- **The cards were seen in Chromium alone.** A real phone, a real touch
  flip, Safari's and Firefox's video and autoplay, anchor positioning (the
  arrows' height; a browser without it has the 16 by 9), `@property`, and
  the tile's blends (`soft-light`, `screen`), `mask-composite`, `color-mix()`
  and the ice's filter are not seen elsewhere. The
  light on a tile moves through the CSSOM each frame and repaints gradients on
  up to a row of cards; frame times were not measured again after
  the tiles (the figures above are the round before), so a slow phone is untried. A screen reader hearing the
  flip, the face away being inert and the Pause button's name is a
  person's to try; the tree is read from Chromium's own. Forced colours as
  drawn are not pictured. When the cards' Pause button has focus and its
  card scrolls away, the button goes with the card in focus and focus drops
  to the page; nothing holds where it should go. A focused card at a desk's
  width is brought to its own start, which may move a row more than a
  reader expects; nothing pictures it.
- **The rows' bar is seen in Chromium alone.** That it stays at the top
  (`position: sticky`) and keeps what is jumped to or focused below it is
  held in Chromium; a phone's address bar hiding on a scroll, and a screen
  reader hearing `aria-current`, are not tried. Where the bar's links do not
  all fit (below about 1100px), a mouse with no sideways wheel reaches the
  later ones by Tab or as the rows go by, and not by the wheel or a drag
  (`drag.ts` drags the strips alone).
- **A phone's row shows one card and most of the next** (the owner asked,
  2026-12-06, that no cover be cropped and every picture be one height; the
  card's width, 60vw since 2026-12-18 and 56vw before, is Claude's choice to
  keep a whole 16 by 9 cover's lettering readable, and the owner's to change
  at `--card-width-phone`; the owner found a Pixel 7a's rows padded, so the
  gap between a phone's cards and the room under a strip are smaller and its
  titles 1.6rem). The mock tried 64vw, which leaves the next card under half
  showing, and `rows.spec` holds half. A phone's
  later cards in a row are past the lead a late picture is given and are
  fetched as a swipe nears them; `waiting.spec.ts` and `preview.spec.ts` take
  the strip to its end and back for that. No real phone was tried.
- **In a few bands of window width a row's cards are drawn a little
  narrower than the stylesheet's width,** by script alone (`trim`, up to
  about 30px at a 680px window), so that a card just fitting does not rest
  under an arrow. The bands are where a card's width sits at its clamp; the
  unit test sweeps every width from 341 to 2600 at a 17px root, and nothing
  tries another root size or a classic scrollbar there, though the sum reads
  the strip as drawn. A picture's `sizes` does not know the trim, so a
  trimmed card may fetch a file a little larger than it needs.

- **The wordmark's arc is seen in Chromium alone.** It needs `text-box`,
  `sibling-index()` and `abs()`; Firefox has no `sibling-index()` and draws
  the word straight, which nothing here sees. A letter's stretch is from its
  count and not its width, so each is stretched a little past the curve
  (`0.03`) for the ellipse to cut; a word of letters far wider or narrower
  than these could leave one short of it, and `wordmark.spec.ts` holds only
  this word. Forced colours are looked at once, not held.

- **The WebGPU check is stood in, not met.** No real browser without WebGPU
  (an Android phone without it, iOS below 26, Firefox on Android) has been
  tried; headless Chromium's own `null` adapter is what is real here, and the
  test default hides it. Whether a real `requestAdapter()` takes longer than
  3 s often enough to matter is not known (a slow answer says nothing). The
  eight were found from their code and run on 2026-11-26; a site that moves to
  or from WebGPU later is found by nothing. `webgpu.spec` passed once in
  Playwright's WebKit by hand, less its tree test (Chromium's protocol).

- **What each site needs is Claude's judgement** (2026-11-26), from opening
  each live site headless at a desk and on a touch phone, reading its own
  instructions and trying taps and drags, and, for the three that need more,
  reading their code: Pong's bat moves on arrow keys alone, Scratchy and
  Copper listen for mouse events alone. 37 say `[]`. Chess is the least sure
  (moves by tap were not seen; its board is small in portrait), and games
  were not played past their start screens. The survey is in
  `plans/needs.md`. Seven games (Artshape, Chopdrop, Coinpush, Heist, Nuclear
  Fishin', Ooergolf, Pushminer) need WebGPU and show only an error without
  it; no need says so yet. `any-pointer` on hybrids (an iPad with a trackpad,
  a Surface) and a phone with a Bluetooth keyboard are not tried: the front
  line is advice and Play is never taken away. The contrast of a front line is
  measured on touch in Chromium; the needs spec also passed once in
  Playwright's WebKit, by hand. On touch, cards moved forward may have been
  written `loading="lazy"` and load as they near the window.

- **The subdomain sites' cards are drafts** (2026-11-25): twenty-three of
  the ooer.com subdomains found by certificate transparency (crt.sh) and
  DNS, in four rows (Arcade, called Experiments since 2026-12-06, Generative art, Music, Tools for the web), less
  the blog, Speedlify, React Neon's docs and a Storybook, by the owner's
  choice. Their titles, descriptions and alt words are Claude's drafts for
  the owner to edit. Their pictures were screenshots of that day until
  2026-12-06, when every card took the owner's painted cover (1672 by 941,
  kept as WebP at quality 90; the alt words are Claude's, from each cover).
  The Forza tracker's cover is lettered Car Tracker. None has a loop. A
  subdomain made later is found by nothing here. A tool's link says "Play
  <title>", as every card's does.

- **Crack the Safe 2's card is a draft** (2026-12-23): the game is on GitHub
  Pages (`https://onion2k.github.io/cts/`, the repository `cts`), so the sweep
  of the ooer.com subdomains did not find it. Its description, alt words and
  `needs: []` are Claude's (the wheel and a swipe were tried on the live game;
  it was not played to the end), and its picture is a capture of the live game
  with its menu hidden, not one of the owner's painted covers. It has no loop.

- **Intrinsic Scroller's card is a draft** (2026-12-23): it too is on GitHub
  Pages (`https://onion2k.github.io/intrinsic/`, the repository `intrinsic`).
  Its row (Generative art), kind, description, alt words and `needs: []` are
  Claude's (the wheel, an arrow key and a swipe on an emulated phone each
  moved it a chapter or more), and its picture is a capture of its Tide
  chapter with its rail hidden, not a painted cover. It has no loop.

- **A scrollbar is only seen with flags.** Headless Chromium on this Mac
  draws none, so `rows.spec.ts` and `nojs.spec.ts` launch with
  `--disable-features=OverlayScrollbar` and without `--hide-scrollbars`;
  the look pictures draw none either way.
- **Only an arrow press is told to a screen reader.** The page's one
  polite live region (`data-rows-live`, in `index.astro`) is empty until a
  press has settled (`scrollend`), then holds the row's words; a wheel, a
  drag or a key on the strip is silent, and a browser with no `scrollend`
  is told at once, with where the press is going. The marks and arrows are
  not seen by any screen reader test here.

- **The ground is seen in Chromium alone.** Its clouds are as bright as
  large text at 4.5:1 allows, not the 7:1 small text would need, which is
  within the bar (AAA asks 4.5:1 of large text) but leaves less to spare. The drift needs scroll-driven animations (Chromium 115, Safari
  26; Firefox leaves the ground still), and a row's glow and the ground both
  need `:has()`. On a phone whose address bar hides on a scroll the `vh` the
  layers are sized by may leave a sliver at an end; no real phone was tried.
  Nothing times a scroll with the fixed layers behind it. The whole-page look
  pictures stretch the ground over a window as tall as the page, so they hold
  that it is drawn and not how it sits in a real window; the row pictures do.
  `keyboard.spec.ts`'s walk of the home page takes about 14 s, with the
  ground or without (measured both ways); it was cut off by the suite's 15 s
  under load, and has 45 s of its own since.

## Keeps

What `/ooer-design:polish` or a reader may question, kept on purpose.

- **Rows never stack, even at 320px** (the owner, 2026-11-23). WCAG 1.4.10
  (reflow, AA) asks that content at 320 CSS px not need scrolling in two
  directions; a row here scrolls sideways within itself inside a page that
  scrolls down. The owner chose the sideways rows, which are what make the
  site, over the stack that met it. The page itself never scrolls sideways.

- **One theme, a clean hot pink, with dark stickers on it** (the owner,
  2026-12-18: "a hot pink theme with 90s vibes", then "the main theme is
  still black", choosing mock A of `plans/pink-look/`, `plans/pink.md`; then,
  after research into well designed sites, the 90s details dropped for a
  cleaner look, with the boxed hero B, `plans/clean.md`). The page is hot pink
  (`--color-ground`) with a dark plum ink for its words, accent and rings.
  The feature's panel is the page's pink, as a card's back is, its title the
  plain ink; at a desk it is a box with a hard ink edge (`--size-hero-edge`)
  and a hard ink shadow (`--size-hero-shadow`), its Play button on a dark rose
  shadow (`--color-button-shadow`), and on a phone it runs on from the
  picture with neither. A card's faces, a row's arrows and the hero's button
  are stickers: `site.css` puts the `--color-sticker-*` colours in place of
  the page's five inside them, so they are drawn dark as the whole page was,
  and a card's tile takes the sticker ground as its ink. A sticker that is a
  control on the page is ringed in the dark. The rows' links are plain words
  in the header beside the wordmark. The home page's ground is one even pink,
  and each row glows faintly. Polished the same day (`plans/polish.md`): one
  sticky header, a crisp hero edge, no clouds, quieter card labels, round
  arrows, the name in the footer. Tried and taken out the same day: pennants and a Memphis
  cluster in the header, a chrome wordmark and a chrome hero title, a striped
  bar before each row title, a synthwave sun and grid floor, a plum-black
  page, and the 90s details (cyan, yellow, white and violet pop colours in
  hard shadows, a turning rainbow border, a header rule and a footer band;
  stars; halftone dots). Before that the look was a dark cinema listing
  (`plans/first-site-look/`), with a deep space ground from 2026-12-06.
- **The space colours and the glows are outside the look's five.** They are
  decoration behind the page and say nothing; the glows are each row's own
  covers', worked out at build, and are not tokens, as the waiting colours
  are not. `--color-page-mark` was lightened (`#5f7469` to `#c4cec8`) so a
  mark is 3:1 on every cloud; it is told from the current page's by its
  thickness as well as its colour.
- **`--color-text` is a warm off-white.** The scanner reads it as a cream.
  It is the ink on a dark ground and never a ground itself.
- **The waiting colours are not tokens.** They are each picture's own,
  worked out at build, carry no words and no meaning, and are mixed with
  the panel token by `--share-waiting` so they stay inside the dark look.
- **Rounded cards** (the owner, 2026-12-18): `--radius-card` and
  `--radius-picture`. Large rounded corners are a default the house rules
  list as a tell; here they are a trading card's, which the cards are.
- **No print styles.** Preflight asks for them, and the page is not one to
  print.
- **Light tiles with pink backs** (the owner, 2026-11-24, and the backs
  2026-12-18). Every card's front is a light tile in its finish with dark
  words, so that the finishes pop and the picture and its loop are left alone,
  with nothing laid over them; its back, at a desk and in a phone's sheet, is
  the page's hot pink with the page's ink. Held to the same bar: every word on
  a tile or a back is 7:1 and a back's edges and rings 3:1, as drawn.
- **The foil has more colours than the look's five** (`--color-foil-*`), on
  every card. They are decoration and say nothing by themselves: a finish
  changes no word, and "Top pick" says it in words, replacing Play now in a
  best card's label. The ladder (the top picks holo; gold, galaxy and ice by
  list; reverse for the rest) is the owner's, set on 2026-11-24 after the
  mocks.
- **The cards' Pause is a small, quiet mark** with its name hidden in it,
  where the hero's is a word: a small disc in a clear 44px target (the
  owner, 2026-11-23: a square button was big and in the way). It is kept,
  and not taken away, because card loops start by themselves and run past
  five seconds, which WCAG 2.2.2 (level A) asks a way to pause; the owner
  was told so and chose the small mark over removing it.

## How a change lands

- **Merge style:** a merge commit.
- **What an agent may do without asking:** commit locally. Pushing,
  opening a PR, merging and tagging are each asked for, each time. These
  are the kit's defaults, taken until the owner says otherwise.
- **Stale after:** 30 days.
- The remote is `https://github.com/onion2k/flix.git`. Netlify builds
  `main`, so a push there is a public deploy.
