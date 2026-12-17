# Build map: the Nextcloud shell (header, app menu, app navigation) in the Office EU set

What a thematiq lane sets to make the shell of Nextcloud 35 look like the boards `Header`, `AppMenu` and `Sidebar` and their dark twins `HeaderDark`, `AppMenuDark` and `SidebarDark`. Every row maps a board part to an element Nextcloud 35.0.4 renders, measured on 17 December 2026 on the Office EU demo (`localhost:8820`, thematiq set `officeeu`, user `youssef.achahbar`, 1440 x 900 and 390 x 844, light and dark; the DOM dumps are in the lane's `scratchpad/officeeu-design/real/`). CSS only: no node is added, removed or reordered, no text changes. The set's `header_style` is `dark` (Nextcloud's own bar, `token-sets.json`), not `workplace`, so the bar is Nextcloud's `#header` and not thematiq's workplace bar.

The boards draw the DOM as it is: the bar holds the logo, the waffle and the name of the open app, the search field, notifications, contacts and the account avatar. The app menu is the popover grid Nextcloud opens under the waffle. The navigation is the one Files renders.

## Tokens

The boards draw these literals; the set's own `css/tokens/officeeu.css` carries them as `--nldesign-*` and the dark sheet `css/tokens/dark/officeeu.css` the dark values.

| role | light | dark |
|---|---|---|
| bar | `#020434` | `#0a0b2e` |
| bar raised (hover, the search field) | `#1b1d49` | `#1b1d49` |
| bar hairline | `#2e2e39` | `#2e2e39` |
| bar muted text | `#b8b9cc` | `#b8b9cc` |
| ground | `#fafafa` (content `#f9f9f9`) | `#06060f` |
| surface (navigation, cards, popovers) | `#ffffff` | `#0a0b2e` |
| soft (hover, raised) | `#eff0f7` | `#1b1d49` |
| line | `#e9eaeb` | `#2e2e39` |
| ink / text / muted | `#181d27` / `#2e2e39` / `#535862` | `#ffffff` / `#e4e4ef` / `#b8b9cc` |
| primary / link | `#1570ef` / `#175cd3` | `#1570ef` / `#2e90fa` |
| tint / tint edge | `#eff8ff` / `#b2ddff` | `#1b1d49` / `#2e2e39` |
| yellow tag | `#ffe600` with `#020434` on it | the same |

Dark applies under `body[data-themes*="dark"]` and, because the demo's people leave the theme on "default", also under `@media (prefers-color-scheme: dark)` for `body[data-theme-default]`. Today the dark values are not applied in that second case: the demo shows Nextcloud's own dark (`#171717` navigation, `#191919` content) with only the bar in `#0a0b2e`.

## Header (boards `Header`, `HeaderDark`; 1440 x 68)

Measured: `header#header` is 44 px tall at `--header-height: 44px`, `.header-start` (`a#nextcloud > .logo.logo-icon` 107 x 42 at x 14; `nav.app-menu > div > .app-menu__trigger > button.app-menu__waffle` 64 x 44 and `button.app-menu__current-app` 142 x 44 with `.app-menu__current-app-icon` 20 px and `.app-menu__current-app-name` "Bestanden" 15 px 500), `.header-center` (`.unified-search-menu > search.unified-search-input > .unified-search-input__field` 504 x 34 at x 461: the magnify icon, `.unified-search-input__label` "Apps, bestanden, berichten, en meer", `input.unified-search-input__input[role=combobox]`, `.unified-search-input__shortcut` with two `kbd`), `.header-end` (`#notifications button.header-menu__trigger` 74 x 44, `#contactsmenu button` 74 x 44, `nav#user-menu button` 74 x 44 with `.avatardiv.account-menu__avatar` 32 px round and `.user-status-icon` 13 px).

| board part | real element (state) | CSS to set | notes |
|---|---|---|---|
| the bar, 64 px, navy, 4 px tag line on top | `:root { --header-height: 68px }`; `#header { background: #020434; padding-top: 4px; padding-inline: 8px 20px; font-family: Montserrat }`; the tag line is thematiq's brand stripe `#header::after` (`brand-stripe-top.css`: `top: 0; height: 4px; background: linear-gradient(90deg, #020434 0 calc(100% - 96px), #ffe600 calc(100% - 96px))`) | dark: `background: #0a0b2e` | the board is 64 + 4; the demo bar is 44 |
| the white wordmark, 100 x 30 | `#header #nextcloud .logo` (`background-image: url(officeeu-dark.svg)`, the theming `logo_dark`; `width: 100px; height: 30px; margin-inline: 10px`) | `#nextcloud` is 48 px tall with `border-radius: 8px`, hover `#1b1d49` | theming's own logo; no caption, no app name under it (that was the workplace bar) |
| the waffle and the open app | `button.app-menu__waffle`, `button.app-menu__current-app` (`height: 44px; min-width: 44px; padding: 0 8px; border-radius: 8px; color: #ffffff; font: 500 15px Montserrat`), hover and `[aria-expanded="true"]` `background: #1b1d49`; `.app-menu__current-app-icon` 20 px white (the app's icon is a mask, `background-color: #ffffff`) | the name is Nextcloud's app name: "Bestanden", not "EU Drive" |
| the search field, 504 x 40, raised navy | `.unified-search-input__field { height: 40px; border-radius: 8px; background: #1b1d49; border: 1px solid #2e2e39 }`, `.unified-search-input__label { color: #b8b9cc; font-size: 14px }`, `.unified-search-input__input { padding-inline: 42px 80px; color: #ffffff }`, the magnify icon `#b8b9cc`, `.unified-search-input__shortcut kbd { height: 22px; padding: 0 6px; border: 1px solid #2e2e39; border-bottom-width: 2px; border-radius: 6px; color: #b8b9cc; font: 500 12px Montserrat }` | the resting text is Nextcloud's; thematiq's `SearchPlaceholderService` can word it per app when the set carries a placeholder |
| the bell with the yellow dot | `#notifications button.header-menu__trigger` (44 x 44, `border-radius: 8px`, hover `#1b1d49`); the dot is the notifications app's own `.notifications-button__icon` state: `#notifications .header-menu__trigger::after { content: ""; position: absolute; right: 10px; top: 10px; width: 9px; height: 9px; border-radius: 50%; background: #ffe600; border: 2px solid #020434 }` only while `#notifications.notifications-button--has-unread` or the app's own dot element is present | the board's yellow counter of the old bar is gone: Nextcloud shows no count in the bar |
| contacts | `#contactsmenu button` as the bell | |
| the account avatar, 32 px round, online dot | `nav#user-menu button` (44 x 44), `.account-menu__avatar` (`width: 32px; height: 32px; border-radius: 50%`), `.avatardiv__user-status { border: 2px solid #020434 }` | the avatar is Nextcloud's generated image: its colour comes from the person, not from the set; the name and role chip of the old bar belonged to the workplace style and is gone |
| focus on the bar | `#header :is(a, button, input):focus-visible { outline: 2px solid #ffe600; outline-offset: 2px }` | yellow on navy, 15 : 1 |
| phone (390) | `.header-center` collapses to the 34 px search button Nextcloud renders, `.header-end` keeps the three 44 px buttons; nothing to set beyond the bar colour | |

Dropped from the old board, with the reason: the pinned text links Start, EU Drive, EU Email, Klantzaken, Partners (thematiq pins apps to the bar only in the `workplace` header style, which the set does not use), the "EU Drive" product name (the bar shows Nextcloud's app name), the Nieuw button (a workplace-style part), the counter on the bell, the name and role next to the avatar.

## App menu (boards `AppMenu`, `AppMenuDark`; 1440 x 460)

Measured with the waffle open: `.v-popper__popper.app-menu__popover-base > div > div > div.app-menu__popover[role=menu]` 292 x 289 at (53, 44), `div.app-menu__grid` (`padding: 8px`, 4 columns of `a.app-item[role=menuitem]` 69 x 71 with `span.app-icon` 48 px round and `span.app-item__label` 12 px), the open app `a.app-item--active[aria-current=page]`, the App Store tile `a.app-item--outlined > .app-icon--outlined`, then `div.app-menu-actions[role=group]` with `.app-item` tiles that carry `span.app-action-icon` (48 px) and, on one, `span.app-action-icon__indicator` (17 px round).

| board part | real element (state) | CSS to set | notes |
|---|---|---|---|
| the panel, white, 16 px corners, the set's shadow | `.app-menu__popover { width: 372px; padding: 8px; background: #ffffff; border: 1px solid #e9eaeb; border-radius: 16px; box-shadow: 0 2px 8px 0 rgba(2, 4, 52, 0.05) }` and the popper arrow `.app-menu__popover-base .v-popper__arrow-container` in the same white | dark: `background: #0a0b2e; border-color: #2e2e39` |
| the grid, 4 columns, 4 px gaps | `.app-menu__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 0 }` | Nextcloud lays the tiles out in a grid already |
| a tile | `a.app-item { padding: 10px 4px 8px; border-radius: 10px; gap: 6px }`, hover `background: #eff0f7`, `.app-item--active { background: #eff8ff }` | |
| the icon in the product's colour, 48 px, 12 px corners | `.app-icon { border-radius: 12px; box-shadow: none; background: #1570ef }` and per app `a.app-item[href="/apps/dashboard/"] .app-icon { background: #020434 }`, `[href="/apps/office/"]` `#491c84`, `[href="/apps/photos/"]` `#aa0059`, `[href="/apps/calendar/"]` `#00979e`, `[href="/apps/circles/teams"]` `#7d4e24`, `[href="/apps/activity/"]` `#0034aa`; `.app-icon__img { background-color: #ffffff }` (the glyph is a mask) | the outlined App Store tile keeps `box-shadow: inset 0 0 0 2px #e9eaeb` and a `#535862` glyph |
| the label, 12 px 600 | `.app-item__label { font: 600 12px/1.25 Montserrat; color: #181d27 }`, the outlined tile `color: #535862; font-weight: 500` | |
| the actions row | `.app-menu-actions { padding: 8px 0 0; margin-top: 8px; border-top: 1px solid #e9eaeb; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px }`, `.app-action-icon { border-radius: 12px; background: #eff0f7; color: #020434 }`, `.app-action-icon__indicator { background: #ffe600; border-color: #ffffff }` | |

Dropped: the EU apps (EU Docs, EU Spreadsheet, EU Presentation, EU Calendar, EU Talk, EU Email) with their own names, the team section, the tag line inside the panel, the footer with "Appmenu instellen" and the counts. Nextcloud's grid lists the installed apps under their own names; thematiq's `external-apps-in-the-app-menu` adds link tiles only in the workplace style.

## App navigation (boards `Sidebar`, `SidebarDark`; 264 x 820)

Measured on Files: `nav#app-navigation-vue.app-navigation__content` 264 x 848 at x 8, white; `div.app-navigation__search > .app-navigation-search` (50 px: `.app-navigation-search__input input[type=search]` 172 x 30 "Hier zoeken" with the clear button, `.app-navigation-search__actions button` "Opties voor zoekbereik" 64 x 48); `ul.app-navigation-list[aria-label=Weergaven]` (`padding: 8px; gap: 4px`) with `li.app-navigation-entry-wrapper[data-cy-files-navigation-item=…] > div.app-navigation-entry > a.app-navigation-entry-link` (34 px: `.app-navigation-entry-icon` 34 px, `.app-navigation-entry__name` 15 px 500) for `files`, `personal`, `recent`, `favorites`, `shareoverview`, `tags`, `folders` (the collapsible ones 48 px with `button.icon-collapse` 64 x 48) and `trashbin` as `.app-navigation-entry--pinned` with `margin-top: auto`; the open entry `div.app-navigation-entry.active` (already `background: #eff8ff; box-shadow: inset 4px 0 0 #1570ef; border-radius: 0 8px 8px 0`, the link `color: #1849a9; font-weight: 600`); `ul.app-navigation-entry__settings` (80 px) with `li.app-navigation-entry__settings-quota` ("141 KB gebruikt", no bar on the demo because the account has no quota) and the entry "Instellingen voor bestanden".

| board part | real element (state) | CSS to set | notes |
|---|---|---|---|
| the column, 264 px, white, a hairline on the right | `#app-navigation-vue { width: 264px; background: #ffffff; border-right: 1px solid #e9eaeb; font-family: Montserrat }` (the set's `navigation_width: 264` already) | dark `#0a0b2e`, line `#2e2e39` |
| the search field, 40 px, 8 px corners | `.app-navigation-search { padding: 12px 8px 8px; gap: 8px }`, `.app-navigation-search__input .input-field__input { height: 40px; border: 1px solid #717680; border-radius: 8px; padding-left: 38px; font: 400 14px Montserrat }`, its `::placeholder #535862`, the scope button `.app-navigation-search__actions button` 44 x 44 `border-radius: 8px; color: #2e2e39` | the magnify glyph is the field's own leading icon |
| an entry, 42 px, 14 px 500 | `.app-navigation-entry { min-height: 42px; border-radius: 8px }`, hover `background: #eff0f7`, `.app-navigation-entry-link { min-height: 42px; color: #2e2e39; font: 500 14px Montserrat }`, `.app-navigation-entry-icon { width: 42px; height: 42px }` | today 34 px and 15 px |
| the open entry on the tint with the rail | `.app-navigation-entry.active` (`background: #eff8ff; box-shadow: inset 4px 0 0 #1570ef; border-radius: 0 8px 8px 0`), `.active .app-navigation-entry-link { color: #175cd3; font-weight: 600 }` | the demo already has the rail (`navigation-active-rail.css`); the label there is `#1849a9`, the board `#175cd3` |
| the collapse chevron | `button.icon-collapse { width: 44px; height: 44px; color: #535862 }` | |
| a counter as the yellow tag | `.app-navigation-entry__counter { background: #ffe600; color: #020434; height: 20px; border-radius: 5px; padding: 0 7px 0 10px; font: 700 11px Montserrat }` with the notch `::before` (7 px circle in the entry's ground) | Files draws no counters; Dossiq and Pipelinq do |
| Verwijderde bestanden at the foot | `.app-navigation-entry--pinned` keeps Nextcloud's `margin-top: auto` | |
| the quota and the settings entry | `ul.app-navigation-entry__settings { padding: 8px 8px 12px; gap: 4px; border-top: 1px solid #e9eaeb }`, `.app-navigation-entry__settings-quota .app-navigation-entry__name { font-size: 13px; color: #535862 }`, its `progress.progress-bar { height: 6px; border-radius: 3px; background: #eff0f7; accent-color: #1570ef }` (Nextcloud renders the bar only when the account has a quota) | the board's "12,4 GB van 50 GB gebruikt" is Nextcloud's quota text ("12,4 GB van 50 GB gebruikt" when a quota is set) |
| dark | `#app-navigation-vue { background: #0a0b2e; border-color: #2e2e39 }`, entries `color: #e4e4ef`, hover and the open entry `#1b1d49`, the field `background: #0a0b2e; border-color: #b8b9cc` | |

Dropped: the "Nieuw" button on top (Files renders its Nieuw button in the content header, not in the navigation; Dossiq and Pipelinq render `NcAppNavigationNew`, which the board keeps for those apps), the group captions Gedeeld and Meer, the entries Gedeeld met jou, Gedeeld met anderen and Gedeeld via link (Nextcloud 35 folds them under Delingen), the "Opgeslagen in de EU" line under the quota (no element; thematiq writes text only in the menu and the Files details slot), the "Hulp en uitleg" entry.
