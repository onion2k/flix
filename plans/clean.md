# A clean hot pink

State: built 2026-12-18, Claude, at the owner's ask, after research into well
designed sites (Poki, neal.fun, itch.io, Poolsuite, Playdate, Steam,
Nintendo, Bruno Simon, Experiments with Google) and the owner's note that a
Pixel 7a's rows had "quite a lot of padding around the cards". The owner
asked what would change if the 90s idea were dropped, liked the answer, and
chose from mocks (in this session's scratchpad, not kept): the phone layout
as mocked ("the mobile looks is better now") and, at a desk, hero B, the
boxed panel with a hard ink edge and shadow ("Definitely B"), over a fade
into the page. Not yet seen live by the owner.

## What changed

- [x] Out: the four pop colours (cyan, yellow, white, violet) and every hard
      shadow in them, the feature panel's turning rainbow border
      (`@property --spin`), its chrome title, the header's cyan rule, the
      wordmark's cyan shadow, the white shadows under the row and page
      titles, the footer's striped band (now a plain rule), the halftone dots
      and the stars (`public/stars.svg` and `tools/stars.mjs` deleted). The
      pink, the ink, the stickers, the finishes, the clouds and the glows
      stay.
- [x] Hero B at a desk: the pink panel boxed in a 4px ink edge with a 12px
      hard ink shadow, its title the plain ink, its Play button on a 5px dark
      rose shadow. On a phone the panel runs on from the picture with no edge
      or shadow.
- [x] The rows' links are a slim bar that stays at the top of the window:
      plain words on the pink over a faint rule, the current row underlined
      in the ink and marked `aria-current="location"` by `src/scripts/jump.ts`
      from `currentRow` (`src/catalogue/jumping.ts`). At a desk the links
      wrap, so a mouse reaches each; on a phone they are one line swiped
      along, and the script brings the current link, and one Tab reaches,
      wholly in. The page's scroll padding is the bar's height
      (`--jump-height`), so nothing scrolled to or focused is under it (WCAG
      2.4.11 and 2.4.12). With script off the bar is the same, marking none.
- [x] A phone's rows sit closer: cards 60vw (from 56vw; the mock's 64vw left
      the next card under half showing), half the gap between them, less room
      under a strip, titles 1.6rem.
- [x] A front's needs and WebGPU words are a small dark badge on the top left
      of its picture, short on the front ("Won't run in this browser",
      `WEBGPU_BADGE`) and whole on the back, so a row's fronts are one height.
      This is the one thing laid over a picture, against the earlier keep,
      by the owner's choice of the mock.

## Checks

- [x] `currentRow` unit tests (none till stuck, the line and a pixel either
      way, the foot, a whole scroll); a mutation that drops the stuck rule
      fails them.
- [x] `jump.spec.ts` at 1440 and 390 and with script off; seen failing with
      the bar not sticky, with the scroll margin not counted and with the
      stuck rule gone. `keyboard.spec.ts` at 390 failed with a focused link
      not brought into the bar.
- [x] The WebGPU badge lies within its picture's frame (`webgpu.spec.ts`;
      seen failing with the badge in flow), and both badges are the sticker's
      light words, 7:1 or better against the lightest pixel under them, at
      rest and full shine (`contrast.spec.ts`).
- [x] The ground spec: the stars' and dots' layers draw nothing, the clouds
      alone drift. The minifier folded the clouds' scroll timeline into
      their shorthand once their two rules shared a selector; the timeline
      rule has one of its own.
- [x] Looked at headless at 1440, 412 and 320. At 320 a badge wraps to two
      lines.
- [x] Look and weight baselines written again; one request fewer.

## Not done

- No real Pixel 7a or other phone tried; the owner's note is answered by
  the mock and the emulated widths.
- A card with both a needs badge and a WebGPU badge stacks the second below
  a one-line first; no card has both today, and a wrapped first would
  overlap.
- View Transitions between a row link and its row were suggested and not
  built.
