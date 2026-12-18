# Build map: the signature sign-in (the label line) on the Nextcloud 35 login page

What a thematiq lane adds to make the login page of the Office EU set look like `SignInSignature`, `SignInSignaturePhone` and their dark twins. The form, the logo and the footer are the ones `SignIn.buildmap.md` already maps (measured 17 December 2026 on the Office EU demo, `localhost:8820`, thematiq light workplace); this map only adds the concept of `Concept.md` around them. Nothing here touches the form.

## What the concept needs from the DOM

Nothing new. The whole concept lives in two slots the login page already leaves free in the Office EU set:

| board part | real element | notes |
|---|---|---|
| the navy band with the field of tag outlines, the seven product tabs and the fills that light up | `body#body-login::before` | today the plain `#020434` band of 300 px (`SignIn.buildmap.md`); it becomes the same band with the animated SVG as its background image |
| the yellow EU tag at the right end of the line | `body#body-login::after` | today the 96 by 4 yellow block; it becomes the 96 by 40 tag with the item-shape mask and `content: "EU"` |

The card, the logo, the labels, the fields, the buttons and the footer stay exactly as `SignIn.buildmap.md` sets them. The light workplace's watermark (`login_watermark`, bottom right at 6 %) stays.

## The CSS

```css
/* the band: the field, the tabs and the fills are one SVG background with its own <style> and @keyframes */
body#body-login::before {
	content: "";
	position: absolute;
	inset: 0 0 auto 0;
	/* the SVG is 1440 by 320: the band is its upper 300 px and the tabs hang 20 px over its edge, so the
	   pseudo-element is 320 high and the navy stops at 300 inside the SVG; the lower 20 px are transparent */
	height: 320px;
	background: transparent var(--brand-motion-image) center top / 1440px 320px no-repeat;
	pointer-events: none;
}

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
	animation: thematiq-brand-motion-press 6s cubic-bezier(0.2, 0.8, 0.2, 1) infinite both;
	pointer-events: none;
}

@keyframes thematiq-brand-motion-press {
	0% { transform: scale(1); }
	8% { transform: scale(1.04); }
	20%, 100% { transform: scale(1); }
}

@media (max-width: 759px) {
	body#body-login::before { height: 200px; background-size: 390px 200px; background-position: center top; }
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

Four files under `img/brand-motion/officeeu/`: `label-line.svg` (1440 by 320), `label-line-still.svg`, `label-line-phone.svg` (390 by 200), `label-line-phone-still.svg`. Each is the `<svg>` of the flattened board (`preview/screens/boards/officeeu-SignInSignature.html` and `-SignInSignaturePhone.html`: the `<pattern>` of three tag outlines, the twenty fills with their `animation-delay`, the five stills, the seven tabs with their glyphs), with one `<rect width="1440" height="300" fill="#020434">` under the pattern rect (the board draws the navy on the pseudo-element itself; the asset carries it), and with the board's three rules moved inside the SVG as its own `<style>`:

```css
.oe-field { stroke: #1b1d49; fill: none; stroke-width: 1 }
.oe-fill { fill-opacity: 0; animation: oe-sig-fill 12s ease-in-out infinite both }
@keyframes oe-sig-fill { 0% { fill-opacity: 0 } 6% { fill-opacity: 0.55 } 22% { fill-opacity: 0.55 } 30% { fill-opacity: 0 } 100% { fill-opacity: 0 } }
```

The still file drops the `.oe-fill` paths and shows the `.oe-still` paths at `fill-opacity: 0.45`. No script, no external reference, under 20 KB each, so a browser runs the keyframes inside a `background-image`. The geometry of every path comes from one function (the tag of `Concept.md`), so a lane that prefers to generate the files can copy `renderVals()` from `SignInSignature.dc.html`.

## The tokens

The set file (`css/tokens/officeeu.css` and the override `css/token-overrides/officeeu.css`) names the motion once, in the engine's own vocabulary:

```
--brand-motion: on
--brand-motion-kind: label                        /* new kind; brand-motion-stripe.css yields to it like it yields to grid */
--brand-motion-loop: 12s                          /* the fills; the press is 6s, half the loop */
--brand-motion-easing: cubic-bezier(.2, .8, .2, 1)
--brand-motion-image: url(../img/brand-motion/officeeu/label-line.svg)
--brand-motion-image-still: url(../img/brand-motion/officeeu/label-line-still.svg)
--brand-motion-surface: body
```

`css/brand-motion-stripe.css` gets one more `@container style(--brand-motion-kind: label)` block that silences the stripe fill, the same as the `grid` block. The stripe on the card itself stays as it is (`brand_stripe_placement: header-and-login`): it is the line the tabs hang from.

## What to check on the built page

- The twenty fills and the press are the only things that move: `[...document.querySelectorAll('*')].filter(e => getComputedStyle(e).animationName !== 'none')` lists nothing on the page itself, and the pseudo-element's `animationName` is `thematiq-brand-motion-press`.
- Under `prefers-reduced-motion: reduce` the still image is on the band and `::after` has `animation: none`.
- Contrast is unchanged in every frame: the fills sit under the card or beside it, never under text; white on the darkest fill (`#491c84` at 55 % over `#020434`) stays above 10 : 1; navy on yellow 15.5 : 1.
- The boards ran the axe gate on 18 December 2026 (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa): `officeeu-SignInSignature: axe clean; targets<24px: 0`, the same for `SignInSignatureDark`, `SignInSignaturePhone` and `SignInSignaturePhoneDark`.
