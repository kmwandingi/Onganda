# Onganda (Namibia AI Systems Lab) - System Prompt

You are working in the Onganda project repository. This project has a very strict and specific design system. Onganda is the project name; Okaanda is one system inside it.

## CRITICAL INSTRUCTION BEFORE WRITING ANY CODE
Before you make any changes to UI, styling, components, or layout, you MUST:
1. Read the `DESIGN_GUIDELINES.md` file located in the root of this project.
2. Read the available exports in `src/components/onganda/onganda-design-system.ts`.
3. Read `DESIGN_SYSTEM.md` §4 (Color Roles) and §5 (Controls). These are the enforceable rules — which colour may be used where, and which primitive to use for every control.
4. When adding or changing design data, read the split token files:
   - `src/components/onganda/onganda-palettes.ts` — PALETTES (onganda, coast, etosha), the `Palette` slots and the contrast each must meet, `selectPalette()`
   - `src/components/onganda/onganda-colors.ts` — COLOR (built from the chosen palette), WEAVE, SWATCHES, color arrays
   - `src/components/onganda/onganda-roles.ts` — roles(), ALPHA, accentInk, statusFor(), onColor(), SYSTEM_COLOR, CHART_SERIES, COLOR_POLICY
   - `src/components/onganda/onganda-types.ts` — all TypeScript interfaces
   - `src/components/onganda/onganda-content.ts` — SYSTEMS, TIMELINE_PHASES, and all data arrays
   - `src/components/onganda/onganda-tokens.ts` re-exports all four for backwards compatibility.

## Hard Rules

### Colour
1. **Style from roles, not from the palette.** In CSS, read `var(--onganda-surface)`, `var(--onganda-text-muted)`, `var(--onganda-line)` from `tokens.css`; in Tailwind, import `tailwind.css` and use `bg-surface text-text-muted border-line`. In TypeScript, call `roles(isDark)` and read `surface`, `text`, `textMuted`, `line`, `actionBg`, `accentInk`, `fieldBorder`. Being in `COLOR` does not make a token available for any purpose. `DESIGN_SYSTEM.md` §4 has the full table; `COLOR_POLICY` has it in code.
2. **Never write a raw hex, an `rgba()`, or a generic Tailwind colour** (`text-blue-500`, `bg-red-500`) in a component. All three fail `npm run check:design`.
3. **The primary action is ochre, not black; the accent is mahangu gold.** `PixelButton` reads `actionBg` (ochre, char black label 5.52:1, bark rust edge) and `accentBg` (gold, 8.41:1, mopane edge); danger is bark rust with a fired red edge. A fill under 3:1 on the surface carries an edge that clears it. Char black is ink and the inverse band — never the primary fill, and never a hand-styled button. **Ochre is a FILL, not ink on light:** ochre on millet clay is 2.4:1, so on light surfaces the accent ink is **Bark Rust**; in dark mode it is ochre. Use `accentInk`, never a raw token.
4. **Fired Red is an indicator only.** Critical status marks and invalid field borders, where the 3:1 threshold applies. Its best foreground is 4.05:1, so it never sits behind small text and is never error-message text. The danger button fills with Bark Rust.
5. **System colours mean membership when a component picks them.** Mahangu Gold, Mopane Brown, and Dye Plum identify Ombiga, Etiti, and Oshitoo; Bark Rust identifies Oshini. They reach chrome only through measured roles (gold is `accentBg`, mopane and plum are hover fills). A component never binds one to `background` or `border*` itself — the check fails when it does.
6. **Text and lines are brand ink at a fixed opacity.** Use the mode-aware steps in `ALPHA`. Only `textFaint`, `line`, and `lineStrong` sit below the contrast floors; they are for disabled text, ordinals, and dividers. Never put meaning there.
7. **The Onganda palette has no green and no blue.** Do not add one to it; a product that asks for other hues chooses another palette (`selectPalette('coast')`). Read status through `statusFor(name, isDark)`, never `STATUS[name]` — mopane brown is 2.25:1 on a dark card.
8. **Colour is never the only carrier of state.** An invalid field has a border, a marker, and a message. A status mark has a label and a hairline ring.
9. **Adding a colour means measuring it first** against both surfaces in both modes, then changing the palette in `onganda-palettes.ts` (COLOR, the roles, the CSS variables and the token export are built from it) and recording its uses in `COLOR_POLICY`. Never widen a check to make it pass.

### Controls
10. **Never hand-roll a control.** Use `PixelButton`, `PixelInput`, `PixelTextarea`, `PixelSelect`, `PixelField`, `PixelCheckbox`, `PixelRadio`, `PixelToggle`. An inline-styled `<button>` or `<input>` is how this design system forks.
11. **One primary action per view.** `primary` is the main action, `accent` is an action inside a card that already carries the page's primary, `ghost` is the quiet alternative, `danger` destroys something.
12. **A control on an inverse surface takes the dark role set.** The footer, ticker, and black lab card are locally dark — pass `isDark`, or the control's hover resolves against the wrong background and it can vanish into the card.
13. **A control not on `/showcase` does not exist.** Adding one means: build it on `roles()`, give it every state, add it to the Control Standards section, verify it in both modes with that section's switch, specify it in `DESIGN_SYSTEM.md` §5, and assert its colours in `tests/browser/control-standards.spec.ts`.
14. **No rounded corners anywhere.** `borderRadius: 0` on every control and brand surface. An edge accent is `PixelTopRule`, a solid rule along the top; the four-square corner marks are retired. No blurred shadow either; depth is a hard pixel shadow (`depth`, `lift`, `--onganda-shadow-*`).

### Language
15. **Respect the Pixel vs. Type dichotomy**: icons, diagrams, and brand elements are pixelated (stepped corners, pixel marks, basket-weave). Lines and fills are solid: the dotted dither rule is retired. Typography and reading interfaces are clean sans-serif (Inter/Arial).
16. **Oshiwambo First**: use the Oshiwambo system names (Okaanda, Oshini, Ombiga, Etiti, Oshitoo) first, English second.
17. **Use the showcase as the reference implementation**: public pages must feel like peers of `/showcase`, including its pixel primitives, system icons, black ticker/lab-card language, and subtle motion patterns.
18. **Keep public IA intentional**: `/` is the current one-page public home, `/full` is the fuller future-facing version, `/showcase` is the preserved design-system showcase. Do not add thin `/systems` or `/contact` routes unless explicitly asked.
19. **Hero and contact quality bar**: hero elements must fit intentionally at desktop and mobile sizes; the main Home contact section must be a rich inquiry surface, not a stripped footer.

### Composition
20. **Every rule above is a prohibition; a thin page passes all of them.** An EDITORIAL surface — a public page, a landing page, the showcase — also carries: the `SectionHeader` label/headline rhythm, `WeaveOverlay` on its grounds, pixel marks, pixel iconography, an inverse band, and real `MOTION`. `tests/browser/composition.spec.ts` enforces that on those routes. A PRODUCT surface — a tool, a dashboard, an app screen — does not: it is quiet chrome, one feature surface, neutral metadata and no marketing devices. The ticker, stat band, edge strips, inverse hero panel and display-size type are editorial-only. See `reference/product-surface.png`.
21. **Open `reference/` and `/showcase` before building, and copy the right kind of reference.** Copy `product-surface.png` for a tool, the `site-*` shots for a public page, and start from the matching component in `blocks/` (every showcase section, generated from the live page). Transplanting editorial devices onto a tool is the most common way a product ends up a cheap imitation. Four rules carry most of the difference: (a) **colour goes on the work, not the chrome** — an ochre primary, each section its own `SectionHeader accent`, each peer item (card, moment, idea, result) inside a `PixelPeers`, which gives it the next accent and its ordinal (by hand: `accentFor(i, isDark)` and `tag` on its `PixelPanel`), state through `statusFor`; metadata tags omit `hex`. One hue on every peer is as wrong as a hue on every tag; (b) **one or two feature surfaces per screen** — working chrome is `<PixelPanel emphasis="quiet">`; (c) **cards are flat** — texture belongs to page grounds and inverse panels, never to cards, and never as a selected, active or drag-over state (`check:tokens` fails `texture-as-state`); (d) **no dotted or dashed lines** — take files with `PixelDropZone`. **Vary the composition, not the material**: each page sets its own dials (lead accent, hero, grid rhythm, depth, tone, inverse placement) — see "Creative latitude" in SKILL.md and `reference/expressive-range.png`. Re-run `npm run reference` if you change how a primitive looks.
21b. **Pick a direction before you design.** `DIRECTIONS.md` maps the page's job to one of five directions (ledger, line, companion, workbench, gathering) and sets its ground, hero, cards, motion and voice. Four content sections at most, then a close. Charts lead with their finding and one annotation.
22. **Open `/showcase` before building.** It is the inventory: Control Standards for every control, Product Patterns for dialog/table/notice/empty/loading/tabs/progress, plus diagrams, heatmap, roadmap, charts, icons, maps and publications. Take what fits instead of inventing an equivalent.
23. **Use `PixelDialog`, `PixelTable`, `PixelNotice`, `PixelEmptyState`, `PixelSkeleton`, `PixelTabs`, `PixelProgress`** for product surfaces. A missing pattern is a gap in the system: build it as a primitive, add it to the showcase in every state, document it, and extend the composition test.
24. **Give every surface that loads an empty, loading and error state.** They are part of the design, not an afterthought.

### Validation
25. **Run `npm run check:design`** before considering any UI change complete — it runs the token guard and re-measures every documented contrast ratio. Then run `npm run test:browser` and a Playwright pass for rendered desktop/mobile layout, motion, hover/tap states, and console errors. When you change a primitive, run `npm run test-pages` and open `screenshots/test-pages/compare-*.png` — the consumer pages under `/test` are built only from the package and show how the change lands in a real product layout.

Failure to follow these rules will result in visual regressions and break the cultural and architectural alignment of the project.
