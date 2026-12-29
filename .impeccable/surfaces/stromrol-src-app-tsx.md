---
version: 1
slug: "stromrol-src-app-tsx"
primary_target: "StromRol/src/App.tsx"
related_targets: []
---

Scope: single-page web app (React 19 + MUI 7 + Vite), four tabs in one route. Visitor mode: Operate — the visitor comes to fill in a character sheet, not to browse.

Audience: Spanish-speaking players of Strom, an indie RPG made in Marbella in 1996 and still played in the same room. Primary scene is a phone held in one hand at the table, secondary is a laptop at home.

Job: choose Raza → Clase → Nacionalidad → Origen, roll the dice the sheet demands, and read the derived abilities without doing the arithmetic by hand.

Action: tap a drawn die to roll a value, then tap "Calcular habilidades".

Proof and content: the real JSON catalogs (Razas, Clases, Nacionalidad, Origen, Exitos, hechizos), the d100 nationality and origin tables, and the derived-ability formulas. All of it already exists; the redesign reshapes how it is read and operated, never what it says.

Constraints, from the user: JSON data, Spanish terminology with its accents, the dice flow (manual entry, per-attribute roll, auto-roll) and the external SIS link must survive untouched. Mobile-first. A second dark theme is a failure — this world is light.

Chosen direction: La Ficha del Cuaderno — a squared-notebook sheet printed on warm paper. The form is printed; the values the player rolls are entered in ballpoint ink; a value that a class limit clamps is corrected in red over white-out.

Memorable moment: the roll-to-ink gesture. Every characteristic carries its formula in print (5D6) and its value in ballpoint script, and when the class limit clamps it the printed number is struck through in red with the corrected one written over it, so a constraint reads as a visible correction rather than a silent change.

Unresolved: the exact rhythm of the printed rules on a 390px screen; whether the Compendio keeps a two-column reference treatment or stays single-column on mobile.

## Direction contract

THESIS: A character sheet is a form the player fills in by hand, not a dashboard they configure. This world rejects the dark-fantasy dashboard outright — the page is a printed sheet on squared paper, warm and daylight-lit, and the only ink on it is the player's own.

OWN-WORLD: Squared notebook paper as the ground (5mm blue rule grid on warm off-white), printed form furniture in graphite small caps, the player's entries in ballpoint script, white-out with a red strike-through for corrections, one red correction pen as the only accent. Controls are printed form elements: ruled answer boxes, an outlined square die, lettered step labels in the margin.

STORY: Before scrolling, the visitor knows they are filling in a character sheet. They pick race, class, nationality and origin, roll each value, and watch the derived abilities appear in the ruled boxes underneath, with any limit the class imposes visible as a correction on the page.

FIRST VIEWPORT: The sheet header carries the wordmark as a printed form title on the left and the four sections as printed tabs on the right, under one ink rule. Below, the first viewport is the form itself: "1 · Raza" as a printed step label in the left margin, a ruled answer box holding the selected name in ballpoint, a small drawn die at the right of the box that rolls it, and that race's formulas printed in grey under the box. The next step is visible below the fold, so the visitor reads a sequence, not a single field.

FORM: La Ficha del Cuaderno (cuaderno de cuadros y bolígrafo Bic de 1996), position 1 of the grounded list. SEED REFERENCE: seed:bedabb119bdbf772

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
