# Spec files

Each file here lists boards and the live pages to measure them against, one row per board, for `runall.sh`. A row is `board<TAB>route[<TAB>--flag<TAB>value]...`. A line that starts with `#` is a comment, or a row parked with its reason, and `runall.sh` skips it.

| File | Boards | Live |
|---|---|---|
| `conduction.tsv` | `screens-src/conduction/` | the workplace and Mijn Conduction of the workspace-demo setup `conduction`, on `http://localhost:8810` |
| `commonground.tsv` | `screens-src/commonground/` | Mijn commonground.nu of the same setup, on `http://127.0.0.1:8810` |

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

## Parked rows

- keepiq's credential handover is off in the demo, so the keepiq staff boards (`CnKq*`) and the portal's credentials boards (`PtCredential*`) are commented out. Uncomment them when the gate opens, and check their routes against keepiq's manifest then.
- `commonground-LpWorkspace` needs a client's own Common Ground workplace. The conduction demo's workplace wears `conduction-new`.

The skipped boards (parts sheets, the static websites) are listed at the foot of each file.

## What compdiff does not see

compdiff measures only the element classes it knows: cards, headers, tab strips, tables, toolbars, pagers, maps, dialogs and the chrome. Chips, buttons, inputs and pills can be silent. A clean report is not a picture-perfect page: look at the whole page next to its board as well (`<Board>-board.png` and `<Board>-live.png` in the output).

The portal routes follow portaliq's signed-in area: sections under `/mijn` (`/mijn/inbox`, `/mijn/details`), app pages under `/mijn/<app>/<page>`. If a route answers with another page on the first run, fix the row, not the board.
