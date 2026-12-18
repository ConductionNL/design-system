# Build map: the signature sign-in (the label line) on the Nextcloud 35 login page

What a thematiq lane adds to make the login page of the Office EU set look like `SignInSignature`, `SignInSignaturePhone` and their dark twins. The form, the logo and the footer are the ones `SignIn.buildmap.md` already maps (measured 17 December 2026 on the Office EU demo, `localhost:8820`, thematiq light workplace); this map only adds the concept of `Concept.md` around them. Nothing here touches the form.

## What the concept needs from the DOM

Nothing new. The whole concept lives in two slots the login page already leaves free in the Office EU set:

| board part | real element | notes |
|---|---|---|
| the whole world: the navy band with its large tags, the seven product tabs on the edge, the desk with the pale and the solid tags, the EU chips and the stamp ring | `body#body-login::before` | today the plain `#020434` band of 300 px (`SignIn.buildmap.md`); it becomes a full-page pseudo-element (`inset: 0`) with the animated SVG as its background image, the band drawn inside the SVG |
| the yellow EU tag at the right end of the line | `body#body-login::after` | today the 96 by 4 yellow block; it becomes the 96 by 40 tag with the item-shape mask and `content: "EU"` |

The card, the logo, the labels, the fields, the buttons and the footer stay exactly as `SignIn.buildmap.md` sets them, with two copy changes in the set (Concept.md, "What office.eu already says and shows"): `login.subtitle` becomes "Log in op je Europese werkplek, 100% in de EU." / "Sign in to your European workplace, 100% in the EU." and `login.footer` becomes "Office EU · 100% Europees · gehost in de EU · open source" / "Office EU · 100% European · hosted in the EU · open source". The light workplace's watermark goes: the set's `login_watermark` is cleared, because the desk is the composition and a half-cut emblem in the corner would read as a leftover.

## The CSS

```css
/* the world: one SVG background with its own <style> and @keyframes, the page's size */
body#body-login::before {
	content: "";
	position: absolute;
	inset: 0;
	min-height: 1020px;
	background: transparent var(--brand-motion-image) center top / 1440px 1020px no-repeat;
	pointer-events: none;
	z-index: 0;
}

body#body-login > .wrapper, body#body-login > footer { position: relative; z-index: 1; }

/* the EU tag: the item shape (ItemShape.buildmap.md) with the word on it */
body#body-login::after {
	content: "EU";
	position: absolute;
	top: 280px;
	right: 48px;
	width: 96px;
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #ffe600;
	color: #020434;
	font: 700 18px/1 Montserrat, system-ui, sans-serif;
	letter-spacing: 0.04em;
	border-radius: 5px;                         /* H / 8 */
	-webkit-mask-image: radial-gradient(circle 4.8px at 0 68%, transparent 99%, #000 100%);
	mask-image: radial-gradient(circle 4.8px at 0 68%, transparent 99%, #000 100%);  /* 0.12 H */
	transform-origin: 50% 50%;
	animation: thematiq-brand-motion-press 16s cubic-bezier(0.2, 0.8, 0.2, 1) infinite both;
	pointer-events: none;
}

/* the stamp at 11.2 s of the 16 s cycle; the ring that grows out of it lives in the SVG on the same clock */
@keyframes thematiq-brand-motion-press {
	0%, 70% { transform: scale(1); }
	71.5% { transform: scale(1.16); }
	75%, 100% { transform: scale(1); }
}

@media (max-width: 759px) {
	body#body-login::before { min-height: 940px; background-size: 390px 940px; }
	body#body-login::after { top: 128px; right: 8px; width: 52px; height: 26px; font-size: 13px; border-radius: 3.25px;
		-webkit-mask-image: radial-gradient(circle 3.12px at 0 68%, transparent 99%, #000 100%);
		mask-image: radial-gradient(circle 3.12px at 0 68%, transparent 99%, #000 100%); }
	/* the strip of tabs sits above the card on a phone: the card moves down to y 176 */
	body#body-login .wrapper { padding-top: 96px; }
}

@media (prefers-reduced-motion: reduce) {
	body#body-login::before { background-image: var(--brand-motion-image-still); }
	body#body-login::after { animation: none; }
}
```

The dark scheme (`@media (prefers-color-scheme: dark)` on the login page, which has `data-themes=""`): the band `#0a0b2e`, the SVG's field stroke `#2a2c6e` (a second SVG asset, or the same SVG reading `currentColor` for the stroke with `color` set on the pseudo-element), the EU tag unchanged (yellow on `#0a0b2e` is 16 : 1).

## The SVG assets

Four files under `img/brand-motion/officeeu/`: `label-line.svg` (1440 by 1020), `label-line-still.svg`, `label-line-phone.svg` (390 by 940), `label-line-phone-still.svg`. Each is the `<svg>` of the flattened board (`preview/screens/boards/officeeu-SignInSignature.html` and `-SignInSignaturePhone.html`: the band rect, the row of four large band tags, the thirteen pale and five solid desk tags (each solid tag and each tab with the soft-light sheen gradient and the filled white glyph of the product icon on office.eu, the detail lines in the product colour) with their glyphs, the EU chips, the seven tabs with their glints, the stamp ring) with the board's `.oe-sig` rules moved inside the SVG as its own `<style>`: `oe-sig-sway` (8 s), `oe-sig-tab` and `oe-sig-tab-light` (16 s, delays 0 to 8.4 s), `oe-sig-chip` (16 s, on from 70 % to 94 %), `oe-sig-ring` (16 s, 70 % to 78 %). The two custom properties the board reads for light and dark (`--oe-sig-band`, `--oe-sig-outline`, `--oe-sig-pale`, `--oe-sig-shadow`) become literals, so the dark scheme is a second pair of files (band `#0a0b2e`, outlines `#2a2c6e`, pale tags at 22 %) that the dark media query selects.

The still files drop every animation and set `.oe-chip { opacity: 1 }`. The "EU" on the chips is `<text>` in Montserrat on the board; inside a background image no web font loads, so the asset carries the two letters as paths (or `font-family: system-ui` bold, which is what the board falls back to). The drop shadow under the solid tags is a `filter: drop-shadow()`, static, allowed. No script, no external reference, about 12 KB each. The geometry of every path comes from one function (the tag of `Concept.md`), so a lane that prefers to generate the files can copy `renderVals()` from `SignInSignature.dc.html`.

## The tokens

The set file (`css/tokens/officeeu.css` and the override `css/token-overrides/officeeu.css`) names the motion once, in the engine's own vocabulary:

```
--brand-motion: on
--brand-motion-kind: label                        /* new kind; brand-motion-stripe.css yields to it like it yields to grid */
--brand-motion-loop: 16s                          /* the cycle; the sway underneath runs at 8s, half of it */
--brand-motion-easing: cubic-bezier(.2, .8, .2, 1)
--brand-motion-image: url(../img/brand-motion/officeeu/label-line.svg)
--brand-motion-image-still: url(../img/brand-motion/officeeu/label-line-still.svg)
--brand-motion-surface: body
```

`css/brand-motion-stripe.css` gets one more `@container style(--brand-motion-kind: label)` block that silences the stripe fill, the same as the `grid` block. The stripe on the card itself stays as it is (`brand_stripe_placement: header-and-login`): it is the line the tabs hang from.

## What to check on the built page

- Nothing on the page itself animates: `[...document.querySelectorAll('*')].filter(e => getComputedStyle(e).animationName !== 'none')` is empty (the motion is inside the background image), and the pseudo-element's `animationName` is `thematiq-brand-motion-press`. On the board the same check lists exactly the 29 animated SVG groups and the EU tag.
- Under `prefers-reduced-motion: reduce` the still image is on the page and `::after` has `animation: none`; on the board, 0 elements animate and all 7 chips are on.
- Contrast is unchanged in every frame: nothing moves under text; no pale tag lies under the card; the footer line sits on the plain ground; navy on yellow 15.5 : 1.
- The boards ran the axe gate on 18 December 2026 (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa): `officeeu-SignInSignature: axe clean; targets<24px: 0`, the same for `SignInSignatureDark`, `SignInSignaturePhone` and `SignInSignaturePhoneDark`.
