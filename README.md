# Blake’s Sundance Adventure
Private handheld-style snowboarding RPG. Build 170 integrates the full mountain, the opening repairs and Aubin’s ID and card game. Keep assets and repository private.

## Launch
Use Python 3 and Node 22 or newer. No package install or compilation is required. From the project root run

    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080/ in a browser. Use a separate browser profile for testing. new-game.html archives the active session and starts over. Saves belong to the browser origin. Arrows move, Z/Enter confirms, X/Escape backs out and M opens Menu. Touch controls support held directions.

## Verify
Run node tests/game-flow.cjs and node tests/aubin-gin.cjs, then bash scripts/check.sh. The tests run locally in Node. The optional Python sprite audit needs Pillow. See QA.md for coverage and limitations.

## Publish
Follow AGENTS.md. Serve dist at the origin root with directory indexes, HTTPS and same-origin iframe support. The public-facing address must stay https://snowday-at-sundance.aubinrenner.chatgpt.site/ with private access. The existing Sites configuration lives in .openai/hosting.json. Publishing credentials are external. Never upload the repository, bundle, or tests to the web root.

## Restoring the ZIP
The root is ready to run. To recover history use git clone -b main Sundance.bundle Sundance-restored from the extracted folder. In the restored copy remove the local bundle remote before adding the authorized private GitHub remote. Keep the archive/aubin branch and build tags. Never publish the bundle as a static asset.
