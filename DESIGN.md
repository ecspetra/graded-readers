---
name: Graded Readers
description: Real books, rewritten to your CEFR level; read them in the browser and keep every new word with its sentence.
colors:
  royal-lilac: "#9776BD"
  light-orchid: "#C496DA"
  blush-pink: "#DC90AB"
  light-blue: "#7DBEDC"
  sunset-glow: "#FF8858"
  muted-yellow: "#FFDD48"
  dark-navy: "#060610"
  rich-black: "#10101B"
  slate-black: "#1F1D2B"
  iron-gray: "#2F2C3E"
  slate-blue: "#8F91AE"
  cool-gray: "#A3A4AF"
  soft-silver: "#E4E4E8"
  pure-white: "#FFFFFF"
  card-white: "#F8F8F8"
  light-gray: "#F2F2F2"
  lavender-gray: "#E5E5EC"
  mist-gray: "#E7E7ED"
  pale-gray: "#DFDFE7"
  medium-green: "#51964F"
  emerald-green: "#32D653"
typography:
  display:
    fontFamily: "Fustat, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.08
  headline:
    fontFamily: "Fustat, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.5
  title:
    fontFamily: "Fustat, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "Manrope, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.8
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
rounded:
  bar: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  card: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  page-gutter: "48px"
components:
  button-primary:
    backgroundColor: "{colors.dark-navy}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-primary-small:
    backgroundColor: "{colors.dark-navy}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "38px"
  button-default:
    backgroundColor: "transparent"
    textColor: "{colors.dark-navy}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-default-hover:
    backgroundColor: "{colors.lavender-gray}"
  button-neutral:
    backgroundColor: "{colors.pure-white}"
    textColor: "{colors.dark-navy}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-text:
    textColor: "{colors.royal-lilac}"
    padding: "0"
  input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.dark-navy}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "40px"
  card:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.card}"
    padding: "24px"
  card-dark:
    backgroundColor: "{colors.slate-black}"
    rounded: "{rounded.card}"
    padding: "24px"
  chip-genre:
    backgroundColor: "rgba(151, 118, 189, 0.1)"
    textColor: "{colors.royal-lilac}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 8px"
  chip-language:
    backgroundColor: "{colors.light-gray}"
    textColor: "{colors.slate-blue}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 8px"
  tag-filter:
    backgroundColor: "rgba(143, 145, 174, 0.1)"
    textColor: "{colors.slate-blue}"
    rounded: "{rounded.md}"
    padding: "4px 8px"
  modal:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.2xl}"
    padding: "20px 24px 24px"
    width: "512px"
  popover:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.lg}"
    padding: "12px"
---

# Design System: Graded Readers

## Overview

**Creative North Star: "The Gentle Gradient"**

Learning a language from real books is a long, soft climb from A1 to C2, and the interface treats it that way. The signature is a three-stop gradient, light blue into Royal Lilac into blush pink, that stands for movement through levels. It shows up on the primary button's hover glow, the progress fill, the conversion-level label, the checked CEFR option, the Pro border, and the empty-state illustrations. Everything around it stays calm: near-white and near-black grounds, pill-shaped controls, generous 24px cards, and a single lilac accent for anything interactive.

The mood is calm, friendly, and quietly magical. The magic comes from light rather than from noise: radial glows that appear on hover, a gradient border that slowly rotates, illustrations that drift. The reading surface is the calmest part of the product. Text sits at 18px with 1.8 line height, and the only interaction mark is a lilac wash and underline on words the learner taps or saves. Light and dark themes are both first-class. Dark mode is a deep navy-black room with slate cards, not a simple inversion.

Density is moderate. The app shell is a sticky left sidebar, a floating rounded header that turns into a card on scroll, and content inside a 1280px column with 48px gutters. Book lists switch between large grid, compact grid, and vertical list without changing the card language.

**Key Characteristics:**
- One interactive accent (Royal Lilac); the blue → lilac → pink gradient is the brand signature for progress, level, and reward.
- Fustat for headings and the header bar, Manrope for everything else, including long-form reading text.
- Pill-shaped buttons, 24px cards, 8px inputs: soft, rounded, reassuring.
- Soft-lifted cards: a faint slate-blue ambient shadow plus a 1px hairline, with colored glows only in response to hover or state.
- The interface ships in a single light theme; there is no dark mode.

## Colors

A cool, near-neutral ground with one lilac voice and a warm-cool gradient family used as the brand signature.

Colors live in three layers in `frontend/src/index.css`. The **palette** (`--palette-royal-lilac: #9776bd`) holds raw values that never change with the theme. **Roles** (`--surface-card`, `--ink`, `--ink-muted`, `--line`, `--line-strong`, `--accent`, `--success`, `--danger`, `--elevation-card`…) say what a color does; a future dark theme overrides only this layer under `[data-theme='dark']`. `@theme inline` maps roles to Tailwind utilities (`bg-card`, `text-ink-muted`, `border-line`, `bg-accent/10`, `shadow-card`) and exposes brand colors (`from-light-blue`, `to-blush-pink`). Components use role utilities; brand colors appear only in gradients, glows, and illustrations. Opacity comes from the utility modifier (`bg-accent/10`) or `color-mix(in oklab, var(--accent) 10%, transparent)` in CSS. Hex values below are the palette.

### Primary
- **Royal Lilac** (#9776BD): The only interactive accent. Links, text buttons, the active sidebar marker, focus rings (at 50% opacity), input hover and focus borders, progress percentages, level badge icons, genre chips (text, on a 10% lilac wash), and the hover wash on readable words (20%). It is the middle stop of the brand gradient.

### Secondary (gradient family)
- **Light Blue** (#7DBEDC): First stop of the brand gradient. Shows in the level option border, the Pro border, the conversion-level label, and the primary button's hover glow.
- **Blush Pink** (#DC90AB): Last stop of the brand gradient and the progress fill's midpoint. It doubles as the error and destructive color: input error borders, validation messages, "Remove from Vocabulary".
- **Light Orchid** (#C496DA): Dark-theme genre chip text and border, and the subscription glow.

### Tertiary (warm glows)
- **Sunset Glow** (#FF8858): A warm radial glow in the primary button hover, the subscription indicator, and statistics tiles. Always used as a soft radial wash at 10–40% opacity, never as a solid fill.
- **Muted Yellow** (#FFDD48): The faint top highlight of the subscription indicator glow (15%).

### Neutral
- **Dark Navy** (#060610): Primary text in light mode, the solid primary button, the dark-mode page background, and the modal scrim (at 50% with backdrop blur).
- **Rich Black** (#10101B): Dark-mode sidebar surface.
- **Slate Black** (#1F1D2B): Dark-mode card, modal, and neutral button surface.
- **Iron Gray** (#2F2C3E): Dark-mode borders, hover fills, and the progress track. Card borders sit at 50% opacity.
- **Slate Blue** (#8F91AE): Secondary text in light mode (labels, meta, captions) and placeholder text.
- **Slate Ink** (#5D5F78): The `--ink-soft` role. Secondary text that runs longer than a line, such as the context sentences under saved words, where slate blue would drop to about 3:1.
- **Pure White** (#FFFFFF): Light-mode page background and text on the primary button.
- **Card White** (#F8F8F8): Card, input, popover, and modal surface in light mode. In Tailwind it is mapped to `bg-white`, so `bg-white` means card white, not #FFF.
- **Light Gray** (#F2F2F2): Language and file chip background, disabled level option, the header's top mask.
- **Lavender Gray** (#E5E5EC): Hover and activated fill for default, neutral, and transparent buttons.
- **Mist Gray** (#E7E7ED): Light-mode card hairline and section dividers.
- **Pale Gray** (#DFDFE7): Input border, default button border, progress track, and the unchecked level option ring.

### Status
- **Medium Green** (#51964F) / **Emerald Green** (#32D653): Medium Green is the success color, through the `--color-green` alias.

### Named Rules
**The One Voice Rule.** Royal Lilac is the only color that means "you can act on this." Other hues appear inside the gradient or as glows, never as a second button or link color.

**The Gradient Signature Rule.** The light blue → Royal Lilac → blush pink sequence is the brand mark and may be used anywhere the brand speaks: progress, levels, Pro, hero glows, illustrations, decorative backgrounds. Keep the stop order and keep it soft: radial washes at low opacity on surfaces, full strength only on thin elements such as borders, bars, icons, and clipped text.

**The Role Rule.** Components never name a raw color for UI chrome. They use a role (`bg-card`, `text-ink-muted`, `border-line`), so a theme can change the color without touching the component. No hex in class names, no `isLightTheme` branches in JS.

## Typography

**Display Font:** Fustat (with sans-serif fallback)
**Body Font:** Manrope (with sans-serif fallback)

**Character:** Fustat's heavy, slightly compressed weights give headings a confident, friendly voice. Manrope is open and geometric, readable at small UI sizes and comfortable for long passages in a second language. Both load from Google Fonts at weights 200–800.

### Hierarchy
- **Display** (Fustat 800, 3rem → 3.75rem at `lg`, line-height 1.08): Landing hero headline only.
- **Headline** (Fustat 800, 3rem / `h1`, 2.25rem / `h2`, line-height 1.5, 24px bottom margin): Page titles through the `Title` component.
- **Title** (Fustat 700, 1.875rem / `h3`, 1.5rem / `h4`, 1.125rem / `h5`): Section, card, and modal titles. Modal titles are 1.5rem bold.
- **Body** (Manrope 400, 15px, line-height 1.5): Default UI text set on `#root`. UI copy leans on weight: semibold (600) for labels and controls, bold (700) for emphasis and values.
- **Reading** (Manrope 500, 18px default, line-height 1.8, user-adjustable): Book text in the reader. Paragraphs are separated by 1rem, left-aligned.
- **Label** (Manrope 700, 0.75rem–0.875rem): Chips, badges, meta, and progress captions. The sidebar group heading is the one uppercase label: 800 weight, 0.75rem, wider tracking.

### Named Rules
**The Weight Over Size Rule.** Hierarchy inside UI comes from weight (400 → 600 → 700 → 800) more than size. Most UI text is 0.75–1rem; large sizes are reserved for page headlines.

**The Reader Owns Its Type Rule.** Reading text size and line height belong to the learner's reader settings. Never hard-code them on the reading surface.

## Layout

The app shell is a sticky sidebar (`top-4 left-4`, full height minus 32px) beside a floating header 70px tall with 24px radius. The header is transparent at the top of the page and becomes a `card card--top-mask` once scrolled, revealing the current section title. Page content sits in a `main` container: `max-w-7xl` (1280px), 48px horizontal gutters, 134px top offset to clear the floating header, 48px bottom padding.

Book and vocabulary lists support three layouts. The large grid uses `repeat(auto-fill, minmax(260px, 1fr))` and the compact grid `minmax(120px, 1fr)`; the third is a vertical list. Gaps are usually 16px, with 8px for tight clusters and 32px between major groups.

Spacing follows Tailwind's 4px base: 4, 8, 16, 24, 32, 48. Responsive changes hang almost entirely on the `lg` breakpoint (1024px); `sm` and `md` are rare.

## Elevation & Depth

Soft-lifted cards. Surfaces rest on a faint ambient shadow tinted slate blue, combined with a 1px hairline (mist gray). Colored glows (blush pink, Royal Lilac) appear only in response to state: button hover, active progress, landing card lift.

### Shadow Vocabulary
- **Card ambient** (`box-shadow: 0 4px 8px rgba(143, 145, 174, 0.15)`): `.card` and `.card-shadow`; cards, popovers, neutral buttons, level badges.
- **Header top mask** (`box-shadow: 0 -16px 0 0 #F2F2F2, 0 4px 8px rgba(143, 145, 174, 0.15)`): Lets the scrolled header cover content sliding underneath.
- **Floating panel** (`box-shadow: 0 14px 30px rgba(143, 145, 174, 0.1)`): Larger floating surfaces.
- **Primary hover glow** (`box-shadow: 0 4px 10px rgba(220, 144, 171, 0.2)`): Under the primary button on hover.
- **Progress glow** (`box-shadow: 0 6px 20px rgba(151, 118, 189, 0.3)`): Under the progress fill.
- **Landing lift** (`box-shadow: 0 8px 24px -14px rgba(151, 118, 189, 0.28)`): Landing cards on hover, with a 3px rise.

### Named Rules
**The Rest-Then-Glow Rule.** At rest, depth is a neutral ambient shadow and a hairline. Color in a shadow is a response to hover, focus, or progress, never a resting state.

## Shapes

Everything is rounded, and the radius grows with the size of the surface. Controls (buttons, chips, avatar, filter dropdowns) are fully pill-shaped. Cards and the floating header use 24px. Modals, info panels, and progress cards use 16px. Inputs, popovers, and badges use 8px. Filter tags use 6px. Progress bars are 4px tall with a 4px radius.

Gradient borders are drawn with a masked pseudo-element 2px wide (`mask-composite: exclude`), so the radius follows the parent. Book covers keep the book's own proportions, and the level badge sits in the top-right corner, 8px in.

## Components

### Buttons
Soft, pill-shaped, reassuring. Every variant is fully rounded, semibold, leading-none, with a 3px Royal Lilac focus ring at 50% opacity and a 2px offset.
- **Shape:** Fully rounded (9999px). Regular is 44px tall with 24px padding and 16px text; small is 38px with 12px padding and 14px text. Icon-only buttons are 44px or 38px squares. Icons are 20px with an 8px gap.
- **Primary:** Solid dark navy with white text. On hover, a radial gradient glow (light blue, Royal Lilac, sunset glow, blush pink rising from below) fades in behind the label, with a blush-pink shadow. In dark mode the hover flips to card white with Royal Lilac text. Disabled is 40% opacity. When loading, a white spinner replaces the icon.
- **Default:** Transparent with a pale gray border. On hover it fills lavender gray and the border disappears. The activated state inverts that.
- **Neutral:** White with the card ambient shadow, which disappears on hover as the fill turns lavender gray.
- **Transparent:** No fill or border; lavender gray on hover.
- **Text:** Royal Lilac, no padding, inherits font size. On hover it turns primary text color and underlines.
- **Google auth:** Full-width outline in pale gray with secondary text and the Google mark.

### Chips and Tags
- **Genre chip:** Royal Lilac text on a 10% lilac wash, pill-shaped, 0.75rem bold.
- **Language chip:** Light gray fill, secondary text, globe icon.
- **Conversion level label:** Pill with a 10% light blue → lilac → sunset wash; the text itself is gradient-clipped (light blue → Royal Lilac → blush pink), 800 weight.
- **Level badge:** Filled magic-wand icon in Royal Lilac plus the lowest available CEFR level, with "+" when more exist. On covers it sits on a white chip with the card ambient shadow.
- **Filter tag:** 6px radius, slate blue text on a 10% slate blue wash with a faint border, closable with a 50%-opacity × that becomes opaque on hover.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** Card white (light) or slate black (dark).
- **Shadow Strategy:** Card ambient (see Elevation).
- **Border:** 1px mist gray (light) or iron gray at 50% (dark).
- **Variants:** `card--top-mask` for the scrolled header. `card--reading-settings` adds two faint lilac radial glows in opposite corners. Statistics tiles carry a single 10% radial glow (lilac, sunset, or blue) from the bottom-right.

### Inputs / Fields
- **Style:** 40px tall, 8px radius, card-white fill, 1px pale gray border, semibold text. Leading icons sit 12px in with 40px left padding. Labels above are semibold secondary text. Required fields append " *" to the placeholder.
- **Hover / Focus:** The border turns Royal Lilac on hover. Focus adds a 3px Royal Lilac ring at 20% opacity.
- **Error:** Blush pink border and a 0.875rem blush pink message below.
- **Autofill:** Overridden to keep the card fill and theme text color.

### Navigation
- **Sidebar:** Sticky, full height, card white. Group headings are uppercase 0.75rem 800 with wider tracking in secondary text. Items are 0.875rem and turn Royal Lilac when active, marked by a 2px lilac pill on the left edge. Short 24px dividers separate groups.
- **Header:** Floating, 70px, 24px radius, Fustat bold section title on the left. On the right: the Convert book primary button, notifications, and the avatar menu. Header links are bold and turn Royal Lilac on hover.

### Modals and Popovers
- **Modal:** Centered, max width 512px, 16px radius, card hairline, padding 20px top / 24px sides and bottom. 1.5rem bold title, actions right-aligned with a 16px gap. The scrim is dark navy at 50% with backdrop blur.
- **Popover:** 8px radius, card white, 12px padding, card ambient shadow, arrow filled to match.

### Level Selector (signature)
A CEFR radio card with a pale gray 2px ring that cross-fades on hover or check into a 45° gradient ring (light blue → Royal Lilac → blush pink). Disabled levels turn light gray and lose the ring. This is the clearest expression of the Gentle Gradient: choosing a level lights up the climb.

### Progress Bar (signature)
A 4px track (pale gray or iron gray) with a fill that runs Royal Lilac → blush pink → Royal Lilac, animated as a moving sheen while conversion runs and static Royal Lilac for reading progress. A soft lilac glow sits under the fill. The percentage is 800-weight Royal Lilac.

### Readable Word (signature)
Every word in book text is a popover trigger. On hover it gets a 20% Royal Lilac wash. A saved word carries a 2px Royal Lilac underline 4px below the baseline. The popover shows the word in 1.125rem semibold with a text button to add or remove it. The remove action is blush pink.

## Do's and Don'ts

### Do:
- **Do** use Royal Lilac (#9776BD) as the single interactive accent: links, text buttons, focus rings at 50%, active markers.
- **Do** use the blue → lilac → pink gradient as the brand signature, keeping the stop order (#7DBEDC → #9776BD → #DC90AB), on borders, bars, icons, clipped text, and soft radial washes.
- **Do** make every new control fully pill-shaped and every new card 24px with the card ambient shadow and a 1px hairline.
- **Do** add a role in `index.css` (palette value + role + `@theme inline` entry) for every new surface, border, or text color instead of an arbitrary value in a class.
- **Do** set headings in Fustat 700–800 and everything else in Manrope; build UI hierarchy with weight before size.
- **Do** use the shared motion: 0.3s for state transitions, `cubic-bezier(0.16, 1, 0.3, 1)` at 220ms or 420ms for landing reveals and lifts, and honor `prefers-reduced-motion`.
- **Do** keep the reading surface clear: 18px / 1.8 by default, user-controlled, with lilac washes and underlines as the only marks.

### Don't:
- **Don't** introduce a second accent color for buttons or links; sunset glow, muted yellow, and light blue live only inside glows and the gradient.
- **Don't** reverse or reorder the gradient stops, or use them as a solid, full-strength fill on large surfaces.
- **Don't** write `bg-[#…]`, `bg-[rgba(…)]`, or `rgba(var(--…), a)`; use a role utility with an opacity modifier.
- **Don't** put colored shadows on resting surfaces; color in a shadow responds to hover, focus, or progress.
- **Don't** set long passages in slate blue (#8F91AE) on white; at about 3:1 contrast it is for short labels and meta only.
- **Don't** decorate the reading surface with gradients, glows, or illustrations.
