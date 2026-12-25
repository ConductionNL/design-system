---
kind: design
---

## Why

Ruben, 2 December 2026 16:20, after reviewing the live Rijkshuisstijl boards: no blue lint or ribbon
at all, anywhere in the rijkshuisstijl set (not 48 by 96, not 40 by 80); the logo is the
`nederland-map` icon of the Rijkshuisstijl Community, the stand-in its own Storybook uses for the Logo
component, not our crown; the logo sits at the left of the header row with the organisation and the
app name beside it; the navigation bar may stay its own row below. Square corners and the other source
values from #1321 and #1323 stay. 16:25: on launchpad/LpToday the "Snel naar" quick-link row moves up,
directly under the hero's four count tiles.

## What changes

- `screens-src/rijkshuisstijl/logos/nederland-map{,-wit,-grijs,-dark}.svg`: the icon's path from
  `packages/components-react/icon-react/src/icon-sets/default-icons/DutchMapIcon.tsx` of
  nl-design-system/rijkshuisstijl-community, EUPL-1.2 (the package's licence; the file is not under
  `proprietary/`), filled lintblauw 500, wit, cool-grey 500 and dark lintblauw 500. The crown files
  stay for the PortalIQ boards (another lane's) until they switch.
- `Header.dc.html`: the logo row is the map (40 by 48) at the left with the caption beside it, 72 px;
  the 48 px navigation bar and the 2 px separator stay; the header is 122 px (was 170). Every board
  importing it gets `hint-size` 122.
- `SignIn`, `SignInDark`: the same logo row above the form; the watermark is the map. `DocNota`: the
  letterhead carries the map instead of the lint.
- `LpToday`: the Snel naar section stands between the hero and the Vandaag eerst / Mijn nota's /
  Agenda row.
- `screens.css`: the lint rule is gone; headerStyle `lint` becomes `caption`: only the organisation
  line is restyled as the source's logo caption. `design-systems.json`: `headerStyle: "caption"`, the
  five logo roles point at the map files.
- Gallery text (`design-systems.html`, `preview/i18n.nl.json`), the capability notes (`canvas.json`,
  `i18n/en/rijkshuisstijl-*.json`), the README of the build.

## Out of scope

The PortalIQ boards `Pt*` in the same folder (#1320, another lane) still draw a lint; noted for that
lane. The kvk, zuiddrecht and frankendesk sets are untouched. Thematiq drops the lint tokens in its
own PR (#2663).
