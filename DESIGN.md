---
name: Kilnwood Ceramics (ShopDesk demo)
description: A warm, quiet, serif-led storefront and case study on stoneware-toned paper.
colors:
  ground: "#f3f0ea"
  surface: "#eae5dc"
  card: "#fbfaf7"
  ink: "#1e1c19"
  ink-muted: "#5e5850"
  line: "#dad3c7"
  field-line: "#8e877c"
  on-ink: "#f7f4ee"
  ok: "#3d6a50"
  warn: "#8a5a1f"
  danger: "#a3362a"
  ground-dark: "#171614"
  surface-dark: "#22201d"
  card-dark: "#1d1b19"
  ink-dark: "#efebe3"
  ink-muted-dark: "#aaa397"
  line-dark: "#35322d"
  field-line-dark: "#6f685e"
  on-ink-dark: "#1a1917"
  ok-dark: "#8cc3a2"
  warn-dark: "#e2b27a"
  danger-dark: "#f0948a"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.5rem + 4vw, 4rem)"
    fontWeight: 300
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(2rem, 1.4rem + 2.2vw, 2.75rem)"
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.875rem"
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.2
  lead:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1
  caption:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  sm: "8px"
  field: "10px"
  md: "16px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 4.5rem)"
  page-top: "4.5rem"
  section: "6rem"
  section-lg: "7rem"
  stack: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 1.75rem"
    height: "3.25rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 1.75rem"
    height: "3.25rem"
  button-sm:
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.25rem"
  badge:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "0 0.625rem"
    height: "1.5rem"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.md}"
    padding: "1.5rem 1.75rem"
  field:
    backgroundColor: "{colors.card}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.field}"
    padding: "0 0.875rem"
    height: "2.75rem"
  tabs:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "4px"
  tab-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 1.125rem"
    height: "2.25rem"
  bubble-assistant:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.6875rem 0.9375rem"
  bubble-customer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.6875rem 0.9375rem"
---

# Design System: Kilnwood Ceramics (ShopDesk demo)

## Overview

**Creative North Star: "The Studio Shelf"**

The system reads like a potter's shelf in morning light: warm unglazed paper behind everything, one near-black ink for text and action, and large light-weight serif headlines that carry the voice. Product photography supplies nearly all the color. The interface itself stays in a narrow band of warm greys so the glazes in the photos read as the only saturated thing on the page.

Density is low and the rhythm is slow. Sections are separated by generous vertical space (6rem to 7rem) and hairline rules instead of colored bands or stacked cards. The same vocabulary carries the storefront, the account and admin screens, and the long-form case study, so the audit story sits inside the shop instead of beside it. Light is the primary theme; the dark theme is a faithful warm-charcoal inversion of the same roles, with status colors lifted for contrast.

The direction follows the owner's chosen reference (a warm, quiet, serif-led one-page site). No catalog world was seeded.

**Key Characteristics:**
- Warm off-white ground, near-black ink, no brand hue in the chrome.
- Serif display at weight 300 with tight negative tracking; grotesk for everything functional.
- Pill buttons and badges, 16px rounded media and containers, 1px warm hairlines.
- Depth only on the primary action and the floating chat; everything else is flat.
- Motion is short, eased out, and fully removed under reduced motion.

## Colors

A single warm grey family (hue near 80 in OKLCH, chroma under 0.02) with ink as the only strong value, plus three muted status colors.

### Primary
- **Kiln Ink** (ink): Body text, headings, the filled primary button, the customer chat bubble, the focus ring, selection, caret and accent-color for native controls. In dark mode it flips to **Bone** (ink-dark) and the filled elements become light pills on charcoal.
- **Slip White** (on-ink): Text on filled ink surfaces. Its dark counterpart (on-ink-dark) is near-black.

### Neutral
- **Unglazed Paper** (ground): Page background, chat panel background, inline table fields. Dark: **Smoked Clay** (ground-dark).
- **Bisque** (surface): Photo placeholders, the tabs track, table header row, the chat exchange well, inline code background, icon-button hover.
- **Porcelain** (card): Cards, the facts list, table wrapper, badges, assistant bubbles, form fields and the chat input bar.
- **Ash Muted** (ink-muted): Secondary text, ledes, nav links at rest, table headers, inactive tabs, finding numbers.
- **Kiln Line** (line): Every hairline divider and container border, and the outline button border at rest.
- **Field Line** (field-line): Borders on text inputs and selects only, darker than line so fields meet non-text contrast.

### Tertiary
- **Celadon Green** (ok): In stock, passing tests, positive order states.
- **Iron Ochre** (warn): Low stock, medium severity, pending states.
- **Oxide Red** (danger): Sold out, failing tests, high severity, errors.

Each status color appears as text plus a 6px dot inside a neutral badge, never as a filled background.

### Named Rules
**The Photos Carry the Color Rule.** The chrome stays warm grey and ink. No fill, gradient or tinted section introduces a hue; saturation comes from product photography and the three status colors only.

**The Tinted Neutral Rule.** Every neutral leans warm (hue near 80). Pure greys and cool blacks do not appear, in either theme.

## Typography

**Display Font:** Source Serif 4 (with Georgia, serif), loaded at weights 300 and 400 with optical sizing
**Body Font:** Hanken Grotesk (with system-ui, sans-serif), loaded at 400, 500 and 600
**Label/Mono Font:** ui-monospace stack, used only for inline code and the diff block

**Character:** A light, slightly literary serif sets the mood at large sizes, and a plain, open grotesk handles every control, number and paragraph so the interface never feels precious.

### Hierarchy
- **Display** (300, clamp 2.5rem to 4rem, 1.05, -0.025em): One per page, the storefront hero and the case study hero. Capped near 13 to 15ch.
- **Headline** (300, clamp 2rem to 2.75rem, 1.1, -0.02em): Page titles, the collection heading, auth form titles, the closing call to action.
- **Headline Small** (300, 1.875rem, 1.15, -0.015em): Case study section headings in the left column.
- **Title** (serif 400, 1.3125rem, 1.2): Order numbers, promise headings, the chat panel title, finding numbers.
- **Lead** (grotesk 400, 1.3125rem, 1.45, muted): Hero and call-to-action paragraphs, 44 to 48ch.
- **Body** (400, 1.0625rem, 1.5): Default text; product names and finding titles use it at weight 500.
- **Body Small** (400, 0.9375rem, 1.5): Ledes, descriptions, table cells, chat bubbles, nav. Ledes cap at 60ch, finding bodies at 62ch.
- **Label** (500, 0.9375rem, line-height 1): Buttons and tabs.
- **Caption** (400 or 500, 0.8125rem): Badges, stock lines, table headers, metadata, footer.

### Named Rules
**The Light Serif Rule.** Serif headings stay at weight 300 (400 only at title size) with negative tracking. Bold serif does not exist in this system.

**The Tabular Money Rule.** Prices, totals and order metadata use tabular numerals.

## Layout

Full-bleed pages with a fluid side gutter (clamp 1.25rem to 4.5rem) rather than a centered fixed container; reading widths are held by ch caps on text instead. The header is a three-column grid (brand, centered nav, account) at 1.75rem vertical padding. Standard pages open with 4.5rem top padding and close with 7rem.

Vertical rhythm is generous: case study sections use 6rem padding separated by a top hairline, the storefront collection head opens at 7rem, and the closing call to action at 7rem. The case study uses a two-column section grid (20rem label column, flexible content) with a 4.5rem gap; its hero splits 1.25fr to 1fr.

The product grid auto-fills columns of at least 15rem with a 3rem row gap and 1.5rem column gap. Promise columns auto-fit at 16rem minimum.

At 860px and below, the header nav moves to its own scrolling row and every two-column case study grid collapses to one column with a 2rem gap. At 600px and below, the product grid locks to two columns with tighter gaps, product name and price stack, the hero padding shrinks, and the tabs track scrolls horizontally.

### Named Rules
**The Hairline Section Rule.** Major sections are divided by a 1px line-colored top border and space, never by a background band or card.

## Elevation & Depth

The system is flat by default and uses tonal layering (ground, surface, card) for grouping. Shadows are reserved for two things: the filled primary action and the floating chat. Shadows are long, soft and offset downward with negative spread, so they read as an object resting on paper rather than a glow.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 10px 24px -10px rgba(30, 28, 25, 0.55)`): Filled primary buttons at rest.
- **Lift Hover** (`box-shadow: 0 14px 28px -12px rgba(30, 28, 25, 0.6)`): Primary button hover on fine pointers, paired with a 1px rise; the chat toggle wears a near-identical value at rest.
- **Panel** (`box-shadow: 0 30px 60px -24px rgba(30, 28, 25, 0.35), 0 2px 6px rgba(30, 28, 25, 0.06)`): The open chat panel only.
- **Tab Nub** (`box-shadow: 0 1px 3px rgba(30, 28, 25, 0.12)`): The active segment inside the tabs track.

Dark mode redefines lift and panel with black shadows; the panel adds a faint 1px light ring.

### Named Rules
**The Only the Action Lifts Rule.** Outline buttons, cards, badges and photos carry no shadow. If something casts a shadow, it is the thing to press, the chat floating above the page, or the 1px nub under the active tab.

## Shapes

Three corner families. Pills (999px) for every button, badge, tab and the chat input. Soft 16px corners for photos, cards, tables, the facts list, the diff block and the exchange well. Small 8px to 10px corners for form fields and order thumbnails. The chat panel uses 20px. Chat bubbles use 16px with one 5px corner on the speaker's side (bottom left for the assistant, bottom right for the customer). Borders are always 1px; there are no heavy strokes and no clipping shapes beyond rounded rectangles.

## Components

### Buttons
Calm, heavy pills that feel pressed into the page.
- **Shape:** Full pill (999px), 3.25rem tall, 1.75rem side padding.
- **Primary:** Ink fill, on-ink text, 1px ink border, Label type, Lift shadow.
- **Hover / Focus:** On fine pointers the primary rises 1px and deepens its shadow over 0.2s on the ease-out curve. Focus is the global 2px ink outline at 3px offset. Disabled drops to 40% opacity with no shadow.
- **Outline:** Transparent, ink text, line-colored border that darkens to ink on hover, no shadow. Used for the secondary action and account controls.
- **Small:** 2.25rem tall, 1rem padding, Caption size. Used in the header and the chat send button.

### Chips
- **Style:** Status badges are 1.5rem pills on card with a line border, Caption at weight 500, led by a 6px dot.
- **State:** ok, warn and danger tint both text and dot; the neutral badge keeps ink text and a muted dot.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** card on ground; wells (tabs track, chat exchange) use surface instead.
- **Shadow Strategy:** None (see Elevation).
- **Border:** 1px line.
- **Internal Padding:** 1.5rem by 1.75rem for order cards; 1.75rem by 2rem for the facts list and diff block.

### Inputs / Fields
- **Style:** 2.75rem tall, 1px field-line border, 10px corners, card fill, Body Small. Inline table fields are 2.125rem with 8px corners on ground, and selects carry a drawn chevron. The chat input is a pill on ground.
- **Focus:** The global 2px ink outline at 3px offset.
- **Error / Disabled:** Errors appear as danger-colored text near the field, never as a red-filled field.

### Navigation
Header nav links are Body Small in ink-muted, turning ink on hover and when active, with a 0.2s color transition and no underline or pill. The brand is the serif at 1.625rem. Footer links are ink with an underline at 3px offset. On narrow screens the nav drops to a second, horizontally scrolling row.

### Tabs
A segmented pill track on surface with 4px padding; segments are 2.25rem pills in Label type, ink-muted at rest, card fill with ink text and the Tab Nub shadow when active.

### Chat Widget
The signature component. A floating ink pill toggle (bottom right, 2rem inset, 1rem on narrow screens) with a stroked speech-bubble icon opens a 25rem by up-to-40rem panel on ground with a 20px corner and the Panel shadow. Its header pairs a serif title with a Caption subtitle; the log stacks bubbles with a 0.625rem gap; the composer sits on a card bar with a pill input and a small primary button. The panel scales in from its corner over 240ms and new bubbles rise 4px over 200ms, both skipped under reduced motion.

### Case Study Blocks
The diff block is always dark (ink background, slip text, mono at 0.8125rem with 1.7 line-height) in both themes, with muted green additions, muted red removals and grey comments. Findings are hairline-separated rows of a serif number, a title with muted body, and a severity badge.

## Do's and Don'ts

### Do:
- **Do** keep the page on ground with card and surface as the only other fills, and let product photography supply color.
- **Do** set every heading in Source Serif 4 at weight 300 (400 at title size) with negative tracking, and every control and paragraph in Hanken Grotesk.
- **Do** use the full pill (999px) for buttons, badges, tabs and the chat input, and 16px for photos and containers.
- **Do** separate sections with a 1px line border and 6rem to 7rem of space.
- **Do** express status as a neutral badge with tinted text and a 6px dot.
- **Do** reserve shadows for the filled primary button and the floating chat.
- **Do** use field-line (not line) on input and select borders.
- **Do** wrap every movement (transforms, entrances, smooth scroll) in a reduced-motion guard.

### Don't:
- **Don't** introduce a brand hue, gradient or tinted section band into the chrome.
- **Don't** set serif headings in bold or use the serif for controls.
- **Don't** add shadows to cards, outline buttons, badges or photos.
- **Don't** fill a badge or field with a status color.
- **Don't** use a pure grey or cool black as a surface or text color; neutrals stay warm.
