---
kind: code
---

## Why

Ruben, 2 December 2026: "Rijkshuisstijl looks horrible today", on `screens/board?id=launchpad/LpToday&ds=rijkshuisstijl`.
Rendered against rijksoverheid.nl, MijnOverheid and the MinBZK MijnBureau workplace (read the same
day), three things were wrong, and they were the token set, not the boards:

1. The lint was a 46 px bar glued to the window edge, the full header height and a little more, with
   the crown at its foot: a sidebar stub. rijksoverheid.nl hangs a 1:2 ribbon (40 by 80 px) from the
   top edge at the content margin, white all around it, the emblem in its lower half and the
   organisation name beside it in logo-blue.
2. The set made body text equal to the ink (cool-grey-900), so the launchpad's dark neutral tile,
   which Zuiddrecht paints in its body-text grey, came out black.
3. The set no longer matched thematiq's: re-deriving it would have drawn every hairline lintblauw
   (`--nldesign-color-border: #154273`), and its own wash and chip greys (`#e8f0f8`, `#e8e9ea`) were
   not steps of the palette. The RHX boards (`screens-src/rijkshuisstijl`) carried the same literals.

## What changes

- **The ribbon.** `screens.css`'s lint rule (headerStyle `lint`) draws the rijksoverheid.nl ribbon:
  40 by 80 px in the primary colour, 20 px in from the left, hanging past the header's foot, the white
  emblem in its lower half, the organisation name beside it in the primary colour at 600.
  `Header.dc.html` draws the same ribbon for the Rijkshuisstijl boards.
- **The palette** follows thematiq again. `sc_from_thematiq.py` now reads the set's hand layer
  `css/token-overrides/<set>.css` after the generated light file, as a Nextcloud page does, skips its
  dark scopes, resolves `var()` chains, and applies a per-system `adjust` block from
  `design-systems.json` for the roles the Nextcloud vocabulary cannot name, each with its reason on
  record (`work-text`, `work-ground`, `accent`, `accent-deep`). The derived `rijkshuisstijl` vars:
  primary wash lintblauw 50 `#dce3ea`, secondary text cool-grey-600 `#475569`, body text cool-grey-700,
  chips cool-grey-200 `#e2e8f0`, lines cool-grey-300, field edges cool-grey-500. `flatten.py`'s role
  table and the twelve boards' literals move to the same steps; headings in the boards go from 700 to
  600, the weight rijksoverheid.nl sets.
- **The gallery text** (`design-systems.html`, `i18n.nl.json`) describes the ribbon and the greys and
  adds the secondary text, line and error swatches.
- The twelve boards are rebuilt with thumbnails. kvk, zuiddrecht, frankendesk and every other set are
  untouched: the lint rule only applies under `data-sc-header="lint"`, and the derivation only runs for
  the system named.

## Capabilities

### New capabilities
- `screens-design-systems`: how a screens design system derived from a thematiq set is kept in step
  with it, and what the Rijkshuisstijl example's ribbon looks like.

## Out of scope

- A Rijkslogo or the Rijksoverheid fonts: reserved for the central government; the boards keep the
  crown mark of our own and Fira Sans, and the gallery's note that production use needs permission.
- Dark boards: the screens have no dark mode; thematiq's set carries the dark values.
- Thumbnails of other sets' boards in the Rijkshuisstijl colours (`THUMB_STYLES`): a later change.
