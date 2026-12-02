# Onganda design system: architecture

The package is a Vite-built React/TypeScript library plus the public site that
the system is transcribed from. The public site is the source of the design
system; tokens and components are measured off it, not the reverse.

## Token pipeline

`tokens/onganda.tokens.json` is the single closed set. `src/design-system/`
turns it into runtime surfaces:

- `palettes.ts` + `palettes/` — the three palettes and `selectPalette()`.
- `tokens.css`, `tailwind.css`, `tailwind.preset.cjs` — CSS variables and the
  Tailwind mapping (`bg-surface`, `text-text-muted`, `border-line`, …).
- `fonts.css` + `fonts/` — self-hosted type, built by `scripts/build-font-css.mjs`.
- `core.ts`, `charts.ts`, `editors.ts`, `maps.ts`, `sites.ts`, `ai.ts` —
  role and component styling surfaces per concern.

Components under `src/components/onganda/` style only from `roles(isDark)`.
`border-radius` is 0 everywhere; depth is the hard pixel shadow tokens.

## Build and distribution

`npm run build` = `typecheck` + `build:showcase` + `build:lib`. `build:lib`
compiles `vite.lib.config.ts`, then assembles `dist/package/` from generated
layout/token CSS, palettes, the Tailwind preset, fonts, the concatenated
`style.css`, and Leaflet assets for maps. `scripts/stamp-version.mjs` stamps
the commit into the package version during `prepare`, so
`require('@onganda/design-system/package.json').version` identifies the
installed revision.

Consumers install `github:kmwandingi/Onganda#<commit>`; `npm` runs `prepare`
(stamp + library + showcase build) after fetching the commit. There is no
registry release: the scoped package name returns 404 until published.

## Checks

| Command | Coverage |
|---|---|
| `npm run check:design` | token drift, measured contrast per palette, docs, token export, token CSS, test pages, fonts, agent docs |
| `npm run test:package` | package smoke test on the built artifact |
| `npm run test:consumer` | consumer render test |
| `npm run test:browser` | Playwright: fidelity vs the public site, composition, control standards |
| `npm run lint` / `format:check` | ESLint, Prettier |
| `npm run check` | lint + check:design + build + test:package + test:consumer |

`check:tokens` parses the palette from source, so the guard cannot drift from
the tokens it guards. Contrast values are re-measured for every palette in
light and dark. `check:agent-docs` keeps the shipped skill files in step with
the system.

## Data and personal data

None. The package ships styling, components, fonts and documentation. It holds
no user records, credentials or runtime state. The public contact form validates
its fields in the browser and prepares a `mailto:` draft. It does not claim to
store or deliver the message.

## Failure modes

- A consumer on a stale pin shows an old system; the version stamp exposes the
  installed commit and `npm run test:consumer` catches broken renders.
- `prepare` builds on install, so a broken build surfaces at consumer install
  time; `test:package` smokes the artifact before release.
- A token edit that skips `check:design` can still pass TypeScript; the design
  check is the required gate for UI changes.
- A consumer can make a form look successful without providing a delivery
  service; the public-site browser suite asserts that the contact form states
  that its email draft has not been sent.
