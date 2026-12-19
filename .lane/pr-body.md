Ruben (14 Dec 2026), on the Set up Launchpad wizard: example data should be checkboxes (several sets), no load button on the step, everything loads after the final confirm with a spinner and a clear "loading example data", and the same for every app. This PR draws that as the fleet pattern in the Conduction set and writes the implementation contract for nextcloud-vue and the apps' SetupController.

## What is drawn

Row `rowCnWizard` in `screens-src/conduction/`, eight boards on one part `SetupWizard.dc.html` (`state`, `phone`):

| board | what |
|---|---|
| `CnSetupExamples` (1440) | step 2 of 3, Voorbeelddata: production warning, five checkbox cards (icon, name, one line, counts in mono, whether it creates accounts and that passwords are shown once at the end), tally line, Terug and Volgende. No load button |
| `CnSetupExamplesPhone` (390) | the same step on the phone |
| `CnSetupRerun` | the wizard reopened: loaded sets with the chip Geladen op 3 december and laten staan / opnieuw laden / weghalen, a failed set with its reason, a new set as a plain checkbox |
| `CnSetupConfirm` | step 3 of 3, Bevestigen: every choice with Wijzig, the picked sets with counts and accounts, what will happen, one primary button Installeren |
| `CnSetupLoading` | after Installeren: no close button, hex spinner, per-set rows geladen / niet geschreven (with reason) / bezig (progress bar) / wacht, the lock line |
| `CnSetupLoadingStill` | the same under `prefers-reduced-motion` |
| `CnSetupResult` | Klaar: loaded, not loaded with the loader's "niet geschreven" lines, the generated passwords once with Kopieer per row and Kopieer alles, the tick that releases Naar Launchpad |
| `CnSetupRestart` | the app's user-settings modal with the section Installatiewizard and the button Installatiewizard opnieuw starten (nextcloud-vue #3574) |

The close button is the 36 px square of the `Dialog` board on main; the hex close button is another lane's call and this part follows whatever `Dialog` ships.

## Basis

- Dialog chrome, step bar hexes, chips, buttons, mono eyebrows: `screens-src/conduction/` (`Dialog`, `KqLinkPage`, `Components`), tokens from `tokens.css` and `brand/tokens.json` (EUPL-1.2). No new colour.
- The current component and app contract: `docs/components/cn-setup-wizard.md` on nextcloud-vue `development` (the `choice` + `loadAction` cards and the `example-sets` step of #3574), launchpad `lib/Controller/SetupController.php` and `src/manifest.json`.
- Copy in the Conduction voice: `je`, sentence case, no em-dashes, under 16 words; English catalogues filled.

## The contract (full text in `screens-src/conduction/README.md`, section Installatiewizard)

**nextcloud-vue `CnSetupWizard`**
- `example-sets` becomes pick-only: checkbox cards from `GET /api/setup/status` → `exampleSets[]` (`id, name, description, counts{}, createsUsers, requires?, loaded, loadedAt?, loadedBy?, lastError?`), picks kept in the session as `{ load[], reload[], remove[] }`; a loaded set shows laten staan / opnieuw laden / weghalen (weghalen only with `removeAction`); nothing ticked is valid. The step's Load, Load again, Remove and Check buttons go.
- Status may carry `environment: { demo, hint? }`; `demo: false` draws the production warning.
- `summary` is the last step and the confirmation: rows per step (`summaryEditable`), the picks with counts and accounts, what will happen, primary `installLabel` (Install; Done when nothing is to do). Pressing it is the only place a load starts.
- A run phase (not a manifest step): no close, no Escape, `cancellable` forced off; posts one set at a time in card order (remove, then reload as remove + load, then load) to `POST /api/setup/action/{loadAction}` with `{ sets: [id] }` (default `load-example-set`; a manifest naming `load-demo-data` also gets `{ dataset: id }`). Answer per set `{ success, message?, counts?, notWritten?[], users?[{username,password}], jobId? }`; `202 { jobId }` means poll `GET /api/setup/action/{loadAction}/{jobId}` every 2 s for `{ state, progress?{done,total}, ...result }`. A failed set does not stop the run.
- Result phase: loaded rows, refused rows with `message` and `notWritten[]` in mono, `users[]` with copy buttons; passwords in component state only, never emitted; `finishLabel` button disabled until the saved-passwords tick (enabled at once when no set created users).
- The user-settings section Setup wizard draws the state per set above its button.
- Events: `step-change`, `run-start { sets }`, `run-progress { set, state }`, `complete`; no `close` during the run.

**Apps' `SetupController`**
- `GET /api/setup/status`: `exampleSets[]` as above plus `environment.demo` (the app decides; default `user count <= 5` or a localhost/demo/test host). The old `datasets[]` with the None card goes once the step is `example-sets`.
- `POST /api/setup/action/load-example-set { sets[] }`: refuses unknown ids with 400, loads in order, answers per set with `counts`, `notWritten[]` (what the loader skipped and why, as occ prints it) and `users[]` with the passwords generated in this call (returned once, not stored in plain text); may answer `202 { jobId }` and run as a background job with a status endpoint.
- `POST /api/setup/action/remove-example-set { sets[] }`: removes exactly what that set wrote (the loader records its ids per set), never the operator's objects.
- Both idempotent; `loaded`/`loadedAt`/`loadedBy` recorded only after success, `lastError` on failure; the step counts as done once the wizard was confirmed, whatever the picks (an empty pick is an answer).
- Launchpad's manifest: the `demo-data` choice step becomes `{ "id": "examples", "type": "example-sets", "loadAction": "load-example-set", "removeAction": "remove-example-set" }`, the `done` step gets `summaryEditable: true`.

## AA

All pairs in `screens-src/conduction/tokens/README.md` (section The setup wizard). New combinations, measured: ticked card edge cobalt on cobalt-50 8.08; box or radio edge inside a ticked card cobalt-400 on cobalt-50 4.83 (cobalt-300 rejected at 2.69); progress bar cobalt on cobalt-100 7.04; refused hex white on coral-600 4.67; waiting hex cobalt-600 on cobalt-100 8.53; loaded hex white on forest-500 5.07; chips 7.37 / 7.89 with hexes 4.63 / 4.28; warning coral-700 on coral-50 7.89; loader's lines and plan card text on cobalt-50 11.97; passwords 17.85.

## Verified

- `build.py --only` for the eight boards, exit 0; `board_fresh.py` fresh on all eight.
- Rendered headless at 1440 (seven boards) and 390 (the phone board) and looked at every PNG; fixed a stacking bug (the dialog painted under the opacity layer), unstretched grid cards and the failing radio edge before this push.
- `i18n.py extract --app conduction`, English filled for all 123 new strings and the 21 new shared ones, `i18n.py check` (the remaining warnings are names and dates in other boards), `i18n.py index`.
- Semantic diff against `origin/main`: `screens.json` adds eight boards and changes none; `_common.json` drops no key (the extract had dropped 43 keys of other boards, restored). `index.json` recounts coverage for five boards whose shared strings moved to `_common.json`.
- `python3 -m unittest discover -s scripts/screens`: 38 of 39 pass; `test_aliases.test_new_names_are_unique_and_never_old` fails on `origin/main` as well (two duplicate new names in `board-aliases.json`), inherited and not touched here.
- `capabilities.py` and `components.py` not run, per the brief.

## Boards

- https://identity.conduction.nl/screens/boards/conduction-CnSetupExamples.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnSetupConfirm.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnSetupLoading.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnSetupResult.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnSetupRerun.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnSetupRestart.html?ds=conduction

## Decisions made without asking

- The reduced-motion variant is its own board (`CnSetupLoadingStill`) rather than a note, so it can be reviewed.
- Per-set sequential posts by default, with an optional `202 + jobId` poll for long loads, instead of a mandatory batch action: it keeps the existing `load-example-set { sets }` shape and gives per-set progress for free.
- Loading is not closable (no X, no Escape) rather than "runs in the background", because the passwords are shown once at the end.
- The zuiddrecht set (the nc-vue board look) was not touched; its `LpSetup` board still shows Load buttons and should follow once the component lands.

This PR was written with AI assistance (Claude Code).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
