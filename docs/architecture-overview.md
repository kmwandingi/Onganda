# Onganda design system: architecture overview

Onganda is the closed pixel-editorial design system for the Namibia AI Systems
Lab. Every permitted colour, type step, spacing value, border width and motion
value lives in `tokens/onganda.tokens.json`; anything outside it fails the
design check. The repository ships one npm package, `@onganda/design-system`,
installed by consumers directly from a pinned Git commit. There is no registry
release.

## Parts

```mermaid
flowchart LR
  TOK["tokens/onganda.tokens.json<br/>closed token set"] --> DS["src/design-system/<br/>palettes, roles, tokens.css,<br/>tailwind preset, fonts"]
  DS --> COMP["src/components/onganda/<br/>Pixel* primitives and patterns"]
  DS --> SITE["showcase + public site<br/>(/, /full, /showcase)"]
  COMP --> SITE
  TOK --> CHECK["check:design guards<br/>tokens, contrast, docs,<br/>fonts, agent docs"]
  SITE --> CHECK
```

| Part | Responsibility |
|---|---|
| `tokens/onganda.tokens.json` | The closed token set; also the design-tool export |
| `src/design-system/` | Palettes (`onganda`, `coast`, `etosha`), colour roles, CSS variables, Tailwind preset, fonts |
| `src/components/onganda/` | `Pixel*` controls and product patterns built on the roles |
| Public site + `/showcase` | Reference implementation of the brand, the control inventory and a contact form that prepares an email draft |
| `scripts/` | Token, contrast, docs, font and build guards plus the library build |
| `tests/` | Package smoke, consumer render, and Playwright browser suites |

## How a consumer uses it

```mermaid
flowchart TD
  A["consumer package.json:<br/>github:kmwandingi/Onganda#<commit>"] --> B["npm install runs prepare:<br/>stamp-version, build:lib, build:showcase"]
  B --> C["app imports @onganda/design-system<br/>+ selectPalette(...) once"]
  C --> D["product UI styled from roles(isDark)<br/>and Pixel* components"]
  D --> E["npx onganda-check src/<br/>fails on raw hex, rgba, generic colours"]
```

Consumers pin a commit, so upgrading is a deliberate pin bump in each product.
`npx onganda-showcase` serves the showcase and consumer test pages from an
installed package.

## Not solved yet

- No npm registry release; installs build from a Git commit through `prepare`.
- Consumer pins drift across products; release channel convergence is planned
  in `plans/labs-harmonization` Step 6.
- `check:design` proves token and contrast compliance, not correct judgement;
  composition and fidelity suites cover the rendered half.
