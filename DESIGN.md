---
name: StromRol — La Ficha del Cuaderno
description: Generador de fichas de personaje de Strom sobre una hoja de cuaderno de cuadros impresa en papel cálido.
colors:
  mesa: "#e4e0d4"
  papel: "#f3f1e9"
  ficha: "#fbfaf6"
  ficha-2: "#f7f5ee"
  rejilla: "#b9c6d6"
  tinta: "#1b2b4a"
  tinta-oscura: "#12203a"
  grafito: "#5a5a55"
  grafito-claro: "#8a8a82"
  rojo: "#c0453b"
  dado-raza: "#1b2b4a"
  dado-clase: "#4f6b3a"
  dado-nacion: "#8a5f1d"
  dado-total: "#3a3a36"
typography:
  display:
    fontFamily: "Karla, Segoe UI, sans-serif"
    fontSize: "clamp(1.25rem, 4vw, 1.7rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Karla, Segoe UI, sans-serif"
    fontSize: "clamp(1.1rem, 3.5vw, 1.4rem)"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.01em"
  title:
    fontFamily: "Karla, Segoe UI, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.06em"
  body:
    fontFamily: "Karla, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Karla, Segoe UI, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.1em"
  manuscrito:
    fontFamily: "Kalam, Karla, cursive"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  hoja: "14px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "22px"
  xl: "34px"
components:
  campo-impreso:
    backgroundColor: "{colors.ficha}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "7px 6px"
  campo-impreso-enfocado:
    backgroundColor: "{colors.ficha}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "7px 6px"
  hoja:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.hoja}"
    padding: "clamp(16px, 3.5vw, 34px)"
  dado-boton:
    backgroundColor: "{colors.ficha}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    size: "42px"
  tirada-manuscrita:
    backgroundColor: "{colors.ficha}"
    textColor: "{colors.tinta}"
    rounded: "0px"
    padding: "7px 6px"
  tirada-corregida:
    backgroundColor: "{colors.ficha}"
    textColor: "{colors.rojo}"
    rounded: "0px"
    padding: "7px 6px"
---

# Design System: StromRol — La Ficha del Cuaderno

## Overview

**Creative North Star: "La Ficha del Cuaderno"** — a character sheet the player fills in by hand, not a dashboard they configure.

This world rejects the dark-fantasy dashboard outright. The page is a printed sheet on squared paper, warm and daylight-lit, and the only ink on it is the player's own. Everything the system draws — labels, formulas, tabs, boxes — is *printed*: graphite small caps, ruled answer boxes, lettered step labels in the margin. Everything the player adds — the numbers they roll — is *handwritten*: ballpoint script in Kalam, sitting in the boxes the form left for them.

**Key Characteristics:**

- **Printed vs. written.** Two typographic voices with two jobs. Karla is the printer; Kalam is the player. Nothing in the chrome pretends to be handwriting, and nothing the player writes pretends to be printed.
- **One red pen.** The only accent in the entire system is the correction pen (`#C0453b`). It appears exactly once in a flow: where a class limit clamps a value that the player rolled.
- **The form is furniture, not chrome.** Steps are numbered in the left margin (`1 · Raza`), answers live in ruled boxes, and the rules the player needs are printed in grey underneath the box they apply to.
- **Daylight, always.** Light mode is the world. There is no dark theme to fall back to; the paper is the paper.

**Anti-reference.** A dark-fantasy dashboard with glowing panels, a modal-per-step wizard, or a data table of live-updating stats. StromRol is a form you fill in during a game, one-handed, on a phone, in a room with people talking.

## Colors

| Token | Hex | Role |
| --- | --- | --- |
| `mesa` | `#e4e0d4` | The table the sheet lies on. Warm grey, the only large flat plane. |
| `papel` | `#f3f1e9` | The sheet body. Carries the 5 mm blue rule grid. |
| `ficha` | `#fbfaf6` | Raised paper: form boxes, inputs, cards. One step lighter than the sheet. |
| `ficha-2` | `#f7f5ee` | Table header bands and other printed strips. |
| `rejilla` | `#b9c6d6` | The printed rule grid at 19 px pitch. Never used as an accent. |
| `tinta` | `#1b2b4a` | Ballpoint ink. Body text, borders, the primary action. |
| `grafito` | `#5a5a55` | Graphite. Labels, secondary text, printed notes. |
| `grafito-claro` | `#8a8a82` | Placeholders and the faintest printed rules. |
| `rojo` | `#c0453b` | The correction pen. Reserved. |

**The One Accent Rule.** `rojo` is not a palette colour, it is a pen. It marks exactly one event: a value the player wrote that the class limit overrode. It never decorates a heading, a tab, a badge, a hover, or a focus ring. If red is not telling the player "this number was corrected", it does not appear.

**The Graphite Rule.** Anything the *system* says is graphite or ink; anything the *player* wrote is ink. The printed rules under each box are `grafito-claro` at small size — they are reference material, not content.

**The Dice Origin Rule.** The four semantic dice tints (`dado-raza`, `dado-clase`, `dado-nacion`, `dado-total`) are the only multi-colour system. They are desaturated earth tones — ink blue, moss green, ochre, charcoal — chosen to read as four inks in a printed legend, not as four status colours. `dado-total` is bold because it is the number that counts.

## Typography

Two families, two jobs, and they never swap.

- **Karla** — the printer. Every label, tab, heading, table cell, and body paragraph. `font-weight: 700` for labels; `400` for prose.
- **Kalam** — the player. Only in the roll inputs and the struck original. It is a real handwriting face; values set in Kalam read as entered by a hand.

**Hierarchy.** Display (`clamp(1.25rem, 4vw, 1.7rem)`) is the section title on the sheet. Headline (`clamp(1.1rem, 3.5vw, 1.4rem)`) is a card or block title. Title (`0.85rem`, tracked `0.06em`, uppercase) is a field label. Label (`0.78rem`, tracked `0.1em`, uppercase) is a printed table header or step name. Body is `1rem` at `1.6`.

**The Tracking Rule.** Uppercase printed text is tracked `0.06em`–`0.16em` and never below `0.78rem`. It is set like a form field caption, not like a headline.

**The Hand Rule.** Kalam never appears in a heading, a label, or a button. If a number is the player's, it is Kalam; if a word is the printer's, it is Karla.

## Layout

The sheet is centred on the table, `max-width: 860px`, with the ruled grid painted behind it. Cards that carry their own reference material (STROM, Compendio) widen to `min(98vw, 1140px)` — the sheet gets wider only when the printed content on it is wide.

**Form steps.** Each step is a grid: `92px 1fr` at `≥620px` (lettered label in the left margin, answer box to the right), collapsing to a single column below that. The step label is `1 · Raza`; the answer box holds the Select and the die button; the printed formula strip sits under the box in `grafito-claro`.

**Breakpoints.**

| Width | Behaviour |
| --- | --- |
| `< 450px` | Compendio filters run two columns; the search field spans both. |
| `450–599px` | Compendio filters three-up. |
| `600–767px` | Step labels move into the left margin (`92px 1fr`). |
| `768–899px` | Race info grids go multi-column. |
| `900px+` | Printed tabs replace the bottom bar; the sheet loses its mobile bottom padding. |
| `901px+` | Topbar tab labels hide below `1100px` so the five tabs still fit. |

**The Sheet Rule.** The sheet is the page. It never scrolls horizontally (`overflow-x: hidden`), and no child may exceed the viewport width. Wide printed tables scroll *inside* their own wrapper (`overflow-x: auto`), never the page.

## Elevation & Depth

Print has almost no depth. The only lift is the sheet leaving the table.

- `--sr-sombra-ficha` — `0 1px 2px rgba(27,43,74,.06), 0 8px 24px rgba(27,43,74,.07)`. Ambient, low, and warm-tinted by the ink, never black. It belongs to the sheet and the cards.
- `--sr-sombra-barra` — `0 1px 0 rgba(27,43,74,.1), 0 6px 18px rgba(27,43,74,.08)`. The bottom nav bar on mobile.

**The Flat Rule.** Nothing gets a hard offset shadow or a zero-blur glow. Buttons and chips get no shadow at all — a printed form element does not float. Depth comes from the paper tone difference between `mesa`, `papel`, `ficha`, and `ficha-2`, plus a 1 px ink border.

## Shapes

**The Paper Rule.** Radii are small and never fully round on form elements. Two families, never mixed:

- **Mobiliario de formulario** (`2px`) — MUI inputs, selects, buttons, chips. Flat paper furniture: `2px` on form controls, `6px` on dice buttons.
- **Superficies de papel** (`12–14px`) — cards (`12px`), the sheet, the table wrapper (`14px`). These are sheets of paper, not widgets.

**`0px`** — printed rules, underlines on the roll inputs, the tab underline. A line is a line.
**`50%`** — only the round stamp used for the podium position on the Éxitos tab, which is deliberately a rubber stamp and not a form element.

**The Border Rule.** Borders are ink at low alpha (`rgba(27,43,74,.18)` standard, `.42` for the strong rule under a roll input) — printed rules, not plastic outlines. Focus and the active tab use full `tinta`.

## Components

### Fields (`.ficha-campo`)

A printed form field: `ficha` background, 1 px `.22`-alpha ink border, `6px` radius. Focused, the border thickens to 2 px in `tinta`. The Select's chevron is ink.

### Roll inputs (`.ficha-resultado-input`)

The number the player writes. Kalam, `1.15rem`, centred, `62px` wide, no border on any side except a `1.5px` bottom rule in `--sr-borde-fuerte` — an underlined answer, not a boxed one. On focus the bottom rule turns `rojo`. On a roll, the value animates in as ink (`sr-tinta`: clip-path reveal with a brief blur).

### The die button (`.ficha-dado-btn`)

A square outlined die with a MUI `CasinoIcon` in ink. `42px`, `6px` radius, `ficha` background. Hover deepens the border and warms the icon to `rojo`.

### Step label (`.ficha-paso`)

The lettered margin label: number in `tinta`, name in uppercase Karla `0.78rem` tracked `0.1em`, `grafito`.

### Printed notes (`.ficha-campo-sub`)

The rules the player needs, printed under the box they apply to: `grafito-claro`, `0.82rem`. One line, joined with `·`.

### The results sheet (`.ficha-hoja`)

Calculated results use real notebook sheets rather than dashboard cards. A sheet gets a small uppercase title in `tinta`, one or two large handwritten values for life and mental health, and optional printed groups underneath.

- **PV and SM** sit in `.ficha-cifras`, a two-column grid that collapses to one column. Their values use Kalam at `clamp(2.1rem, 7vw, 2.7rem)`, with an underlined answer rule.
- **Rows** use `.ficha-renglones`: printed Karla labels, a dotted leader, and a handwritten Kalam value. The grid uses 240 px minimum columns and collapses naturally below it.
- **Sheet titles** use Karla `0.82rem`, tracked `0.14em`, in `tinta` (contrast 13.5:1). Group titles use Karla `0.72rem`, tracked `0.12em`, in `grafito` (contrast 6.64:1).
- **Combat and total bonuses** use the same sheet and row language. The sheet is the container; values are not chips.

### The correction (`.ficha-correccion`)

The signature component — a strike-through corrected by hand, in four layers inside the roll box (62 px wide):

1. **The original** (`.ficha-correccion-original`) — the player's own graphite ink (`--sr-grafito`), Kalam `0.86rem`, anchored `left: 3px` and `bottom: 6px`.
2. **The strike** (`.ficha-correccion::after`) — a `1.5px` `--sr-rojo` rule, `24px` wide from the left, at `bottom: 12px`. It crosses the original and stops before the corrected figure.
3. **The corrector** (`.ficha-correccion::before`) — a translucent cream patch across the box (`top: 16%`, `bottom: 14%`) that preserves the trace of the old ink.
4. **The corrected value** — painted by the roll input itself (`.ficha-resultado-input.es-corregida`) in `--sr-rojo`, Kalam `1.5rem`, right-aligned with `4px` right padding. Its cream halo (`text-shadow` in `--sr-corrector`) lifts it over the strike.

Three-digit originals get `.largo` (`0.72rem`, tighter letter spacing) so the original and corrected figure remain separate. The zone keeps `62 × 44px` at 1x and below; a `title` and an extended `aria-label` carry the explanation for assistive tech.

### Tabs and navigation

Desktop: printed tabs in the topbar right — uppercase, tracked, with a `2px` `rojo` bottom rule on the active one. Mobile: a fixed bottom bar (`BottomNavigation`) with the five destinations, the active label in `tinta`. The external SIS link is styled differently from the internal tabs so it reads as leaving the sheet.

### Cards

`ficha` background, 1 px ink border at `.14`, `--sr-sombra-ficha`, `14px` radius. Card titles use the Headline scale.

## Do's and Don'ts

**Do:**

- Set printed furniture in Karla and player-entered values in Kalam.
- Keep `rojo` for corrections only.
- Print the rules the player needs directly under the box they apply to.
- Keep every element inside the viewport width; let wide tables scroll inside their own wrapper.
- Keep the sheet centred and narrow; widen only for genuinely wide printed content.
- Give the mobile sheet its own bottom padding so the fixed nav never covers the last step.

**Don't:**

- Don't introduce a second accent colour.
- Don't add a dark theme.
- Don't set body text in Kalam, and don't set labels in a handwriting face.
- Don't put a number in a heading.
- Don't animate anything except the roll entering as ink and the strike-through being drawn.
- Don't use emoji or unicode glyphs as icons — MUI icons and CSS-drawn marks only.
- Don't add glassmorphism, blur, or gradients.
- Don't renumber the steps: `1 · Raza → 2 · Clase → 3 · Nacionalidad → 4 · Origen` is the real order of play.
