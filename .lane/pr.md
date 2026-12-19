## Office EU sign-in: the customer's welcome

Ruben (15 Dec) looked at the live Office EU login (Nextcloud themed by thematiq set officeeu) and asked for way more love: a welcoming portal and personal card, the logo above the form. This PR redesigns board `officeeu/SignIn` and adds its phone view, its two states and its dark scheme.

The reader is a customer of Office EU (a small company's employee or one person), signing in to their own Office EU workplace. The page opens like office.eu itself: a navy band with the white wordmark and two lines on what Office EU gives them (files, documents and calendar in one place; hosted in the EU, under European law). The white card sits over the band's edge: "Welkom terug", labels above two fields with one even 1 px edge and a 2 px focus ring that follows the corners (no double outline), "Onthoud mij", the blue "Inloggen", and "Inloggen met een apparaat" and "Wachtwoord vergeten?" as quiet links. Under the card the demo notice as the small EU tag plus one calm line; at the foot Office EU's own links (Office EU, Juridisch, Privacy, Open source, Cookies, middle dots, no dash) and the service line.

### Boards

- `officeeu/SignIn` (1440): the default state
- `officeeu/SignInPhone` (390): the same page on the phone
- `officeeu/SignInStates` (1440): wrong password (red edge and ring, the explanation under the field) and "Inloggen met een apparaat" (account field, what the browser will ask, back)
- `officeeu/SignInDark` (1440): the dark scheme (ground `#06060F`, band `#0A0B2E`, card `#1B1D49`, fields `#0A0B2E`)

https://identity.conduction.nl/screens/boards/officeeu-SignIn.html?ds=officeeu
https://identity.conduction.nl/screens/boards/officeeu-SignInPhone.html?ds=officeeu
https://identity.conduction.nl/screens/boards/officeeu-SignInStates.html?ds=officeeu
https://identity.conduction.nl/screens/boards/officeeu-SignInDark.html?ds=officeeu

### Buildable as thematiq CSS

`screens-src/officeeu/tokens/README.md` now carries a copy-pasteable build contract for `css/token-overrides/officeeu.css` over Nextcloud 34's real login markup (`body#body-login`, `#header .logo`, `.guest-box.login-box`, `form.login-form`, `.input-field__*`, `.button-vue--primary`, the tertiary buttons, `footer.guest-box`). Three things CSS cannot do are named there: the dash in the footer (Nextcloud writes `name – slogan` as one text node, so the slogan goes empty and the two extra links come from guest navigation entries), the demo notice (one tiny generic thematiq option: a `login_notice` text rendered after `#login`), and the band's text in one language (`content: var(--officeeu-login-tagline)` is a CSS string; the same listener can render a translatable line instead).

### Brand sources and licence basis

Unchanged from the set: every colour, radius and the typeface from office.eu's live CSS; the logos verbatim from office.eu; Montserrat under SIL OFL 1.1. Office EU (EUfforic Europe B.V., The Hague) is a partner; Ruben confirmed on 12 Dec 2026 that the full brand may be used for Office EU's own environment, its customer environments and its client portal. The copy about Office EU follows office.eu's own words (built on Nextcloud Hub, data in the EU, run by EUfforic Europe B.V.). No other operator is named.

### Contrast (WCAG AA, measured)

| pair | ratio |
|---|---|
| white band text on navy `#020434` / muted `#B8B9CC` on navy | 19.6 / 10.1 : 1 |
| navy `#020434` on yellow `#FFE600` (the Demo tag) | 15.5 : 1 |
| ink `#181D27` labels / text `#2E2E39` / muted `#535862` on white | 16.9 / 13.4 / 7.1 : 1 |
| link `#175CD3` on white / on the ground `#F9F9F9` | 6.0 / 5.7 : 1 |
| white on the button `#1570EF` | 4.6 : 1 |
| error text `#BF000F` on white, and the red edge (UI) | 6.5 : 1 |
| field edge `#717680` and focus ring `#1570EF` on white (UI) | 4.6 / 4.6 : 1 |
| dark: white heading / `#E4E4EF` text / `#B8B9CC` muted on the card `#1B1D49` | 15.9 / 12.6 / 8.2 : 1 |
| dark: link `#2E90FA` on the card `#1B1D49` / on the band `#0A0B2E` | 4.9 / 5.9 : 1 |
| dark: field text `#E4E4EF` on `#0A0B2E`, edge `#B8B9CC` (UI), ring `#2E90FA` on the card (UI) | 15.1 / 9.9 / 4.9 : 1 |

### Verified

- `build.py --only` for the four boards, exit 0; `board_fresh.py` fresh for all four.
- Rendered headless at 1440 (SignIn, SignInStates, SignInDark) and 390 (SignInPhone) and looked at each; fixed the states board's height and the dark card's colour after looking.
- `i18n.py extract --app officeeu`, English filled for every new string, `i18n.py index`; `_common.json` dropped no key against `origin/main` (43 keys the extract would have dropped were put back).
- `git diff origin/main` on `screens.json` touches only `officeeu/SignIn*`.
- `scripts/screens` unit tests: 38 of 39 pass; `test_aliases.test_new_names_are_unique_and_never_old` fails on `main` too (inherited).
- `capabilities.py` and `components.py` not run, as the brief says.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
