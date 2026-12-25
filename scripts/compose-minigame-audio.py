#!/usr/bin/env python3
"""Writes an original chiptune loop and a matching sound-effect set for every minigame.
All notes are synthesized here (no samples, no outside music). Needs numpy and ffmpeg.
Run from the repo root: python3 scripts/compose-minigame-audio.py
"""
import json, pathlib, subprocess, re
import numpy as np

SR = 22050
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'dist' / 'assets' / 'audio'
SCALES = {'maj': [0,2,4,5,7,9,11], 'min': [0,2,3,5,7,8,10], 'mix': [0,2,4,5,7,9,10],
          'dor': [0,2,3,5,7,9,10], 'harm': [0,2,3,5,7,8,11], 'phr': [0,1,3,5,7,8,10],
          'lyd': [0,2,4,6,7,9,11], 'pent': [0,3,5,7,10,12,15]}

# scene: title, bpm, key (midi), scale, lead, bass, beats per bar, swing, drums, chords (degrees), motif A, motif B
# A motif is "degree:beats" pairs; r = rest.
SONGS = {
 'rental-shift': ('Sizes and Stacks',132,57,'harm','sq25','tri',4,0,'polka',[0,3,4,0],'0:.5 2:.5 4:.5 2:.5 5:1 4:1','7:.5 6:.5 4:.5 2:.5 1:1 r:1'),
 'ollie-simon':  ('Pizza, Then Fries',108,60,'maj','tri','sq50',4,0,'soft',[0,4,3,4],'4:1 2:1 4:1 2:1','0:.5 1:.5 2:.5 3:.5 4:2'),
 'shadow-tag':   ('Chase the Shade',118,62,'pent','sq12','sq50',4,.18,'swing',[0,0,3,4],'0:.5 r:.5 2:.5 r:.5 3:.25 2:.25 0:.5 r:1','4:.5 3:.5 r:1 6:.5 4:.5 r:1'),
 'rj-rescue':    ('Under the Powder',100,52,'min','sq25','sq50',4,0,'heart',[0,5,6,4],'0:1.5 2:.5 1:2','4:1 3:1 2:1 r:1'),
 'rob-race':     ('Wrong Way Rob',172,55,'mix','saw','sq25',4,0,'punk',[0,6,3,0],'4:.5 4:.5 6:.5 4:.5 7:1 6:.5 4:.5','9:.5 7:.5 6:.5 4:.5 3:1 4:1'),
 'gin-rummy':    ('Creekside Deal',92,58,'dor','sine','sine',4,.3,'brush',[1,4,0,5],'2:1.5 4:.5 6:1 r:1','8:.5 7:.5 6:.5 4:.5 3:2'),
 'ski-utah':     ('Classroom Conga',112,62,'maj','sq50','tri',4,0,'march',[0,0,4,0],'0:.5 2:.5 4:1 4:.5 5:.5 4:1','3:.5 3:.5 2:.5 2:.5 1:1 0:1'),
 'snow-cannon':  ('Pressure Valve',126,54,'dor','sq12','saw',4,0,'machine',[0,3,0,6],'0:.25 4:.25 7:.25 4:.25 0:.25 4:.25 7:.25 4:.25 9:1 7:1','11:.5 9:.5 7:.5 4:.5 2:2'),
 'snowcat':      ('Night Groomer',96,45,'mix','saw','sq50',4,.12,'chug',[0,0,6,3],'7:1 r:.5 6:.5 4:2','2:.5 3:.5 4:1 6:1 4:1'),
 'carve-runner': ('Rail to Rail',152,64,'min','sq25','saw',4,0,'surf',[0,6,5,4],'7:.5 6:.5 4:.5 6:.5 7:1 9:1','11:.25 9:.25 7:.25 6:.25 4:.5 2:.5 0:2'),
 'mandan':       ('One Step, One Breath',84,57,'dor','tri','tri',4,0,'steps',[0,6,3,0],'0:2 2:1 3:1','4:2 3:.5 2:.5 0:1'),
 'mandan-tour':  ('Skin Track',90,59,'lyd','sq50','tri',4,0,'steps',[0,1,0,4],'4:1.5 3:.5 2:1 4:1','7:2 6:1 3:1'),
 'boot-hill':    ('Patrol on Your Tail',176,50,'phr','sq12','sq25',4,0,'chase',[0,1,0,6],'0:.5 0:.5 1:.5 0:.5 3:.5 1:.5 0:1','7:.5 8:.5 7:.5 5:.5 3:.5 1:.5 0:1'),
 'park':         ('Box Session',88,53,'min','sq25','sine',4,.22,'boombap',[0,3,5,4],'r:.5 4:.5 6:.5 4:.5 7:1.5 r:.5','2:.75 3:.75 4:.5 r:1 0:1'),
 'pipeline':     ('Wall to Wall',142,56,'lyd','saw','sq50',4,0,'break',[0,1,4,3],'0:.5 4:.5 7:.5 11:.5 9:1 7:1','8:.5 7:.5 4:.5 3:.5 4:2'),
 'nacho':        ('Extra Cheese',120,60,'harm','sq50','tri',4,0,'clave',[0,3,4,0],'4:.75 4:.75 5:.5 4:.5 2:.5 0:1','6:.5 7:.5 6:.5 4:.5 5:.5 4:.5 2:1'),
 'avalanche':    ('Outrun the White',162,48,'min','saw','saw',4,0,'drive',[0,5,3,4],'7:1.5 6:.5 4:1 2:1','9:.5 8:.5 7:.5 6:.5 4:1 4:1'),
 'tom-goes-first':('Follow Tom\'s Line',146,61,'mix','sq50','sq25',4,0,'gallop',[0,6,3,4],'0:.5 4:.5 4:1 6:.5 4:.5 7:1','9:1 7:.5 6:.5 4:.5 3:.5 4:1'),
 'lift-operator':('Please Load Here',138,63,'maj','sq25','sq50',3,0,'waltz',[0,4,4,0],'2:1 4:1 2:1 5:2 4:1','4:.5 3:.5 2:1 1:1 0:2 r:1'),
}

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def osc(kind, f, n, vib=0.0):
    t = np.arange(n) / SR
    ph = np.cumsum(f * (1 + vib * np.sin(2*np.pi*5.5*t))) / SR % 1
    if kind.startswith('sq'): d = int(kind[2:]) / 100; return np.where(ph < d, 1.0, -1.0) - (2*d - 1)
    if kind == 'tri': return 4*np.abs(ph - .5) - 1
    if kind == 'saw': return (2*ph - 1) * .8
    return np.sin(2*np.pi*ph) * 1.4

def env(n, attack=.006, release=.05, decay=0.0):
    e = np.ones(n); a = min(n, int(attack*SR)); r = min(n, int(release*SR))
    if a: e[:a] *= np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    if decay: e *= np.exp(-np.arange(n) / SR * decay)
    return e

def note(deg, key, scale):
    s = SCALES[scale]; o, i = divmod(deg, len(s)); return key + 12*o + s[i]

def motif(text): return [(None if d == 'r' else int(d), float(b)) for d, b in (x.split(':') for x in text.split())]

def add(buf, at, x, gain):
    i = int(at*SR) % len(buf)
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j-i]*gain
    if j - i < len(x): buf[:len(x)-(j-i)] += x[j-i:]*gain   # tails wrap, so the loop is seamless

RNG = np.random.default_rng(7)
def drum(kind):
    if kind == 'k': n = int(.14*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(130, 45, n))/SR) * env(n, .001, .03, 18)
    if kind == 's': n = int(.12*SR); return RNG.uniform(-1, 1, n) * env(n, .001, .02, 28)
    if kind == 'h': n = int(.035*SR); x = RNG.uniform(-1, 1, n); return np.diff(x, prepend=0) * env(n, .001, .01, 90)
    if kind == 'c': n = int(.09*SR); return (osc('sq50', 560, n) + osc('sq50', 845, n)) * .4 * env(n, .001, .02, 34)
# one bar, positions in beats
KITS = {'polka':'k0 s1 k2 s3 h.5 h1.5 h2.5 h3.5', 'soft':'k0 h1 k2 h3', 'swing':'k0 h1 s2 h3 h.66 h2.66',
 'heart':'k0 k.5 k2 k2.5', 'punk':'k0 s1 k1.5 k2 s3 h0 h.5 h1 h1.5 h2 h2.5 h3 h3.5', 'brush':'h0 h1 h1.66 h2 h3 h3.66 s1 s3',
 'march':'k0 s1 k2 s3 s3.5', 'machine':'k0 c.5 k1 c1.5 k2 c2.5 k3 c3.5 s2', 'chug':'k0 k1.5 s2 h0 h1 h2 h3', 'surf':'k0 s1 k2 k2.5 s3 h.5 h1.5 h2.5 h3.5',
 'steps':'k0 h2', 'chase':'k0 h.25 h.5 s1 k1.5 k2 h2.5 s3 h3.5 h3.75', 'boombap':'k0 s1 k1.75 k2.25 s3 h0 h.5 h1 h1.5 h2 h2.5 h3 h3.5',
 'break':'k0 s1 h1.5 k2.25 k2.5 s3 h3.5 s3.75', 'clave':'c0 c1.5 c3 k0 k2 s1 s3 h.5 h2.5', 'drive':'k0 k1 k2 k3 s1 s3 h.5 h1.5 h2.5 h3.5',
 'gallop':'k0 k.75 s1 k2 k2.75 s3 h.5 h1.5 h2.5 h3.5', 'waltz':'k0 h1 h2'}

def song(spec):
    title, bpm, key, scale, lead, bass, beats, swing, kit, chords, a, b = spec
    spb = 60/bpm; bar = beats*spb; form = 'AABAAABA' if bpm >= 130 else 'AABA'
    total = len(form)*2  # each letter is two bars
    buf = np.zeros(int(round(total*bar*SR)))
    def swung(beat): return beat + swing/2 if abs(beat % 1 - .5) < .01 else beat
    for bn in range(total):
        root = chords[bn % len(chords)]; start = bn*bar
        for hit in KITS[kit].split():
            add(buf, start + swung(float(hit[1:]))*spb, drum(hit[0]), {'k':.55,'s':.22,'h':.16,'c':.14}[hit[0]])
        steps = ([0, 2, 2] if beats == 3 else [0, 4, 0, 4])
        for i, s in enumerate(steps):                     # bass
            n = int(spb*(.45 if kit in ('swing','chase','break') else .85)*SR)
            add(buf, start + i*spb, osc(bass, hz(note(root + (s if i else 0), key - 12, scale)), n)*env(n, .004, .03, 2), .22)
        for i in range(beats):                            # off-beat chord stabs
            n = int(spb*.22*SR); c = sum(osc('sq50', hz(note(root + k, key, scale)), n) for k in (0, 2, 4))/3
            add(buf, start + swung(i + .5)*spb, c*env(n, .003, .02, 12), .07 if kit not in ('steps','heart') else .04)
    for k, letter in enumerate(form):                     # melody
        pos = 0.0; m = motif(a if letter == 'A' else b); limit = 2*beats
        while pos < limit - 1e-6:
            for deg, dur in m:
                dur = min(dur, limit - pos)
                if dur <= 0: break
                if deg is not None:
                    n = int(dur*spb*.9*SR); shift = 7 if (k == len(form)-2) else 0
                    x = osc(lead, hz(note(deg + shift, key, scale)), n, .006 if dur >= 1 else 0)*env(n, .008, .04, 1.2)
                    add(buf, k*2*bar + swung(pos)*spb, x, .2)
                    add(buf, k*2*bar + (swung(pos) + .75)*spb, x, .045)   # echo
                pos += dur
    return title, buf

def save(x, path, rate, level):
    # match the loudness of the audio already in the game
    x = x * (10 ** (level / 20) / max(1e-9, np.sqrt((x**2).mean())))
    x = x * min(1.0, .7 / max(1e-9, np.abs(x).max()))
    pcm = (x*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a',rate,'-map_metadata','-1',str(path)], input=pcm, check=True)

# ---- sound effects: each game keeps its own voice (waveform, key, speed) across its whole set ----
def shape(effect):
    for pat, name in [('fail|wrong|timeout|loss|stumble','down'), ('crash|bonk|hit|hurt','crash'), ('land|step|stride|boot','thud'),
        ('jump','hop'), ('success|complete|record|rescue|arrive|learned|sun-dollar','fanfare'), ('coin|score|correct|pickup|found','ding'),
        ('start|round','ready'), ('slide|brake|shovel|carve|swoosh|snowboard|snowball','swish'), ('cannon|scream','boom'),
        ('woo','whoop'), ('card|paper','flick'), ('back','back'), ('menu|button|select|balance|pace','blip')]:
        if re.search(pat, effect): return name
    return 'blip'

def tone(wave, m, dur, decay=8, to=None):
    n = int(dur*SR); f = np.linspace(hz(m), hz(to if to is not None else m), n)
    return osc(wave, f, n)*env(n, .003, .02, decay)

def noise(dur, decay, smooth):
    n = int(dur*SR); x = np.convolve(RNG.uniform(-1, 1, n), np.ones(smooth)/smooth, 'same'); return x*env(n, .004, .03, decay)

def sfx(effect, index, spec, turn=0):
    _, bpm, key, scale, lead, *_ = spec
    shift = (0, 5, -4, 7, 2, -2, 9, -7, 3, -5)[turn % 10]                # second, third... cue of one kind
    w = lead; key = key + shift; k = key + 12; q = (60/bpm)/4 * (1 + .09*turn); third = SCALES[scale][2]; flavor = index % 3
    N = lambda d: note(d, k, scale)
    s = shape(effect)
    seq = lambda notes, dur, decay=7: np.concatenate([tone(w, m, dur, decay) for m in notes])
    if s == 'down':   return seq([N(4), N(2), N(1), N(0) - 12][flavor % 2:], q*1.2, 4)
    if s == 'crash':  a = noise(.34, 9, 2 + flavor*3); a[:int(.2*SR)] += tone(w, k-12, .2, 10, k-28)*.8; return a
    if s == 'thud':   a = noise(.12, 30, 6 + flavor*2); a += tone('tri', key - 12 + flavor*2, .12, 30, key - 24)*1.2; return a
    if s == 'hop':    return tone(w, k - 5 + flavor, .16, 9, k + 7 + third)
    if s == 'fanfare':
        pat = [[0,2,4,7],[4,4,5,7],[0,4,2,7]][flavor]; return np.concatenate([seq([N(d) for d in pat[:-1]], q, 6), tone(w, N(pat[-1]), q*4, 3)])
    if s == 'ding':   return np.concatenate([tone(w, N(4 + flavor), .05, 6), tone(w, N(7 + flavor), .18, 12)])
    if s == 'ready':  return seq([N(0), N(0), N(4 + flavor)], q, 9)
    if s == 'swish':  n = noise(.28 + .04*turn, 7, 3 + index % 5 + turn); return n*np.sin(np.linspace(0, np.pi, len(n)))**(1 + flavor)
    if s == 'boom':   a = noise(.45, 7, 14); a += tone('sine', key - 12, .45, 8, key - 30)*.7; return a
    if s == 'whoop':  return np.concatenate([tone(w, N(2), .12, 2, N(7)), tone(w, N(7), .2, 7, N(4))])
    if s == 'flick':  return noise(.07 + .01*turn, 45, 2 + turn)
    if s == 'back':   return seq([N(4), N(1)], .05, 8)
    return seq([N([0, 4, 7][flavor])], .06, 14) if 'select' not in effect else seq([N(2), N(6)], .045, 10)

def build(used_path=None):
    games = ['rental-sort','ollie-simon','shadow-tag','rj-rescue','rob-race-lab','gin-rummy','ski-utah','snow-cannon','snowcat-territory',
             'carve-runner','mandan-rhythm','boot-hill','terrain-park','pipeline','nacho','avalanche-lab','tom-goes-first','lift-operator']
    scene_of = dict(zip(games, [s for s in SONGS if s != 'mandan-tour']))
    text = (ROOT/'manifest.js').read_text()
    effect_ids = re.findall(r'^\s*"([a-z0-9-]+)":', text[text.index('effects:{'):], re.M)
    # sounds somebody supplied are never replaced
    keep = json.loads(subprocess.check_output(['node', '-e',
        "const M=require(process.argv[1]);console.log(JSON.stringify(Object.entries(M.effects).filter(([k,v])=>[].concat(v).some(a=>M.assets[a]&&M.assets[a].artist!=='Original')).map(([k])=>k)))",
        str(ROOT/'manifest.js')]))
    effect_ids = [e for e in effect_ids if e not in keep]
    for d in ('music','sfx'):
        (ROOT/'mini'/d).mkdir(parents=True, exist_ok=True)
        for old in (ROOT/'mini'/d).glob('*.mp3'): old.unlink()
    assets, scene_effects = {}, {}
    for index, (scene, spec) in enumerate(SONGS.items()):
        title, buf = song(spec)
        save(buf, ROOT/'mini'/'music'/f'{scene}.mp3', '48k', -21.5)
        assets[f'MINI-MUSIC-{scene}'] = {'file': f'mini/music/{scene}.mp3', 'title': title, 'artist': 'Original', 'category': 'music', 'loop': True, 'approved': False}
    for game, scene in scene_of.items():
        folder = ROOT.parent.parent/game
        code = ''.join(p.read_text() for d in (folder, folder/'js') if d.is_dir() for p in sorted(d.glob('*')) if p.suffix in ('.js','.html'))
        wanted = [e for e in dict.fromkeys(effect_ids) if re.search('[\'"`]%s[\'"`]' % re.escape(e), code)]
        wanted = list(dict.fromkeys(wanted + ['game-start','game-success','game-fail','button']))
        scenes = [scene] + (['mandan-tour'] if scene == 'mandan' else [])
        index = list(SONGS).index(scene); table = {}; turns = {}
        for e in wanted:
            turn = turns.get(shape(e), 0); turns[shape(e)] = turn + 1
            save(sfx(e, index, SONGS[scene], turn), ROOT/'mini'/'sfx'/f'{scene}--{e}.mp3', '40k', -20)
            aid = f'MINI-SFX-{scene}--{e}'
            assets[aid] = {'file': f'mini/sfx/{scene}--{e}.mp3', 'title': f'{e} ({game})', 'artist': 'Original', 'category': 'effect', 'loop': False, 'approved': False}
            table[e] = aid
        for s in scenes: scene_effects[s] = table
    return assets, scene_effects

def write_manifest(assets, scene_effects):
    """Adds the new files and points the minigame scenes at them. Old entries stay in the catalogue."""
    path = ROOT/'manifest.js'; text = path.read_text()
    text = re.sub(r'\n /\* minigame-audio:start \*/.*?/\* minigame-audio:end \*/', '', text, flags=re.S)
    block = ('\n /* minigame-audio:start */\n' + ''.join(f'  {json.dumps(k)}:{json.dumps(v)},\n' for k, v in assets.items()) + ' /* minigame-audio:end */')
    i = text.index('assets:{') + len('assets:{'); text = text[:i] + block + text[i:]
    text = re.sub(r'\n /\* Per-minigame effect voices.*?\n sceneEffects:\{.*?\n \},', '', text, flags=re.S)
    table = ('\n /* Per-minigame effect voices: while that scene is playing, these replace the shared sound. */\n sceneEffects:{\n'
             + ''.join(f'  {json.dumps(k)}:{json.dumps(v)},\n' for k, v in scene_effects.items()) + ' },')
    j = text.index('\n', text.index('root.SundanceAudioManifest={'))
    text = text[:j] + table + text[j:]
    start = text.index('\n scenes:{')
    head, tail = text[:start], text[start:]
    end = tail.index('\n },')
    scenes = tail[:end]
    for s in SONGS:
        line = f'"{s}":"MINI-MUSIC-{s}",'
        scenes, n = re.subn(r'"%s":(?:"[^"]*"|\[[^\]]*\]),' % re.escape(s), line, scenes)
        if not n: scenes += '\n  ' + line
    path.write_text(head + scenes + tail[end:])

if __name__ == '__main__':
    a, s = build()
    write_manifest(a, s)
    print(len(SONGS), 'songs,', len(a) - len(SONGS), 'effects')
