## Design

- **The logo row.** The source's Logo component without its ribbon is an image area on a white
  ground with the caption beside it. The boards draw it as a flex row: the map icon 40 by 48 px (the
  icon's 48:57 box at 48 px high), 12 px gap, the caption column (organisation 0.9rem semi-bold,
  app name 0.9rem regular, letter-spacing -0.004em, line-height 118%, lintblauw), 12 px padding
  above and below, 72 px in all. Below it the navigation bar (48 px) and the separator (2 px) as
  before: 122 px.
- **No ribbon anywhere.** `.r-lint` and every 48 by 96 / 28 by 56 / 54 by 76 strip on the lane's
  twelve boards is gone; `/_blob/rh-emblem*` is no longer referenced by them. The watermark on the
  sign-in boards is the map at low opacity.
- **headerStyle "caption".** The screens.css rule for other sets' boards rendered with
  `?ds=rijkshuisstijl` no longer paints a strip or hides the logo image: theme.js already swaps the
  logo image to the set's mark (now the map), so only `[data-sc-org]` is restyled as the caption.
- **Licence.** `nederland-map` comes from `packages/components-react/icon-react`, `"license":
  "EUPL-1.2"` in its package.json, outside `proprietary/` (whose LICENSE.md reserves all rights to
  the Ministry of General Affairs). The SVG files say so in a comment and call themselves a logo
  placeholder, not the Rijkslogo.
- **Verification.** `build.py --only` for the twelve boards (boards, thumbs, heights), `board_fresh`
  12/12, `unittest`, `i18n.py check`, headless renders of Header, LpToday, SignIn, SignInDark compared
  with the Storybook Logo and NavBar stories.
