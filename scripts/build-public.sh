#!/usr/bin/env bash
# Build the public website from dist: no review pages, no private recordings.
# Usage: scripts/build-public.sh OUTPUT_DIR
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:?output folder}"
[ ! -e "$out" ] || { echo "$out already exists" >&2; exit 1; }
mkdir -p "$out"
git archive HEAD dist | tar -x -C "$out" --strip-components=1
for x in kelsie-carve-duel-review kelsie-carve-review kelsie-carve-review-v2 kelsie-snow-spray-review \
 map-gameboy-review map-gameboy-review-v2 map-review tom-tree-review finale-preview.html photo-demo.html; do rm -rf "${out:?}/$x"; done
# The supplied commercial songs are private. Tom's iPod plays the game's own soundtrack here.
mkdir -p "$out/assets/audio/songs"
echo '[]' > "$out/assets/audio/songs/installed.json"
cat > "$out/assets/audio/songs/installed.js" <<'JS'
/* Public build: Tom's iPod plays the original soundtrack. */
(()=>{const m=globalThis.SundanceAudioManifest;if(!m)return;globalThis.SundanceInstalledSongs=[];
m.playlist=Object.entries(m.assets).filter(([,a])=>a.artist==='Original'&&a.category==='music'&&/^tracks\/[A-Z]+-MUSIC-/.test(a.file)).map(([id,a])=>({id:'public-'+id,asset:id,title:a.title,artist:'Sundance soundtrack'}))})();
JS
touch "$out/.nojekyll"
echo "Public site ready in $out"
