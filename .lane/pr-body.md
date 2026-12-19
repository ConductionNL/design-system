Board consistency fixes for the environments programme (ledger decisions D-N4, D-N5, D-N10 and the keepiq handover notes).

## What changed
- **conduction/PtEnvironment**: availability reads 99,88% (both the figure and the sentence) so it agrees with the 50-minute outage over 30 days; the users line reads the 24 h serverinfo figure, "141 actief vandaag", instead of "188 actief in de laatste 30 dagen".
- **conduction/PtHome, PtTickets**: the same outage over their 90-day window gives 99,96%.
- **conduction/PqCustomer, Components**: the repeated 99,98% becomes 99,88%.
- **conduction/LpToday**: "Installaties deze week" counts installs in client environments (stackiq), not app-store-wide: 23 with caption "31 klantomgevingen" and note "Dossiq 2.5 voorop met 9, in 7 klantomgevingen".
- **conduction/PtCredentials, commonground/PtCredentials**: the expired item's "Vraag opnieuw aan" opens PtCredentialRotate (rotation request) instead of a ticket.
- EN catalogues updated for every changed string.

No other board in conduction or commonground says active users over 30 days; the commonground portal describes a different environment without an outage, so its 99,98% stays.

## Verified
- `build.py --only` on all eight boards, exit 0; `board_fresh.py` fresh for all eight.
- Rendered all eight boards headless in NL and EN at 1440, plus PtEnvironment and LpToday at 390, and looked at them: figures, captions and links as intended, nothing clipped or overlapping.
- Semantic diff against origin/main: `screens.json` 0 keys dropped, 0 changed; `_common.json` 0 keys dropped, 0 changed. Only the eight boards above differ.
- `i18n.py check`: 251 errors on main, 251 on this branch (all inherited, none on these boards).
- Not run: `capabilities.py`, `components.py` (per brief); pytest is not installed on this box.

## Boards
- https://identity.conduction.nl/screens/boards/conduction-PtEnvironment.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-LpToday.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PtCredentials.html?ds=conduction
- https://identity.conduction.nl/screens/boards/commonground-PtCredentials.html?ds=commonground
- https://identity.conduction.nl/screens/boards/conduction-PtHome.html?ds=conduction

## Decisions made (for Ruben)
- 90-day windows (PtHome, PtTickets) get 99,96%, not 99,88%: 50 minutes over 90 days.
- Active today: 141 of 212 licensed (about two thirds), a plausible weekday figure.
- The rotate boards keep "Iemand is vertrokken" preselected; the expired item links to the rotate board but does not preselect "Te laat bekeken of verlopen", since the board shows one story.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
