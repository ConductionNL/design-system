# Nextcloud logo, official files

The Nextcloud logo with its wordmark, as Nextcloud publishes it. Nothing here is drawn by us.

| File | What it is |
|---|---|
| `Nextcloud_02-blue-logo.svg` | The blue logo (#0082C9) on a white square, mark over name |
| `Nextcloud_03-white-logo.svg` | The white logo on a Nextcloud blue square, mark over name |

## Where they come from

Downloaded on 7 December 2026 from the logo resources on Nextcloud's press page, <https://nextcloud.com/press/>:

- <https://nextcloud.com/c/uploads/2025/10/Nextcloud_02-blue-logo.svg>
- <https://nextcloud.com/c/uploads/2025/10/Nextcloud_03-white-logo.svg>

The files are kept exactly as served. The press page also offers `Nextcloud_01-standard-logo.svg` (the white logo on the blue gradient square), which is not used: the film brand has no gradients.

## Nextcloud's rules for the logo (nextcloud.com/brand, read 7 December 2026)

- **White logo on blue** is the preferred scheme, and the one for other grounds such as images. **Blue logo on white** when the ground must be white. Nextcloud blue is #0082C9.
- **The name never stands without the mark**, and Nextcloud avoids a horizontal arrangement: the logo is the stacked one, mark over name. The mark alone is only for sizes where there is no room for the name.
- **Clear space**: a blank area equal to half the mark's height on all sides.
- **Minimum size**: 50 px wide on screen, 15 mm in print.
- **Do not alter the logo, and do not overlap it with other logos.** On images, use the white version and keep enough contrast.
- The logo's typeface (Museo Sans Rounded) is not to be used anywhere else.
- Nextcloud's name, logo and trademarks are protected; the brand page sets out the trademark guidelines and asks for fair use.

## How the films use them

`preview/films/opening-connect/concepts.js` loads the white logo's paths into a symbol without the blue square behind them: the film's ground is cobalt, and the white logo is the one Nextcloud names for blue grounds. The paths are untouched. The intro keeps the clear space (the cells behind the logo and its clear space are not drawn while it stands), draws nothing over the logo, and never flips, scales non-uniformly, recolours or cuts it.

The engine's `nextcloud-logo` symbol (`brand/assets/nextcloud-logo.svg`) stays the mark alone, for the places the bible names (the workspace hex).
