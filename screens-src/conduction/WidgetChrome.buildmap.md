# Build map: the shared widget chrome (WidgetChrome, WidgetChromeDark)

What nextcloud-vue, the manifests and thematiq change so that every widget of Launchpad and of the app dashboards wears the chrome drawn on `conduction/WidgetChrome` and `officeeu/WidgetChrome`. Read against `@conduction/nextcloud-vue` 2.312.2 on 18 December 2026. Ruben's rule (18 Dec): the top right corner of every widget is the ⋯ menu, the "Alle taken" link is centred in the footer, the menu carries the default items and the widget's own actions, and every widget is actionable from its rows.

The Office EU set draws the same chrome with its own tokens and the tag in place of the hexagon; its deltas are in `officeeu/WidgetChrome.buildmap.md`.

## 1. The anatomy: what exists and what is missing

| part on the board | exists today | what must change |
|---|---|---|
| Title left, optional icon | `CnWidgetWrapper` props `title`, `iconUrl`, `iconClass`, slot `title-icon` (`titleIconPosition: 'left'`), coloured by `--cn-widget-icon-color` | nothing; the hex is drawn by thematiq's board look on the header, as on LpToday |
| ⋯ menu top right, 44 px, always present | `CnActionsMenu` inside `CnWidgetWrapper` (`showActions`, default true), `NcActions` with `DotsHorizontal` 20 px, `aria-label` from `actionsMenuLabel` ("Actions") | `.cn-widget-wrapper__actions` must hold ONLY the menu: `headerLink` without a placement, `headerActions` buttons, the `actions` slot and the collapse chevron all sit before it today (`CnWidgetWrapper.vue` lines 100 to 170). Rule: `headerLink` default placement becomes `footer`; `headerActions` move into the menu's first group (see 2); the `actions` slot keeps working for an unsaved inline edit (Save) but is drawn LEFT of the menu and documented as the exception. Menu label becomes "Acties voor {title}" (`actionsMenuLabel` default built from `displayTitle`). Trigger size: `--default-clickable-area` is 34 px in Nextcloud; the board look sets it to 44 px on the trigger (`.cn-look-board .cn-widget-wrapper__actions .action-item__menutoggle`) |
| Rows of 52 px, title is the link, control above it | `CnDataTable` rows with `rowClickRoute` draw the title as a real `<a>` (`rowLinks`, line 332) and `rowActions` in a trailing column through `CnRowActions` | the anchor gets the stretched-link pattern (`::after` over the row) and the actions column `position: relative; z-index: 1`, so the row opens and the control acts. Rows get `min-height: 52px` in the board look |
| Right column: date only when set, today and overdue coloured | `CnCellRenderer.applyBuiltinFormat()` returns `'—'` when `!hasValue` (line 2167); `CnDataTable.cellValue()` honours `col.emptyValue` and `col.emptyValueBy` (lines 2716 to 2728); aggregates return `'—'` (2692, 2695) | the default empty cell becomes `''`; `'—'` only when a column sets `emptyValue: '—'`. Date columns get `format: { style: 'date', relative: 'week' }` with the classes `cn-cell--today` and `cn-cell--overdue` (colour `--color-error`, weight 700; today `--cn-today-ink`) |
| Footer link centred | `headerLink.placement: 'footer'` renders `.cn-widget-wrapper__link-footer` start-aligned (`CnWidgetWrapper.vue` 232 to 241, css 1918 to 1929); `CnObjectListWidget` has its own `viewAllRoute` footer (`.cn-object-list-widget__view-all`, line 276 to 290) and `CnTasksWidget` a `viewAllPlacement: 'footer'` | one footer: `.cn-widget-wrapper__link-footer` becomes `justify-content: center`, link 40 px tall, 12 px side padding, hover ground. `placement` defaults to `footer`; `title` and `actions` placements stay as explicit opt-ins. `CnObjectListWidget.viewAllRoute` and `CnTasksWidget.viewAllRoute` stop drawing their own link and hand it to the wrapper through a provided `cnWidgetFooterLink` (`{ label, route|href }`), the way `headerActions` are provided through `WIDGET_HEADER_ACTIONS` |

## 2. The ⋯ menu: three groups

Order, from the top. The widget's own actions come first because they are the reason to open the menu; `CnActionsMenu` already keeps a `primary-items` slot above the trio for that reason ("a case's Add party belongs above Report a bug").

| group | item (nl label on the board) | exists | source |
|---|---|---|---|
| A: the widget's own actions | "Nieuwe taak", "Afgeronde taken tonen" (tasks); "Nieuw ticket" (tickets); "Nieuwe afspraak" (calendar); "Nieuwe lead" (leads) | partly: `CnActionsMenu` slot `primary-items` and `CnWidgetWrapper` slot `action-items` (after the trio); `CnObjectListWidget` has `createAction` and `allowCreate` as a button in the body or empty state | new manifest key `menuActions` on a widget (shape below). `CnWidgetRenderer` resolves it with `resolveWidgetHeaderActions(widget, context, 'menuActions')` (the resolver already takes the list key) and `CnWidgetWrapper` draws the result in `#primary-items` as `NcActionButton`s, then one `NcActionSeparator` when the list is not empty. `createAction` of an object list is also listed here (label from `addLabel`) so "Nieuwe taak" is in the menu without a second declaration |
| separator | | `NcActionSeparator` | drawn by the wrapper only when group A has items |
| B: the chrome | "Vernieuwen" | yes: `showRefresh`, `CnActionsMenu` Refresh with `cn:widget:refresh` bus | keep; stays first of group B |
| | "Widget aanpassen" | only as the cog in the dashboard's edit mode (`CnDashboardPage.configureWidget`, "Configure widget", line 749) and `CnWidgetEditCog` | new menu item, emits `configure` on the wrapper; `CnDashboardPage` listens and opens the same `CnNcDashboardWidgetForm` it opens from the cog, outside edit mode |
| | "Widget verbergen" | only as a checkbox per entry in `CnDashboardLayoutPanel` (`entry.hidden`, line 58) | new menu item, emits `hide`; `CnDashboardPage` sets `hidden` on that layout entry and saves the layout, the same path the panel's Save uses. Hidden widgets come back through the Widgets button, as today |
| separator | | | always drawn: group B is never empty |
| C: help | "Documentatie" | yes: `showDocumentation`, `documentationUrl` or app docs base + `docsAnchor` | keep, opens in a new tab (`target="_blank"`), ↗ drawn by the board look |
| | "Functie aanvragen" | yes: "Request a feature", forge feature form (`buildFeatureRequestUrl`) | keep |
| | "Probleem melden" | yes: "Report a bug", forge issue form (`buildBugReportUrl`) | keep; the nl label becomes "Probleem melden" (now "Een bug melden" in l10n) |

Today the trio is drawn ABOVE the `action-items` slot; the new order moves the widget's actions up and Refresh under the first separator, so `CnActionsMenu` reorders to: `lead-items`, `primary-items` (+ separator), Refresh, configure, hide, separator, trio, `action-items`. `lead-items` stays at the very top for the tab strip of `CnTabsWidget`.

The menu is `NcActions` with `forceMenu`; width 264 px, item 44 px, icon 20 px muted, label 14 px/500, separator 1 px with 6 px air (board look css on `.cn-widget-wrapper .action-item__menu`). Keyboard: arrows, Escape returns focus to the trigger; NcActions does this.

### Manifest shape for a widget's own actions

The same action shape as `headerActions`, `rowActions` and `bulkActions` (`resolveWidgetHeaderActions`, `actionsDispatcher.js`):

```json
{
  "type": "object-list",
  "title": "Mijn taken",
  "menuActions": [
    { "label": "Nieuwe taak", "icon": "plus", "action": { "type": "open-form", "schema": "nc-task", "register": "tasks" } },
    { "label": "Afgeronde taken tonen", "icon": "check", "action": { "type": "set-filter", "filter": { "status": "done" } }, "visibleWhen": { "field": "@workspace.showDone", "op": "neq", "value": true } }
  ],
  "headerLink": { "label": "Alle taken", "route": "tasks" },
  "content": { "register": "tasks", "schema": "nc-task", "columns": [ "title", { "key": "dueDate", "format": { "style": "date", "relative": "week" } } ], "rowCheck": { "field": "status", "doneValue": "done", "undo": true } }
}
```

`headerActions` keeps working for a card that really wants a button in its title row (a detail page's "Exporteren als CSV"), but on a dashboard the renderer lists them in group A instead of drawing buttons, so the top right stays the menu alone. A widget without `menuActions`, `createAction` or `headerActions` skips group A and its separator.

## 3. Actionable rows

| row type | control | exists | what must be added |
|---|---|---|---|
| task | checkbox left: 44 px button around a 22 px box; checked → 600 ms done state → row leaves (height to 0 in 160 ms) → toast "Taak afgerond · Ongedaan maken" 6 s, `role="status"` | `CnTasksWidget` `variant: 'list'` draws a checkbox that completes the viewer's own task (line 334 to 345) and `completeInPlace`; `CnDataTable` has a `selectable` checkbox column, but that is selection, not completion | `CnObjectListWidget content.rowCheck: { field, doneValue, undoneValue?, undo?: true }`: a leading column type `check` in `CnDataTable` (`cn-table-col--check`, before the title, not the selection column) that PATCHes the object's `field` to `doneValue` through the object store, keeps the row 600 ms with `cn-table-row--done`, then removes it with a height transition (`prefers-reduced-motion`: no transition) and shows `CnUndoToast` (new, or `showUndo` from `@nextcloud/dialogs`) in the widget footer area; undo PATCHes back and re-inserts the row at its index. `aria-label` = "{title} afronden" / "{title} heropenen". Space and Enter act like click |
| customer ticket | primary pill right: "Oppakken" filled for a new ticket, "Beantwoorden" outlined for one waiting on you, nothing for one waiting on the customer | `rowActions` with `inline: true` draws tonal pills (`CnRowActions`, inline variant); `visibleWhen` per action decides on the row | `rowActions: [{ label: 'Oppakken', variant: 'primary', inline: true, visibleWhen: { field: 'status', value: 'new' }, action: { type: 'patch', set: { status: 'open', assignee: '@user' } } }, ...]`. New: `variant: 'primary'` on an inline row action (today the first inline is tonal), and the `patch` action type on the dispatcher if it is not there yet (`api-call` with `method: PATCH` is the fallback). After the patch the row re-renders with the new status, it does not leave |
| calendar event | "Deelnemen" right: filled while the event runs, outlined before it, absent without a call link or after the end | `CnCalendarWidget` draws events; no per-event action | `CnCalendarWidget content.joinAction: { field: 'callUrl', label: 'Deelnemen' }` draws an `<a>` pill when the field is set; `now` is decided from `start`/`end` against the clock the widget already uses for the rail. The row opens the event (`rowRoute`) |
| plain link list | none: the whole row is the link; trailing 16 px arrow, `open-in-new` for another origin | `CnLinksWidget`, `CnQuicklinksWidget`, `CnObjectListWidget` with `rowRoute` | the arrow is drawn by css (`.cn-links-widget__row::after`), external detected from the href origin; `target="_blank"` + `rel="noopener"` for external |

Keyboard: Tab goes title → control → next title. The control sits after the title in DOM order (the title anchor is first in the cell, the control is in the trailing column), except the task checkbox, which is first in the row because it is first on screen: DOM order follows visual order.

## 4. Empty cells

- `CnCellRenderer.applyBuiltinFormat()` and the aggregate fallbacks return `''` instead of `'—'`. The two tests that assert the dash (`CnCellRenderer` and `CnDataTable` aggregates) flip.
- `col.emptyValue` stays the opt-in for a column that wants a placeholder; `col.emptyValueBy` unchanged.
- Dates: `format: { style: 'date', relative: 'week' }` renders Vandaag, Morgen, Gisteren, "Ma 22 dec" inside the week, "15 dec" outside it; `cn-cell--overdue` (past and the row not done) in `--color-error` 700, `cn-cell--today` in `--cn-today-ink` 700 (`#833307` on the Conduction set, `#b54708` on Office EU). The cell is a `<time datetime>`.

## 5. The LpToday widgets

`conduction/LpToday` keeps its three widgets but with this chrome; the board's `headerLink`s ("Alle taken", "Agenda", "Alle issues") move to the footer, the chip "Dossiq · zaaktype Issue" moves into the widget's subtitle (`subtitle` prop), and "Nieuwe taak" moves from the body footer into group A of the menu. Manifest `conduction/LpToday` widget `Mijn taken` = the JSON of section 2 above; `Klanttickets` = object-list over the tickets register with the two `rowActions`; `Vandaag` = `CnCalendarWidget` with `joinAction` and `headerLink: { label: 'Agenda openen', href: '/apps/calendar' }`.

## 6. Hover and focus: one rule for every widget

What draws the hover today:

- `css/kpi-card.css` 300 to 343: `.cn-kpi-card--clickable:hover { border-color: var(--color-primary-element); box-shadow: 0 2px 8px var(--color-box-shadow) }` and `:focus-visible { outline: 2px solid var(--color-primary-element); outline-offset: 2px }`; on a card-fit tile the rule is moved to the wrapper with `.cn-dashboard-page__card-fit:has(.cn-kpi-card--clickable:hover)`. `CnStatWidget` renders as `<a>` or `<router-link>` when `route` / `clickRoute` / `link` is set (`linkTag`, `cn-kpi-card--clickable`).
- `CnWidgetWrapper` has no `:hover` of its own (only `__collapse`, `__header-link` and `__footer-link`). `css/card.css` `.cn-card:hover` (scale 1.01 and a bigger shadow) is the generic card, not the wrapper.
- The blue border a list widget shows on cloud.conduction.nl is NOT in nextcloud-vue 2.312.2, nor in `launchpad/css/launchpad.css` or the local thematiq checkout; it comes from the Conduction token override thematiq serves there (the same `section.cn-card:hover { border-color: #8095bd }` LpToday draws). That is why the list widgets and the KPI cards differ: two sources, two rules.

What changes:

- One rule in nextcloud-vue, on the wrapper: `.cn-widget-wrapper--interactive:hover, .cn-widget-wrapper--interactive:focus-within { border-color: var(--color-primary-element); box-shadow: 0 2px 8px var(--color-box-shadow) }` and `.cn-widget-wrapper--interactive:focus-visible { outline: 2px solid var(--color-primary-element); outline-offset: 2px }`, transition 160 ms, no transform. `CnWidgetRenderer` sets `--interactive` on every widget that has rows, a `headerLink` or a link of its own (a stat card with `route`/`link`).
- `kpi-card.css` drops the `--clickable:hover` border and shadow (the wrapper draws them) and keeps `cursor: pointer`; the card-fit `:has()` exception goes with it. The stat card stays ONE tab stop (the `<a>`), and the wrapper's `:focus-within` draws the same edge as hover while the `<a>` carries the ring.
- thematiq's Conduction override drops its own `section:hover` border rule and only sets the colours (`--color-primary-element` is already the cobalt).

## Sizes and tokens on the board

Card: `--color-main-background`, `--color-border` 1 px, `--border-radius-large` 10 px. Header 60 px (20 px inset left, 8 px right), title 16 px/700 `--color-main-text`, hex 12 × 14 `--cn-accent`. Menu trigger 44 × 44, icon 20, radius 8, hover `--color-background-hover`. Rows ≥ 52 px, 20 px inset, 1 px `--color-border` above, title 14 px/600, context mono 12 px `--color-text-maxcontrast`. Checkbox 22 px box, 2 px `#8095bd` border, radius 4, on: `--color-primary-element`. Pill 32 px, radius 999, 13 px/600. Footer: 1 px rule, link 40 px, 14 px/600 `--color-primary-element`, centred. Toast 44 px, `--color-main-text` ground with the page ground as text, undo underlined 700. Popover 264 px, radius 10, shadow 0 8 24 at 18%.

## Gate

The four boards ran the axe gate on 18 December 2026 (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, `scripts/boards-wcag.mjs` logic, the Office EU boards in their own design system `?ds=officeeu`):

```
conduction-WidgetChrome: axe clean; targets<24px: 0; height 4956
conduction-WidgetChromeDark: axe clean; targets<24px: 0; height 4956
officeeu-WidgetChrome: axe clean; targets<24px: 0; height 5131
officeeu-WidgetChromeDark: axe clean; targets<24px: 0; height 5131
```

Under the gallery's default design system (Conduction tokens laid over the tokenized Office EU board) `officeeu-WidgetChromeDark` reports one `color-contrast` on the hover row's mono text (4.44), because the tokenizer maps the Office EU soft ground to a role the Conduction set fills with a dark orange; in the Office EU system itself it is clean.
