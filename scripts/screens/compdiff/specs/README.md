# Spec files

Each file here lists boards and the live pages to measure them against, one row per board, for `runall.sh`. A row is `board<TAB>route[<TAB>--flag<TAB>value]...`. A line that starts with `#` is a comment, or a row parked with its reason, and `runall.sh` skips it.

| File | Boards | Live |
|---|---|---|
| `conduction.tsv` | `screens-src/conduction/` | the workplace and Mijn Conduction of the workspace-demo setup `conduction`, on `http://localhost:8810` |
| `commonground.tsv` | `screens-src/commonground/` | Mijn commonground.nu of the same setup, on `http://127.0.0.1:8810` |
| `officeeu.tsv` | `screens-src/officeeu/` | EU Drive, sign-in and the workplace of the workspace-demo setup `officeeu`, on `http://localhost:8820` (placeholder port, unverified) |

The two portals use two host names because a client's session belongs to one origin.

## Run them against the local demo

Start the demo first, in ConductionNL/workspace-demo: `./demo build conduction && ./demo up conduction`. Every account in it has the password `Conduction-demo-2026!`.

```sh
pw='Conduction-demo-2026!'
export COMPDIFF_USER=noor COMPDIFF_PASSWORD=$pw
export COMPDIFF_FATIMA_USER=fatima.elidrissi COMPDIFF_FATIMA_PASSWORD=$pw
export COMPDIFF_BRAM_USER=bram.koster COMPDIFF_BRAM_PASSWORD=$pw
export COMPDIFF_SANNE_USER=sanne.devries.nw COMPDIFF_SANNE_PASSWORD=$pw
# FirstRun needs an account that never opened the workplace: make one first.
export COMPDIFF_FIRSTRUN_USER=... COMPDIFF_FIRSTRUN_PASSWORD=...

scripts/screens/compdiff/runall.sh /tmp/compdiff-conduction scripts/screens/compdiff/specs/conduction.tsv
scripts/screens/compdiff/runall.sh /tmp/compdiff-commonground scripts/screens/compdiff/specs/commonground.tsv
node scripts/screens/compdiff/summarize.mjs /tmp/compdiff-conduction
```

| Who | Account | Rows |
|---|---|---|
| Noor de Vries, staff | `noor` | rows without `--login` |
| Fatima el Idrissi, Gemeente Zuiddrecht | `fatima.elidrissi` | `--login fatima` |
| Bram Koster, Veldhuis Engineering (MKB) | `bram.koster` | `--login bram` |
| Sanne de Vries, Gemeente Noorderwaard | `sanne.devries.nw` | `--login sanne` |
| A visitor | none | `--login none` |

Every row carries its own `--base`. When the demo runs on another port or host, change it in the file.

### Signing in to the portal

`--login` signs in to Nextcloud, not to a portal: a portal row measured with `--login` alone measures the portal's sign-in page. So every signed-in portal row (`Pt*` with `--login fatima`, `bram` or `sanne`) starts its `--steps` with the portal's own sign-in form: it fills `site-signin-password-user` and `site-signin-password-password`, submits with `site-account-signin-route`, waits for `site-signout` (the signed-in header), then opens the measured route again (`goto`) before any steps of its own. The values are `env:COMPDIFF_<ROLE>_USER` and `env:COMPDIFF_<ROLE>_PASSWORD`: compdiff reads them from the environment when the step plays (steps.mjs `stepValue`), so no password sits in a spec file, and an unset variable stops the row instead of typing its name. The form posts to Nextcloud's `/login`, the one write compdiff lets through.

### The FirstRun account

`conduction-FirstRun` needs an account that never opened the workplace, and that account must NOT be a member of `conduction-dienstverlening`: the board draws a newcomer's Team widget, and a member of that group sees the service team in it, so the Team widget then differs from the board. Make a fresh account outside that group for each run.

### Dialogs that cover a page

`conduction-Shell` carries `--skip-first-run pipelinq`, so pipelinq's first-run dialog ("Steun Pipelinq") does not cover the page. `COMPDIFF_SKIP_FIRST_RUN` does the same for a whole run.

### Used by workspace-demo

`./demo measure conduction ../design-system` in ConductionNL/workspace-demo measures with these files: the workspace-demo lane copies `conduction.tsv` into its `.github/compdiff/conduction.tsv`, and the account variables above (`COMPDIFF_USER`, `COMPDIFF_FATIMA_*`, `COMPDIFF_BRAM_*`, `COMPDIFF_SANNE_*`, `COMPDIFF_FIRSTRUN_*`) into `.github/compdiff/conduction.env`. Change a row here and copy it there; the copy is not generated.

## Parked rows

- keepiq's credential handover is off in the demo, so the keepiq staff boards (`CnKq*`) and the portal's credentials boards (`PtCredential*`) are commented out. Uncomment them when the gate opens, and check their routes against keepiq's manifest then.
- `commonground-LpWorkspace` needs a client's own Common Ground workplace. The conduction demo's workplace wears `conduction-new`.

The skipped boards (parts sheets, the static websites) are listed at the foot of each file.

## What compdiff does not see

compdiff measures only the element classes it knows: cards, headers, tab strips, tables, toolbars, pagers, maps, dialogs and the chrome. Chips, buttons, inputs and pills can be silent. A clean report is not a picture-perfect page: look at the whole page next to its board as well (`<Board>-board.png` and `<Board>-live.png` in the output).

The portal routes follow portaliq's signed-in area: sections under `/mijn` (`/mijn/inbox`, `/mijn/details`), app pages under `/mijn/<app>/<page>`. If a route answers with another page on the first run, fix the row, not the board.
