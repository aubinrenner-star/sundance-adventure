#!/usr/bin/env python3
"""Copy the iPod songs out of your zip files into the game, under the names it expects.
Usage, from the project folder:  python3 tools/add-ipod-songs.py ~/Downloads/*.zip
The songs stay out of git (see .gitignore): this repository is public."""
import json, pathlib, shutil, sys, zipfile
here = pathlib.Path(__file__).resolve().parent
names = json.loads((here / 'ipod-songs.json').read_text(encoding='utf-8'))
out = here.parent / 'dist/assets/audio/songs'
out.mkdir(parents=True, exist_ok=True)
done = set()
for z in sys.argv[1:]:
    with zipfile.ZipFile(z) as f:
        for item in f.infolist():
            sid = names.get(item.filename.rsplit('/', 1)[-1])
            if sid:
                with f.open(item) as src, open(out / (sid + '.mp3'), 'wb') as dst:
                    shutil.copyfileobj(src, dst)
                done.add(sid)
have = {p.stem for p in out.glob('*.mp3') if p.stem in set(names.values()) and p.stat().st_size > 0}
(out / 'installed.json').write_text(json.dumps(sorted(have)), encoding='utf-8')
(out / 'installed.js').write_text('globalThis.SundanceInstalledSongs = '+json.dumps(sorted(have))+';\n', encoding='utf-8')
missing = [n for n, sid in names.items() if sid not in have]
print(f'Added {len(done)} songs; {len(names) - len(missing)} of {len(names)} are in place.')
for n in missing:
    print('Missing:', n)
