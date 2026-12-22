# Design: scrapbook

Ransom-note lettering, punk zine, neo-brutalism: clashing fonts, tilted blocks, 3–4px outlines, hard shadows with
no blur, tape strips, stickers, a faint 28px grid. Loud on purpose, but body text stays readable. The look and
behaviour are inspired by debz.in; all code, copy and drawings here are our own.

## Tokens (`src/styles/tokens.css`)
- Accents `--a1` main, `--a2` hot, `--a3` deep, `--a4` warm; surfaces `--bg`, `--panel`, `--cream`; hard shadow `--drop`.
- Text on `--a1`, `--a2`, `--a4` is `--black`; text on `--a3` is white. Never use an accent as small text directly:
  use `--link` or `--hot-text`, which pass WCAG AA in both themes. `--muted` is the quiet text colour.
- `--card-amber` and `--card-pink` keep the amber and pink gallery cards the same hue in both themes.
- Fonts: `--huge` Anton, `--marker` Permanent Marker, `--mono` Space Mono (body), `--serif` Times stack.
- One phone breakpoint: `max-width: 760px`. The floating edge glyphs need 1000px, or they would sit on the text.

## Code
| Where | What |
|---|---|
| `src/components/scrapbook/` | Home sections. Server components except `ThemeButton`, `RoleRotator`, `SentinelToggle`, `ScrapbookMotion`. |
| `scrapbook/motion/start.ts` | Wires the scroll listener, resize, fonts and clean-up. |
| `scrapbook/motion/sections.ts` | Progress bar, current nav link, hero exit, feature rotation, word-by-word and receipt steps, reveals. |
| `scrapbook/motion/gallery.ts` | Gallery modes: `pin` (≥761px wide and ≥640px tall), `deck` (phones), `grid` (everything else). |
| `scrapbook/motion/loop.ts` | The one animation loop: marquees, glyphs, card float, cursor. Pauses in hidden tabs. |
| `scrapbook/motion/pointer.ts` | Mouse only: label, tile repel, 3D tilts, magnets, trail, click burst. |
| `src/styles/` | `tokens`, `nav` (all pages); `scrapbook`, `work`, `cards`, `contact`, `cursor` (home only). |
| `src/lib/theme.ts` | Script that applies the saved theme before first paint and adds the `js` class. |

## Rules
- Hide something for an animation only under `.js:not(.no-anim)` and `prefers-reduced-motion: no-preference`.
  `no-anim` is added after 5 s if the motion script never starts.
- Tilts use the `rotate` property and pushes use `translate`, so they never overwrite a scroll `transform`.
- Split text keeps one readable `.sr-only` copy; the pieces are `aria-hidden`.
- All copy is in `content/data.ts`. The receipt only shows while its project is the featured one.
- `/quick/` and case studies share tokens, fonts, nav and theme, but have no scroll or pointer effects.
