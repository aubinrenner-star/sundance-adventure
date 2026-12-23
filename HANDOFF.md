# Build 170
Last verified live release is Build 170, Sites 172, commit 142bf29f2d84bcb6fdcdcb5e4dc173d718691218. Build 170 merges the saved Build 168 feature branch into 169. All three HTML entry points include both sets of changes. Use the latest Git commit and verify the Site separately.

Implemented in source: optional ID quest with early pickup and return, Owl Bar invitation, shared cheers, six-coin General Store deck and permanent Gin unlock. A new match starts at zero. Original kids and book options remain through Talk. Staff Reds are for teaching. Keep the original map acquisition, wardrobe and hold controls.
Partial: Gin match progress is session-only. Master Dialogue sync has legacy key drift (boardOptions.reply.2). Preserve local fallback lines until the live sheet and generator agree. See docs/aubin-id-gin-integration.md for historical patch notes. Review docs/early-design.md as history, not current scope.
Pending verification: actual phone Safari, full friend and trail traversal, full live match, cold offline use. Do not infer missing levels from old lists. Confirm future features with Aubin.
Shared handoff https://docs.google.com/document/d/1cxoh3X_S5h0ibTD2TQqTAIFH-0lcTdklD1xJg9tWOFw/edit

December 23 QA checkpoint. See QA.md for evidence. Resume at village shop loops, then book-first ID and Gin. Before continuing compare the live Sites commit and the latest approved private main. Preserve both histories. GitHub connection alone does not prove an upload.

## GitHub source of truth — December 23, 2026
Private repository: https://github.com/aubinrenner-star/sundance-adventure (branch `main`). The original verified upload `43090edb89afd3a8bf0a28fd4d64864a551eefe4` contains 184 commits and 1,625 tracked files, tags build-168, build-169, build-170, candidate-170, and branches archive/aubin, integration, qa/card-layout. A fresh GitHub clone matched its SHA and dist tree and passed tests/game-flow.cjs, tests/aubin-gin.cjs and tests/gin-layout.cjs. Sites 172 still serves the Build 170 dist tree from `142bf29f2d84bcb6fdcdcb5e4dc173d718691218`. This handoff update changes documentation only. Fetch GitHub main before starting work. Alternate agents should use topic branches and their own private preview sites; changes to the original Site require approved release review. Repository access is private and must be granted explicitly to any separate GitHub account.

## Overnight review • Build 171
Private preview only. Production remains Build 170 / Sites 172. Review the shop changes, expanded tests/audit-regressions.cjs and QA.md. Continue overnight/QUEUE.md and LOG.md. Never copy the overnight preview project ID to the production manifest. For Milo, compare main to the overnight branch, port focused changes to all three HTML entries and cache, rerun tests and check any intervening build numbers. Preserve the local dialogue pack pending reconciliation. No approved release or merge yet.

## Overnight review • Build 172
Private game build 172 is separate from production Sites version 172, which still hosts game build 170. Review the counter failure return, Bag quantities and currency formatting with tests/audit-regressions.cjs and tests/font-gate.cjs. Keep the CSS with the item rows. No pricing, save format or dialogue pack changes. Check the current production build number and cache before integrating. Next check door input, locker and lift returns in overnight/QUEUE.md.

## Overnight review • Build 173
The café now accepts Down on the existing SHOP stair arrow. Keep the original A path, and check stairs in both directions when integrating. The shop list and detail controls now use the hint strip and the wallet shows coins explicitly. No approved prices, new geography, generated dialogue, saves or production manifest changed. See QA.md for the scripted staffed lift route and Chrome scope. Continue with Aubin’s ID, Owl visit and Gin in the private preview. No release to main authorized.

## Authoritative integration review — Build 174 (December 23)
Build 174 is the reconciled development candidate, not the production release. Base Build173 preserved; Build170 production and Astra preview remain untouched. See Review/INTEGRATION-174.md for source comparison, tests, recovered archives, and next actions. All normal releases remain subject to review. Do not fetch/sync GitHub until Aubin asks; recover the latest named source checkpoint and handoff first. No additional overnight Astra schedule authorized. Use separate previews.
Verified private review Site: https://sundance-integration-dec23.aubinrenner.chatgpt.site/ (Sites 1; 63c9ae80aa19a1fc02c63a01059e0c6eed5fdfb7). Preserve original Build170 and Astra173. Current checkpoint zip includes 174 sources plus historical Astra bundle.

## Build 175 — critical fix
Four historical demo URLs cleared the active save. In a disposable local browser save this was reproduced with 37 coins and pass/ready flags. All four now redirect harmlessly, including offline navigation under the updated worker. The explicit New Game link retains the intentional archived-reset workflow. Flathead headers and automatic terminal unload corrected. See Review/BUILD-175.md. No production or archived Site changes. The canonical private Site is the only deployment target. Source repository is public; do not add any unapproved personal data or credentials. At the next pass, prioritize further eastern gameplay and any additional reproducible regressions.
Release verified: private canonical Site version 2, Build 175, source 5fb1613ad6c268fbb1ecd38ea803dc40a8267449. 82 test files passed; live URL unchanged. GitHub is only the milestone source backup.
