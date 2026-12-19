## What this designs

Eight boards that draw Nextcloud Files as **EU Drive**, office.eu's live product, in the existing `officeeu` set (`?ds=officeeu`). They are a theme plus light overrides of Files, not a different app: Files' own navigation tree, breadcrumbs, New menu, list, grid, selection bar, details sidebar with its four tabs and the viewer, in the set's tokens. A new row `rowOeFiles` sits between the workplace row and the portal row.

| board | what you see |
|---|---|
| `FilesList` | folder view, filters, list with product-coloured file icons, three selected rows with the blue rail, selection bar with bulk actions |
| `FilesGrid` | the same folder as a grid: folder tiles, file cards with a thumbnail in the product colour (EU Docs purple, EU Spreadsheet brown, EU Presentation teal) |
| `FilesSharing` | details sidebar on Sharing: people and groups with permissions, public link with expiry and password, the EU data residency note, federation |
| `FilesDetails` | sidebar on Details (preview, properties, tags, shared with, "hoort bij" a Dossiq case) and below it the Versions and Activity tabs |
| `FilesNew` | the New menu open from the sidebar: folder, upload file or folder, document, spreadsheet, presentation, text file, Office EU templates |
| `FilesEmpty` | the empty folder with drop zone, and the first run: welcome, three steps (upload, desktop app, migrate from Microsoft 365 or Google Workspace), the EU promises |
| `FilesViewer` | a document open in EU Docs inside Nextcloud: document bar, formatting toolbar in the office.eu style, the page with the tag line, comments to the right |
| `FilesSearch` | results for "migratie": the term in the top bar, active filter chips, matches marked in the tag's yellow, path per result, people, tags and "also found in" |

Shared parts changed: `Sidebar.dc.html` gains a `files` app (All files, Recent, Favourites; Shared with you / with others / by link; Tags, Deleted files; the storage quota block with "Opgeslagen in de EU"); the pinned-views title and icons became props, so the Dossiq and Pipelinq sidebars render identically. `Header.dc.html` gains a `query` prop (search field value) and the EU Drive pin now opens `FilesList`. DqCases, LpWorkspace and AppMenu were rebuilt; their flattened diff is the pin href and an empty `value=""` only.

NL and EN: eight new catalogues under `preview/screens/i18n/en/officeeu-Files*.json`, every string filled (`i18n.py stats`: officeeu 927/927), the gallery row title and blurb in `_gallery.json`. `extract` dropped 43 `_common.json` keys that belong to boards not rebuilt on this box; they were restored, so `_common.json` loses no key (66 added, 0 dropped, 0 changed).

## Sources and licence basis

Unchanged from the set: every colour, radius and type value comes from office.eu's live CSS (`tokens/README.md`), Montserrat (SIL OFL 1.1), the logos are verbatim copies used with Office EU's permission as a partner (Ruben, 12 Dec 2026). The product colours on the file icons and thumbnails are the seven suite colours of the site. The Files structure follows Nextcloud Files 31 and nextcloud-vue (`NcAppNavigation`, `NcBreadcrumbs`, `NcAppSidebar`, `NcActions`); no Nextcloud artwork is copied. All people, customers, files and numbers are fictional.

## Contrast (WCAG AA, measured)

New pairs, added to `screens-src/officeeu/tokens/README.md`:

| pair | ratio |
|---|---|
| white icon on EU Docs `#491C84` / EU Spreadsheet `#7D4E24` / image `#AA0059` / grey `#535862` | 11.8 / 7.0 / 7.4 / 7.1 : 1 |
| white icon on EU Presentation `#00979E` (UI graphic only, never text) | 3.55 : 1 |
| docs text `#491C84` on `#F4EFFA` / sheet text `#7D4E24` on `#F7F1EC` / teal text `#007A80` on `#E9F6F6` (product chips) | 10.4 / 6.3 / 4.6 : 1 |
| navy `#020434` on the search mark `#FFE600` | 15.5 : 1 |
| link `#175CD3` on the soft ground `#EFF0F7` / on the tint `#EFF8FF` | 5.3 / 5.6 : 1 |
| text `#2E2E39` / muted `#535862` on the tint `#EFF8FF` | 12.5 / 6.7 : 1 |
| text `#2E2E39` / muted `#535862` on the soft ground `#EFF0F7` | 11.8 / 6.3 : 1 |
| dashed drop-zone edge `#717680` on white (UI) | 4.6 : 1 |
| blue folder `#1570EF` on white (UI graphic) | 4.6 : 1 |
| success `#008138` / error `#BF000F` text on white | 5.0 / 6.5 : 1 |

## Implementation notes

For the build lane: each visual decision mapped to a thematiq token, a CSS override of Nextcloud Files, or a new component.

**thematiq tokens (the `officeeu` token set, no Files-specific CSS needed)**
- Folder icon colour: `--color-primary-element` = `--oe-blue #1570EF`; Files colours folders with the primary.
- Selected row, hover row, the active navigation entry: `--color-primary-element-light` = `--oe-blue-tint #EFF8FF`, `--color-background-hover` = `--oe-soft #EFF0F7`, `--color-primary-element-text` = white.
- Page ground, surfaces, hairlines: `--color-main-background #FFFFFF`, `--color-background-dark #FAFAFA` (list header, the workplace ground), `--color-border #E9EAEB`, `--color-border-dark #717680` (field and drop-zone edges).
- Text: `--color-main-text #181D27`, `--color-text-maxcontrast #535862` (sizes, dates, section labels); `--color-text-light #2E2E39`.
- Radii: `--border-radius-element 8px` (controls, menu items), `--border-radius-container 16px` (list card, sidebar cards, popovers), `--border-radius-pill` for chips.
- Type: `--font-face 'Montserrat'`; weights 500 for navigation and 600 for names, headings and buttons via the set.
- Status: `--color-success #008138`, `--color-warning #B54708`, `--color-error #BF000F` with their tints for the share chips (expiry, password) and the Delete action.
- Shadow of popovers (New menu): `--oe-shadow 0 2px 8px rgba(2,4,52,.05)`.
- Focus: `--oe-focus-ring`; the navy header keeps the yellow focus outline from `Header`.

**CSS overrides of Nextcloud Files (one `files.css` in thematiq's officeeu override layer)**
- `.files-list__row` height 54 px, name 600, extension in `--color-text-maxcontrast`; the selected row gets `box-shadow: inset 4px 0 0 var(--color-primary-element)` (the blue rail, same rule as Dossiq's selected case).
- `.files-list__thead` on `#FAFAFA` with 12 px uppercase letter-spaced labels (the set's `.o-th`).
- Selection bar (`.files-list__selected` / `FilesListHeaderActions`): background `--oe-blue-tint`, 1 px `#B2DDFF` bottom edge, actions as tertiary buttons, Delete in `--color-error`.
- `.files-list__row-icon` for files: a 32 px square, radius 8, filled with the product colour by MIME (`application/vnd.openxmlformats-officedocument.wordprocessingml.document` → `#491C84`, spreadsheet → `#7D4E24`, presentation → `#00979E`, image → `#AA0059`, pdf and text → `#535862`), white 18 px line icon; folders keep the primary-coloured folder SVG. Grid view: `.files-list__row-icon-preview` gets a 6 px top strip in the product colour and the tinted ground behind the real preview.
- Breadcrumbs (`NcBreadcrumbs`): 15 px / 500, current crumb navy 600, home as a blue house icon; the "+" New button beside the crumbs becomes a 36 px outlined square.
- `NcAppNavigation`: the set's `.o-nav` rules (42 px rows, 8 px radius, active row in the tint with the rail); counters as the EU tag (`.o-tag` on `.app-navigation-entry__counter`); section captions 11 px uppercase.
- Quota (`NcAppNavigationSettings` area / `.app-navigation-entry__settings-quota`): a soft card with a 6 px progress bar in the primary.
- `NcAppSidebar`: 400 px, tabs 44 px with the 2 px blue underline (`.o-tab`), header with the product square and a 200 px tinted preview strip for office documents.
- Sharing tab: `NcSelect` permission dropdowns as 32 px outlined pills; the public link as a 12 px radius card with chips; the primary "Link kopiëren" button.
- Versions tab: current version row in the tint with the "Huidig" tag; named versions in 600.
- Viewer (`richdocuments` frame): the Collabora toolbar is themed through richdocuments' UI-theming hooks (`--co-primary-element`, Montserrat as UI font); the document bar above it is the Viewer's header (`NcModal` header) restyled: white, 60 px, product square, saved chip, co-editor avatars, Share as primary.
- Search: the Files search view (`?query=`) with `mark` in `--oe-yellow` + navy; filter chips use Files' own `FileListFilter` buttons with `aria-pressed` styling from the set.
- Empty state: `NcEmptyContent` restyled as the dashed drop zone (2 px `#717680`, radius 16) with the folder-in-circle illustration and the primary Upload button.

**New components (not in Files, built as small Vue pieces registered through Files' APIs)**
- `EuResidencyNote`: the teal shield note "Opgeslagen in de EU" (sidebar quota block, under the list, Sharing tab, viewer side panel). One component, four mounts; text from the set's i18n.
- `ProductChipRow`: the "document / rekenblad / presentatie" quick-create chips on the empty state, calling Files' `NewFileMenu` entries for EU Docs, EU Spreadsheet, EU Presentation.
- `FirstRunCard`: the welcome card with the tag line, the three steps and the promise strip, shown on All files when the root is empty and `files_firstrun` is unset (a thematiq or launchpad widget registered as a Files header, `FileListHeader` API).
- `NewFileMenu` entries: register "Document", "Rekenblad", "Presentatie" with product icons and the template picker row (richdocuments' template picker, restyled) under a "Sjablonen van Office EU" heading.
- `BelongsToTab` (Dossiq): the "Hoort bij" block in the Details tab is a Dossiq sidebar tab or widget (`registerSidebarTab`), not part of Files.
- Search facets ("Mensen die hieraan werkten", "Labels", "Ook gevonden in"): a right-hand panel on the Files search view fed by unified search providers (files, mail, dossiq, talk); new, small, optional.

## Verified

- `python3 scripts/screens/build.py --only officeeu-<Board>` for the 8 Files boards plus Main, Header, Sidebar, AppMenu, SignIn, LpWorkspace, DqCases: exit 0, measured heights and thumbnails written.
- `board_fresh.py` on all 17 touched or importing officeeu boards: all `fresh`.
- Every board rendered headless at 1440 with `?ds=officeeu` and looked at (PNGs under the clone's `.lane/`): nothing clipped, overlapping, unthemed or low-contrast after fixes (sidebar title wrap, empty `<mark>`, viewer and empty-state heights). `FilesList` and `FilesSharing` also rendered at 390: the shell scrolls horizontally like every other workplace board in this set; nothing breaks.
- `i18n.py extract --app officeeu`, `index`, `check`, `stats`: officeeu 927/927 strings done, 0 errors on officeeu catalogues or `_common.json`. `check` reports 251 errors, all inherited: `Ml*` mail catalogues with keys no longer on their boards.
- Semantic diff of `screens.json` against `origin/main`: 8 boards added, 0 changed, 0 removed, only the officeeu set changed, set order unchanged. `heights.json`: 7 additions. `_common.json`: 0 keys dropped.
- `python3 -m unittest discover -s scripts/screens`: 39 tests, 1 failure, inherited: `test_aliases.MapTest.test_new_names_are_unique_and_never_old` (reads `screens-src/board-aliases.json`, untouched by this branch; fails on `origin/main` the same way).
- `capabilities.py` and `components.py` were not run, per the lane brief.

## Boards

- https://identity.conduction.nl/screens/boards/officeeu-FilesList.html?ds=officeeu
- https://identity.conduction.nl/screens/boards/officeeu-FilesGrid.html?ds=officeeu
- https://identity.conduction.nl/screens/boards/officeeu-FilesSharing.html?ds=officeeu
- https://identity.conduction.nl/screens/boards/officeeu-FilesDetails.html?ds=officeeu
- https://identity.conduction.nl/screens/boards/officeeu-FilesNew.html?ds=officeeu
- https://identity.conduction.nl/screens/boards/officeeu-FilesViewer.html?ds=officeeu

## Decisions made, for Ruben

- The viewer is drawn as **EU Docs** (office.eu's announced editor) in a richdocuments-style full-page frame with the navy header kept; Nextcloud's modal viewer would hide the header.
- File icons are **flat product squares**, thumbnails a **strip plus tint** behind a real preview; office.eu's own app icons are not copied.
- The presentation teal `#00979E` carries **icons only**, never text (3.55 : 1), consistent with the set's rule.
- The "Hoort bij" case block in Details comes from **Dossiq**, not Files.
- Demo data stays Dutch in English (names, file names, sizes, dates), as the set does.
- Boards are desktop shells (1440), like the rest of the workplace row; no separate phone boards.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
