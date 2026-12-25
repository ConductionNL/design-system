# Build map: the item shape of Office EU (the tag) in place of the Conduction hexagon

What a thematiq lane sets so that every item in the Office EU set takes the tag of `Concept.md` and `ItemShape` (`ItemShapeDark`): avatars, the calendar's today marker, file tiles, list markers, the icon ground of a notification. Measured 18 December 2026: the CSS inventory of thematiq `main` (`e3928f51c`) and the running Office EU demo (`localhost:8820`, read-only, as youssef.achahbar).

## Where the hexagon shows today

On the demo, logged in, the Calendar app draws today's number in the mini month as a hexagon: `#app-navigation-vue .thematiq-calendar-month button[data-thematiq-today]`, 30 by 34, "18". That is the one hexagon a user of the Office EU demo sees on the apps installed there (the scan of Calendar, Files, Mail, Contacts, Talk, Deck, Notes, Tasks, Tables, Settings and the Dashboard found no other element with the hexagon clip-path; the two other `polygon(` hits are the triangular pointers of the quick-add and notifications menus, not hexagons).

The hexagon is not a Conduction-only rule, though: it is written into thematiq's per-app workplace styles for every set, so the moment a demo installs Contacts with contacts, Deck with boards or Talk with avatars, it appears there too. The full inventory, from `css/workplace-apps/*.css` and `css/token-overrides/conduction-new.css`:

| app | selector | hex size today | tag size |
|---|---|---|---|
| calendar | `:is(#content, #content-vue).app-calendar #app-navigation-vue .thematiq-calendar-month button[data-thematiq-today]` | 30 x 34 | 32 x 32 |
| calendar | `:is(#content, #content-vue).app-calendar .fc-day-today .fc-col-header-cell-cushion .thematiq-day-number` | 32 x 37 | 32 x 32 |
| files | `:is(#content, #content-vue).app-files tr.files-list__row .files-list__row-icon` | 32 x 37 | 32 x 32 |
| files | `:is(#content, #content-vue).app-files .app-sidebar-header__figure` | 48 x 55 | 96 x 96 (the board) or 48 x 48 |
| files | `.file-picker .file-picker__name-container > :first-child` | 28 x 32 | 28 x 28 |
| contacts | `:is(#content, #content-vue).app-contacts .contacts-list__item-icon .avatardiv` and its `img` | 40 x 46 | 40 x 40 |
| contacts | `:is(#content, #content-vue).app-contacts .contact-header-avatar__photo` and its `img` | 75 x 86 | 75 x 75 |
| contacts | `:is(#content, #content-vue).app-contacts .related-resources .empty-content__icon` | 64 x 74 | 64 x 64 |
| mail | `:is(#content, #content-vue).app-mail :is(.envelope-list, #mail-message) .avatardiv` | 40 x 46 | 40 x 40 |
| spreed | `:is(#content, #content-vue).app-spreed :is(.avatar, .avatardiv, .conversation-icon img, .avatar-wrapper):not(.avatardiv__user-status)` | as drawn | square, as drawn |
| spreed | `:is(#content, #content-vue).app-spreed .avatardiv__user-status` | 12 x 14 | 12 x 12 |
| spreed | `:is(#content, #content-vue).app-spreed .rich-text--wrapper-markdown ul > li::before` | 10 x 12 | 10 x 10 |
| spreed | `:is(#content, #content-vue).app-spreed .rich-text--wrapper-markdown ol > li::before` | 22 x 25 | 22 x 22 |
| deck | `:is(#content, #content-vue).app-deck #app-navigation-vue .app-navigation-entry__icon-bullet > div` | 14 x 16 | 14 x 14 |
| deck | `:is(#content, #content-vue).app-deck .board-wrapper .controls .board-bullet`, `.board-list-bullet` | 16 x 18 | 16 x 16 |
| deck | `:is(#content, #content-vue).app-deck .card .card-labels .labels li::before` | 8 x 9 | 8 x 8 |
| deck | `:is(#content, #content-vue).app-deck .vs__selected .tag::before`, `:root[data-thematiq-deck-card='open'] .modal-mask .vs__selected .tag::before` | 10 x 11 | 10 x 10 |
| deck | `:is(#content, #content-vue).app-deck .card .badge-right .avatardiv` | as drawn | square |
| notes | `:is(#content, #content-vue).app-notes :is(.save-status.saved, .save-status.error, .save-status.saving) button::before` | 12 x 14 | 12 x 12 |
| notes | `:is(#content, #content-vue).app-notes .tiptap.ProseMirror ul:not(.contains-task-list, [data-type]) > li::before` | 10 x 12 | 10 x 10 |
| settings | `:is(#content, #content-vue).app-settings .preview-card__avatar` and its `img` | 106 x 122 | 106 x 106 |
| tables | `:is(#content, #content-vue).app-tables #app-navigation-vue :is(li[data-cy='navigationTableItem'], li[data-cy='navigationContextItem']) > .app-navigation-entry .app-navigation-entry-icon` | 24 x 28 | 24 x 24 |
| tables | `:is(#content, #content-vue).app-tables #app-navigation-vue .app-navigation-entry__utils .avatardiv`, `.custom-table .cell-usergroup .avatardiv` | 24 x 24 | 24 x 24 |
| tables | `:is(#content, #content-vue).app-tables #app-sidebar-vue .share-internal-link__icon` | 40 x 46 | 40 x 40 |
| tables | `:is(#content, #content-vue).app-tables #app-sidebar-vue ul.sharedWithList .avatardiv` | 40 x 40 | 40 x 40 |
| tasks | `:is(#content, #content-vue).app-tasks #app-navigation-vue .app-navigation-entry__icon-bullet`, `.heading__icon-bullet` | 14 x 16 | 14 x 14 |
| tasks | `:is(#content, #content-vue).app-tasks .task-body__icons .calendar__indicator` | 10 x 12 | 10 x 10 |
| shell (conduction-new only) | `#header #notifications .header-menu__trigger:has(.notification__dot)::after` 10 x 12, `.thematiq-user-chip__avatar` 36 x 41, `#notifications .header-menu__wrapper::before` 14 x 16, `#notifications .notification-subject > .image` 36 x 41, the dialog close icon | hex | these are scoped to the Conduction set and do not reach Office EU; listed so the lane knows where the shell would draw one if the scope ever widens |

A hexagon is 2 / sqrt(3) taller than wide; the tag is square, so every `height` above comes down to the width.

## The tokens

The shape is two declarations, scalable, no SVG. Add to the set's token file (`css/tokens/officeeu.css` stays one flat `:root { }` block; the override `css/token-overrides/officeeu.css` carries the rules):

```
--thematiq-item-shape: label;                                        /* hex | label | circle | square; the per-app sheets read it */
--thematiq-item-shape-radius: 12.5%;                                 /* H / 8 */
--thematiq-item-shape-mask: radial-gradient(ellipse 12% 12% at 0 68%, transparent 98.5%, #000 100%);   /* the notch: 0.12 H at 0.68 H */
```

And the rule every selector above gets in the Office EU scope, in place of its `clip-path`:

```css
@container style(--thematiq-item-shape: label) {
	<selector> {
		clip-path: none !important;
		border-radius: var(--thematiq-item-shape-radius) !important;
		-webkit-mask-image: var(--thematiq-item-shape-mask);
		mask-image: var(--thematiq-item-shape-mask);
		height: <width> !important;   /* where the hex rule set a taller height */
	}
}
```

The cleaner route, since the hexagon is written per app today as `--tq-hex`, `--ct-hex`, `--dk-hex`, `--tq-files-hex`, `--nt-hex`, `--st-hex`, `--tk-hex`, `--tl-hex` and three literal polygons in tasks and mail: replace those eleven definitions by one `--thematiq-item-clip` in the shell, let each app read it, and let the Office EU set override `--thematiq-item-clip: none` together with the radius and the mask above. Then a set chooses its shape in three tokens and no per-app file names a polygon.

Everything else the tag needs is already there: the mask keeps the element's own background (an avatar colour, the primary colour of today, the type colour of a file tile), its `img` child fills it (`object-fit: cover`), and a status dot (`.avatardiv__user-status`) is itself a 12 px tag with the same two declarations and a 2 px ring in the surface colour.

## Sizes on the board

`ItemShape` draws every use at its real size so the lane can compare: avatars 24, 32, 44 and 64 (initials, photo, with a 12 px status tag); the calendar's today number at 32 in the mini month and in the day heading; the file tile at 32 in a row and the sidebar figure at 96; list markers at 10 and numbered markers at 22; the notification icon ground at 40 with the avatar at 32. Light on `#f9f9f9` with white cards, dark on `#06060f` with `#0a0b2e` cards and the dark primary `#8cb9f7` carrying `#111111`.

The boards ran the axe gate on 18 December 2026 (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa): `officeeu-ItemShape: axe clean; targets<24px: 0` and `officeeu-ItemShapeDark: axe clean; targets<24px: 0`.
