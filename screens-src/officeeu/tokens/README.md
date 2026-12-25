# Office EU token set

The house style of [Office EU](https://office.eu), the European office suite of EUfforic Europe B.V. (The Hague), built on Nextcloud Hub. Office EU is a partner of Conduction; Ruben confirmed on 12 December 2026 that the full brand, logo included, may be used for Office EU's own environment, its customer environments and its client portal. The boards under `screens-src/officeeu/` draw this set; the gallery picker offers it as `?ds=officeeu`.

| file | one line |
|---|---|
| `officeeu.css` | plain CSS custom properties (`--oe-*`), light on `:root`, dark under `:root[data-theme="dark"]`; the record of the design, every value from office.eu's live CSS |

## What it is

Office EU looks like its website: a navy bar on top, white pages on a near-white ground, one bright blue for everything you can press, Montserrat throughout, generous rounded corners, and the yellow EU tag from the logo as the one warm accent.

- **Navy `#020434`** (`.bg-brand-navy`) is the identity: the header bar of the workplace and the site, every heading, the footer, the tag on a light ground.
- **Blue `#1570EF`** (`.bg-brand-blue`) is the one action colour: buttons, the active rail, focus, checked states, the progress fill. Hover and link text `#175CD3`.
- **Yellow `#FFE600`** is the EU tag of the logo. It is the brand's own element: a label with a round notch on its left, always with navy text. The set uses it for counters, "today", the step you are on, and the end of the tag line.
- **Teal `#00979E`** (`.bg-brand-teal`) marks what is live: a dot, an icon, the "live" segment. Never text: as text it becomes `#007A80`, a derived value.
- **Neutrals** are the site's: ink `#181D27`, body `#2E2E39`, muted `#535862`, placeholders `#717680`, the card edge `#E4E4EF`, the hairline `#E9EAEB`, soft `#EFF0F7`, the ground `#F9F9F9`.
- **Shape:** 8 px on controls and fields, 16 px on cards, 24 px on hero images, pills for eyebrows and chips. The site uses 6, 10, 16 and 24 px.
- **Type:** Montserrat, 400 for text, 500 for labels and navigation, 600 for headings and buttons, 700 only on the biggest numbers. Sizes 13/20, 14/22, 15/24, 16/26, 18/28; headings 44/52, 32/40, 24/32, 20/28, 18/26.
- **Motif, the tag line:** a 4 px navy line across the page that ends in a 96 px yellow block, like the wordmark that ends in the tag. It opens every page of the workplace, the sign-in card and the portal footer. On another set's boards `screens.css` draws it from `headerStyle: "officeeu"`.
- **The tag** as a component: `border-radius: 6px`, a 10 px round notch cut into the left edge (drawn as a radial-gradient mask-free pseudo element: a circle in the ground colour), navy on light, yellow on dark; counters are the small tag (20 px high), the step marker the large one.
- **Elevation:** cards are flat with a 1 px edge; the app menu, popovers and the sign-in card cast `0 2px 8px rgba(2, 4, 52, 0.05)`, the site's own shadow.
- **Dark:** grounds `#06060F` and `#0A0B2E`, raised `#1B1D49`, text `#E4E4EF`, muted `#B8B9CC`, link `#2E90FA`, the tag stays yellow. All four values sit in office.eu's CSS.

## EU Drive: the Files boards

The `Files*` boards draw Nextcloud Files as EU Drive, office.eu's live product. They are a theme plus light overrides of Files, not another app: the left navigation is Files' own tree (All files, Recent, Favourites, the three share views, Tags, Deleted files) with the storage quota and an "Opgeslagen in de EU" line; the breadcrumbs, the New button, the list, the grid, the selection bar, the details sidebar with its four tabs and the viewer are the Files components in the set's tokens.

- **Folders** are the action blue `#1570EF`, as Nextcloud colours them with the primary. **Files** carry a 32 px square in the colour of the product that opens them: EU Docs `#491C84`, EU Spreadsheet `#7D4E24`, EU Presentation `#00979E`, images `#AA0059`, PDF and text `#535862`. The squares hold a white line icon only, never text, because white on the presentation teal is 3.55 : 1 (a UI graphic, not text).
- **Thumbnails** in the grid are a product-coloured 6 px strip and a tinted ground (`#F4EFFA`, `#F7F1EC`, `#E9F6F6`, `#F9EEF4`, `#EFF0F7`) with a white page on it; the first line of the page is in the product colour. The build lane replaces them with real previews; the strip and the tint stay.
- **Selection** is the blue tint `#EFF8FF` with the 4 px blue rail, the same as a selected case in Dossiq; the selection bar sits on `#EFF8FF` with a `#B2DDFF` edge.
- **Today** and **the current version** carry the small EU tag; a search match is `<mark>` in the tag's yellow with navy text.
- **The EU data residency note** is the teal shield `#007A80` with text on the soft ground `#EFF0F7`; it appears in the sidebar quota block, under the list, in the Sharing tab and in the viewer.
- **The viewer** keeps the navy header, adds a white document bar and a white toolbar, puts the page on `#EFF0F7` and the comments to the right. The page opens with the tag line.

## Sign-in: the customer's welcome (boards SignIn, SignInPhone, SignInStates, SignInDark)

The sign-in page belongs to a customer of Office EU, a small company or one person, not to Office EU's own team. It is their front door, so it says what Office EU gives them and then gets out of the way. Office EU's own site opens with a navy header, and so does this page.

- **The navy band** (`#020434`) is the top 300 px of the page: the tag line along its top edge (the yellow block alone shows, the navy line is the band), the white wordmark with the yellow tag at 48 px, and two lines in Montserrat 500 17/26: what Office EU gives you in white, where it runs in `#B8B9CC`. On the phone the band is 40 px wordmark and 15 px text.
- **The card** overlaps the band's lower edge by 64 px, so the page reads as one piece: 440 px wide, white, 16 px corners, a 1 px `#E4E4EF` edge and the site's shadow, 32 px padding. Inside: "Welkom terug" 24/32 navy 600 and one line in `#535862`, labels above the fields in 14 px 600 ink, two 48 px fields, the checkbox, the blue button, two quiet links.
- **The field** has one even 1 px `#717680` edge, 8 px corners, white; hover turns the edge navy; focus turns it blue and adds a 1 px blue box-shadow, so the ring is 2 px and follows the corners. No second outline, no gap. The password field keeps its eye at the right, 40 by 40 on a 6 px corner.
- **The error** (wrong password) is the same field with a `#BF000F` edge and the same 2 px ring in red, and a 13 px line in `#BF000F` under it with the alert icon. Nothing shakes.
- **Quiet links** ("Inloggen met een apparaat", "Wachtwoord vergeten?") are 14 px 500 in the link blue with a 40 px tap height and no fill; hover gives them the soft ground `#EFF0F7` and navy text.
- **Inloggen met een apparaat** is the same card with its own heading, the account field, a soft `#EFF0F7` block with the fingerprint icon that says what the browser will ask, the button and one quiet link back.
- **The demo notice** sits under the card as the small EU tag reading "Demo" and one 13 px line in `#535862`. Nothing else on the page says demo.
- **The footer** is one 13 px line of Office EU's own links ("Office EU" in navy 600, then Juridisch, Privacy, Open source, Cookies in `#535862` 500, separated by middle dots, never a dash) and the service line under it.
- **Dark:** ground `#06060F`, band `#0A0B2E`, card `#1B1D49` without an edge (the raised navy is the edge), fields `#0A0B2E` with a `#B8B9CC` edge and a `#2E90FA` ring, text `#E4E4EF`, muted `#B8B9CC`, links `#2E90FA`, the button and the EU tag unchanged.

### Build contract for thematiq (Nextcloud 34, `css/token-overrides/officeeu.css`)

Everything above is plain CSS over Nextcloud's own login markup: `body#body-login > .wrapper > .v-align > header > #header.header-guest > .logo`, then `.guest-content > #login > .guest-box.login-box > .login-box__wrapper > form.login-form > fieldset.login-form__fieldset` with `h2.login-form__headline`, `.input-field` (NcTextField and NcPasswordField, `.input-field__main-wrapper`, `.input-field__input`, `.input-field__label`), `.checkbox-radio-switch` (NcCheckboxRadioSwitch), the primary `.button-vue--primary.button-vue--wide`, then the two tertiary `.button-vue--tertiary` buttons, and `footer.guest-box > p.info`. The selectors and values:

```css
/* The page: the ground, Montserrat, dark text; theming's background image goes. */
body#body-login { background: var(--officeeu-color-ground) !important; background-image: none !important; color: var(--officeeu-color-text); font-family: var(--nldesign-font-family); }
body#body-login::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 300px; background: var(--officeeu-color-navy); }
body#body-login::after { content: ''; position: absolute; top: 0; right: 0; width: 96px; height: 4px; background: var(--officeeu-color-yellow); }
body#body-login .wrapper { position: relative; max-width: 440px; margin-block: 0 auto; }
/* The logo above the form: the white wordmark on the band, 161 by 48, 64 px from the top. */
body#body-login #header .logo { width: 161px; height: 48px; margin: 64px auto 0; background-image: url('../../img/logos/officeeu.svg') !important; }
/* The band's two lines, set per set as a string token; CSS content takes a custom property. */
body#body-login #header::after { content: var(--officeeu-login-tagline); display: block; margin: 28px auto 0; max-width: 460px; font: 500 17px/1.55 var(--nldesign-font-family); color: #ffffff; text-align: center; }
:root { --officeeu-login-tagline: 'Je bestanden, documenten en agenda op één plek. Gehost in de EU, onder Europees recht.'; }
/* The card over the band's edge; the NL Design sheet's logo on the card goes (the logo is above). */
body#body-login .guest-box.login-box { width: 100%; max-width: 440px; margin-top: 104px; padding: 32px; border-radius: 16px; border: 1px solid var(--officeeu-color-border); background: #ffffff; box-shadow: 0 2px 8px 0 rgba(2, 4, 52, 0.05); backdrop-filter: none; text-align: start; }
body#body-login .guest-box.login-box::after { display: none !important; }
body#body-login .login-form__headline { text-align: start; font: 600 24px/32px var(--nldesign-font-family); color: var(--officeeu-color-navy); margin: 0 0 20px; }
/* Labels above the fields: the floating label becomes a static one, 14 px 600. */
body#body-login .input-field { margin-block-start: 0; }
body#body-login .input-field__label { position: static !important; transform: none !important; inset: auto !important; margin: 0 0 6px !important; padding: 0 !important; background: transparent !important; font: 600 14px/20px var(--nldesign-font-family); color: var(--officeeu-color-ink); }
body#body-login .input-field__main-wrapper { display: flex; flex-direction: column-reverse; height: auto; padding: 0; }
/* One even border per field and a ring that follows the corners; the wrapper's ring goes. */
body#body-login .input-field__input { height: 48px; padding-inline: 14px; border: 1px solid var(--officeeu-color-field) !important; border-radius: 8px; box-shadow: none !important; outline: 0 !important; background: #ffffff; font-size: 15px; color: var(--officeeu-color-ink); }
body#body-login .input-field__input:hover:not(:focus) { border-color: var(--officeeu-color-navy) !important; }
body#body-login .input-field__input:focus, body#body-login .input-field__input:focus-visible { border-color: var(--officeeu-color-blue) !important; box-shadow: 0 0 0 1px var(--officeeu-color-blue) !important; }
body#body-login .input-field--error .input-field__input, body#body-login .input-field__input:user-invalid { border-color: var(--nldesign-color-error) !important; box-shadow: 0 0 0 1px var(--nldesign-color-error) !important; }
body#body-login .input-field__helper-text-message { color: var(--nldesign-color-error); font-size: 13px; padding-inline: 0; }
body#body-login .input-field__trailing-button { inset-block-start: 4px; inset-inline-end: 4px; }
body#body-login .login-form__fieldset { gap: 20px; }
/* The primary button and the two quiet ones. */
body#body-login .button-vue--primary { height: 48px; border-radius: 8px; font: 600 16px var(--nldesign-font-family); }
body#body-login .login-box__wrapper .button-vue--tertiary, body#body-login .login-box__wrapper .button-vue--tertiary-no-background { min-height: 40px; background: transparent; color: var(--nldesign-color-link); font-weight: 500; font-size: 14px; }
body#body-login .login-box__wrapper .button-vue--tertiary:hover { background: var(--officeeu-color-soft); color: var(--officeeu-color-navy); }
/* The footer: no blur, no box; the entity name in navy, the legal links in muted, the middle dots stay. */
body#body-login footer.guest-box { background: transparent; box-shadow: none; backdrop-filter: none; padding: 24px; font-size: 13px; color: var(--officeeu-color-muted); }
body#body-login footer .entity-name { color: var(--officeeu-color-navy); font-weight: 600; }
body#body-login footer a.legal { color: var(--officeeu-color-muted); font-weight: 500; }
```

Dark (`@media (prefers-color-scheme: dark)` in the two scopes the file already uses): `body#body-login` ground `#06060f`, `::before` `#0a0b2e`, the card `#1b1d49` with no edge and no shadow, the fields `#0a0b2e` with a `#b8b9cc` edge and a `#2e90fa` ring, text `#e4e4ef`, the headline white, the quiet links `#2e90fa`, the footer `#b8b9cc`.

Three things CSS cannot do, each stated so thematiq can decide:

1. **The dash in the footer.** Nextcloud's theming writes `name – slogan` as one text node (`ThemingDefaults::getShortFooter`). CSS cannot remove the dash, so the demo instance leaves the slogan empty; the footer then reads "Office EU · Juridisch · Privacy", the links from theming's imprint and privacy URLs. The two further links (Open source, Cookies) are guest navigation entries (`INavigationManager::TYPE_GUEST`), which theming appends to the same line with a middle dot: thematiq registers them per set.
2. **The demo notice.** The slogan was the only place to say "demo", and it carried the dash. One tiny generic thematiq option replaces it: a `login_notice` text setting (admin, per instance, empty by default) that a `BeforeLoginTemplateRenderedEvent` listener renders as `<p class="thematiq-login-notice">` after `#login` with a leading `<span class="thematiq-login-notice__tag">` for the set to style. Officeeu styles the span as the small EU tag and the line in `#535862` 13 px.
3. **The band's text in one language.** `content: var(--officeeu-login-tagline)` is a CSS string, so it shows the set's Dutch line to every user. If the band must follow the user's language, the same `login_notice` listener renders it as `<p class="thematiq-login-tagline">` from a translatable string, and the `::after` rule goes.

## Contrast (WCAG 2.x, measured)

Pairs added by the sign-in boards (all others on this page are in the tables below):

| pair | ratio |
|---|---|
| white band text on navy `#020434` / muted `#B8B9CC` on navy | 19.6 / 10.3 : 1 |
| navy `#020434` on yellow `#FFE600` (the Demo tag) | 15.5 : 1 |
| error text `#BF000F` on white, and the red field edge (UI) | 6.5 : 1 |
| focus ring `#1570EF` on white (UI) / field edge `#717680` on white (UI) | 4.6 / 4.6 : 1 |
| dark: white heading and `#E4E4EF` text on the card `#1B1D49` | 15.7 / 12.6 : 1 |
| dark: muted `#B8B9CC` on the card `#1B1D49` / on the ground `#06060F` | 8.2 / 10.4 : 1 |
| dark: link `#2E90FA` on the card `#1B1D49` / on the band `#0A0B2E` | 4.9 / 5.9 : 1 |
| dark: field text `#E4E4EF` on the field `#0A0B2E`, its edge `#B8B9CC` (UI), its ring `#2E90FA` on the card (UI) | 15.1 / 9.9 / 4.9 : 1 |
| dark: error text would need `#FDA29B` on `#1B1D49` (8.2 : 1); `#BF000F` is not used on dark | 8.2 : 1 |

The dark tag line `#1B1D49` on the ground `#06060F` (1.3 : 1) is decorative; the yellow block carries the motif.

Pairs added by the Files boards:

| pair | ratio |
|---|---|
| white icon on EU Docs `#491C84` / EU Spreadsheet `#7D4E24` / image `#AA0059` / grey `#535862` | 11.8 / 7.0 / 7.4 / 7.1 : 1 |
| white icon on EU Presentation `#00979E` (UI graphic only, never text) | 3.55 : 1 |
| docs text `#491C84` on its tint `#F4EFFA` / sheet text `#7D4E24` on `#F7F1EC` / teal text `#007A80` on `#E9F6F6` (the product chips) | 10.4 / 6.3 / 4.6 : 1 |
| navy `#020434` on the search mark `#FFE600` | 15.5 : 1 |
| link `#175CD3` on the soft ground `#EFF0F7` / on the tint `#EFF8FF` | 5.3 / 5.6 : 1 |
| text `#2E2E39` / muted `#535862` on the tint `#EFF8FF` (selected rows, the selection bar) | 12.5 / 6.7 : 1 |
| text `#2E2E39` / muted `#535862` on the soft ground `#EFF0F7` (quota block, the residency note) | 11.8 / 6.3 : 1 |
| dashed drop-zone edge `#717680` on white (UI) | 4.6 : 1 |
| blue folder `#1570EF` on white (UI graphic) | 4.6 : 1 |
| success `#008138` (Opgeslagen) / error `#BF000F` (Verwijderen) on white | 5.0 / 6.5 : 1 |

The thumbnail page edge `#E4E4EF` on a tint and the `#B2DDFF` edge of the selection bar are decorative (1.1 and 1.3 : 1); nothing a user needs relies on them.

Pairs of the set:

| pair | ratio |
|---|---|
| white on blue `#1570EF` (buttons) | 4.57 : 1 |
| white on blue hover `#175CD3` | 5.99 : 1 |
| link `#175CD3` on white / on the ground `#F9F9F9` / on the tint `#EFF8FF` | 5.99 / 5.69 / 5.57 : 1 |
| blue `#1570EF` as text on white | 4.57 : 1 (never on the ground: 4.34) |
| white on navy `#020434` | 19.6 : 1 |
| navy `#020434` on yellow `#FFE600` (the tag) | 15.5 : 1 |
| navy hover `#1B1D49` on yellow | 12.6 : 1 |
| navy on the ground `#F9F9F9` | 18.7 : 1 |
| ink `#181D27` on white | 16.9 : 1 |
| text `#2E2E39` on white / on the ground | 13.4 / 12.7 : 1 |
| muted `#535862` on white / ground / chip `#F5F5F5` / soft `#EFF0F7` | 7.1 / 6.8 / 6.6 / 6.3 : 1 |
| site muted `#414651` on white | 9.5 : 1 |
| placeholder `#717680` on white | 4.56 : 1 (white fields only) |
| field edge `#717680` on white (UI) | 4.56 : 1 |
| teal text `#007A80` on white | 5.1 : 1 |
| teal `#00979E` dot on white (UI graphic) | 3.55 : 1 |
| success `#008138` on white / on `#ECFDF3` | 5.0 / 4.7 : 1 |
| warning `#B54708` on white / on `#FFFAEB` | 5.4 / 5.2 : 1 |
| error `#BF000F` on white / on `#FEF3F2` | 6.5 / 6.0 : 1 |
| white on destructive `#E40014` | 4.9 : 1 |
| dark: text `#E4E4EF` on `#0A0B2E` | 15.1 : 1 |
| dark: muted `#B8B9CC` on `#0A0B2E` / `#06060F` / `#1B1D49` | 9.9 / 10.4 / 8.2 : 1 |
| dark: link `#2E90FA` on `#0A0B2E` / `#06060F` | 5.9 / 6.2 : 1 |
| dark: yellow tag on `#0A0B2E`, navy text on it | 15.1 / 15.1 : 1 |

The card edge `#E4E4EF` (1.3 : 1) and the hairline `#E9EAEB` (1.2 : 1) are decorative; every control has a 1 px `#717680` edge or a filled ground, so no boundary a user needs relies on a hairline. The site's `#D5D7DA` field edge (1.6 : 1) is not used.

## Sources and licences

- **Colour, radius and type values:** office.eu's live site CSS, `https://office.eu/_next/static/chunks/0nt6cdmfhke65.css`, and the workplace shell CSS, `https://app.office.eu/web/assets/index-CaetU_oA.css`, both read on 12 December 2026. The site is a Next.js and Tailwind build with Untitled UI greys and blues plus three brand tokens (`brand-navy`, `brand-blue`, `brand-teal`, `brand-bg`); the values are taken verbatim. The custom properties file is Conduction-made (EUPL-1.2); the brand remains Office EU's.
- **Logos:** `../logos/`, verbatim copies of `https://office.eu/icons/office-eu-logo.svg` (`logo.svg`, navy), `https://office.eu/icons/office-footer-logo.svg` (`logo-wit.svg`, white with the yellow tag) and `https://office.eu/icons/office-eu-product.svg` (`emblem.svg` and `emblem-wit.svg`, the tag alone, 40 by 40). `emblem-grijs.svg` is the mark recoloured `#717680` with white letters. The favicon `https://office.eu/icon.png` is the same mark in navy. Copyright EUfforic Europe B.V.; used with permission as a partner.
- **Typeface:** Montserrat (SIL Open Font License 1.1, Google Fonts), the typeface office.eu serves itself (`@font-face Montserrat` 300 to 600 in its CSS), so no substitute is needed.
- **Product tiles:** the seven app colours of the site's suite row, `/icons/eu-*.svg`: calendar `#AA0059`, spreadsheet `#7D4E24`, email `#02A324`, talk `#0034AA`, drive `#C11605`, docs `#491C84`, presentation `#00979E`. Drawn as flat squares on the boards; the site's own icons are not copied.
- **Nextcloud Files structure** on the `Files*` boards: the navigation views, breadcrumbs, the New menu, list and grid, the selection bar, the details sidebar tabs (Details, Activity, Sharing, Versions) and the viewer follow Nextcloud Files 31 and nextcloud-vue (`NcAppNavigation`, `NcBreadcrumbs`, `NcAppSidebar`). The viewer is drawn as EU Docs, office.eu's announced editor, in a richdocuments-style full-page frame.
- **Facts on the boards:** Office EU is built on Nextcloud Hub (office.eu/partners), is run by EUfforic Europe B.V., Doctor Kuyperstraat 10, 2514 BB The Hague, KvK 98746243 (site footer), won the Computable Award 2026 for tech start-up (office.eu/media), and migrates from Microsoft 365 and Google Workspace through an audriga-backed self-service flow (office.eu/migration). EU Drive is live; EU Docs, EU Spreadsheet, EU Presentation, EU Calendar, EU Talk and EU Email are announced. All customers, people, numbers and amounts on the boards are fictional.
