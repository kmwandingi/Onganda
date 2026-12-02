# Onganda: findings and decisions

## 2026-11-04

### Architecture documents created during portfolio inventory

- **Found:** The repository had `README.md`, `AGENTS.md` and the design-system
  specification but no `docs/architecture-*.md` or `docs/decisions.md`.
- **Did:** Created the three architecture documents from the README, package
  scripts and checked-in source.
- **Why:** The portfolio harmonization plan records this repository in the
  shared manifest; the workspace rules require the three documents once a
  project sees substantive work.
- **Next:** Keep them current when the build, distribution or check contract
  changes.

### Consumer pin drift recorded for the release slice

- **Found:** Products install this package by Git commit at different
  revisions: clip-studio and olupale `9ca736a`, oshipale `0ea7028`,
  namibia-service-bot frontend `f3b82bc`, first_rung clients `8606ef9`.
  Olupale and oshipale consume `@onganda/suite` as a vendored tarball
  (`vendor/onganda-suite-0.1.0-e702d4b.tgz`) although suite instructions prefer
  pinned-commit installs.
- **Did:** Recorded the pins in `onganda-suite/factory/products.json`.
- **Why:** Release-channel convergence is a harmonization decision, not a
  per-product accident. The tarball's contents must be proven before it is
  replaced.
- **Next:** Step 6 of `plans/labs-harmonization/PLAN.md` chooses one verified
  release channel and updates consumers deliberately.

## 2026-12-02

### Contact form states what it does

- **Found:** The homepage posted contact details to an endpoint that only validated the request, then showed “Inquiry recorded” even when the endpoint returned `503`. No service stored or delivered the inquiry.
- **Did:** Replaced the false delivery state with a local email-draft state. The form now says the note has not been sent and opens a populated `mailto:` link.
- **Verified:** `contact never claims delivery without a working delivery service` failed before the change, passed after it, and failed again when the false success title was restored. The design checks, package build and package smoke test passed. The unrelated consumer-render install failed because npm could not resolve `@babel/generator@^7.29.16`.
- **Escaped because:** The browser suite checked layout and controls but did not simulate a failed delivery service or assert the wording of the success state.
- **Class closed by:** The public browser suite now forces the contact endpoint to return `503`, rejects “Inquiry recorded,” and requires the explicit email-draft link.
