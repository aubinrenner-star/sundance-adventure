/* Screens, input and the frame loop. */
(function () {
  'use strict';const leaveReplayGame=()=>{if(typeof location==='undefined'||typeof window==='undefined'||window.parent===window||!/[?&]replay=1(?:&|$)/.test(location.search||''))return false;window.parent.postMessage({type:'sundance-replay-leave'},location.origin);return true};
  const T = window.TGF;
  // Inside the main game the parent's buttons drive this page and hear the result.
  const embedded = /[?&]embedded=1/.test(location.search) && window.parent !== window;
  let hostSession = '', hostPaused = false, sent = false;
  const post = (type, extra) => window.parent.postMessage(Object.assign({ type, session: hostSession }, extra), location.origin);
  const hostDone = (outcome) => { if (!sent && hostSession) { sent = true; post('sundance-rj-complete', { outcome }); } };
  if (embedded) document.documentElement.classList.add('embedded');
  const $ = (id) => document.getElementById(id);
  const canvas = $('screen');
  const native = document.createElement('canvas'); native.width = 160; native.height = 144;
  const g = native.getContext('2d'), display = canvas.getContext('2d');
  // The visible backing store uses physical device pixels, not fractional
  // CSS scaling. Resize only when the screen/DPR changes.
  function fitDisplay() {
    const box = canvas.getBoundingClientRect?.(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(native.width, Math.round((box?.width || native.width) * dpr));
    const h = Math.max(native.height, Math.round((box?.height || native.height) * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }
  fitDisplay();
  if (typeof ResizeObserver === 'function') new ResizeObserver(fitDisplay).observe(canvas);
  addEventListener('resize', fitDisplay);
  const names = ['blake', 'tom', 'log', 'rock', 'stump', 'drift', 'fence', 'board', 'pine-small', 'pine-medium', 'pine-tall', 'pole', 'rail', 'rainbow', 'box', 'raised', 'skier', 'deer', 'turkey', 'branch', 'banner', ...['blake', 'tom'].flatMap(who => ['stand','stumble','sit','reach'].map(pose => 'swap-' + who + '-' + pose))];
  const assets = {};
  const swapAssets = names.filter(n => n.startsWith('swap-'));
  const swapArtReady = () => swapAssets.every(n => assets[n]?.complete && assets[n].naturalWidth);
  for (const n of names) {
    const i = new Image();
    i.src = (window.TGF_ASSETS && window.TGF_ASSETS[n]) || 'assets/' + n + '.png';
    assets[n] = i;
  }
  const renderer = T.createRenderer(g, assets);
  // Standalone original demo retains its gag; embedded/replay uses the host's actual gear state.
  renderer.k2BreakEligible = !embedded && !/[?&]replay=1(?:&|$)/.test(location.search);

  // The main game can hand in Blake wearing the current outfit (URL, image or canvas).
  function setRider(source) {
    if (!source) { renderer.rider = null; return Promise.resolve(true); }
    return new Promise((done) => {
      const use = (image) => { renderer.rider = fitRider(image); done(true); };
      if (typeof source !== 'string') return use(source);
      const image = new Image();
      image.onload = () => use(image);
      image.onerror = () => done(false); // keep the supplied sprite
      image.src = source;
    });
  }
  // Trim empty space and scale to the 27 pixel rider height.
  function fitRider(image) {
    const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
    const full = document.createElement('canvas'); full.width = w; full.height = h;
    const c = full.getContext('2d'); c.drawImage(image, 0, 0);
    let x0 = 0, y0 = 0, x1 = w, y1 = h;
    try {
      const d = c.getImageData(0, 0, w, h).data;
      x0 = w; y0 = h; x1 = 0; y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1);
      }
    } catch (e) { x0 = 0; y0 = 0; x1 = w; y1 = h; }
    if (x1 <= x0) return null;
    const out = document.createElement('canvas');
    out.height = 27; out.width = Math.max(1, Math.round((x1 - x0) * 27 / (y1 - y0)));
    const o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    o.drawImage(full, x0, y0, x1 - x0, y1 - y0, 0, 0, out.width, out.height);
    return out;
  }
  const LINES = { checkpoint: 'Checkpoint!', crack: 'CRACK! JUMP!', bounce: 'BOING!' };

  const sfx = (id) => window.SundanceAudio?.effect(id);
  window.SundanceAudio?.scene('tom-goes-first');
  const SOUNDS = { jump: 'jump', double: 'trick-select', kick: 'jump', bounce: 'jump', land: 'land', crack: 'brake', checkpoint: 'game-round', lose: 'game-fail', win: 'game-success' };
  let session, run, mode, practice = false, levelIndex = 0, line = '', lineT = 0, acc = 0, last = 0, markup = '';
  // A scripted memory, not a real collision. No simulation, inventory or reward changes.
  let swapSeen = false, swapTime = 0, resumeMode = 'play';
  // Half-speed playback for the two animated beats only; race physics, input and loading are unchanged.
  const SWAP_PLAYBACK_RATE = 0.5;
  const isSwap = (m) => ['swap-load', 'swap-crash', 'swap-dialog', 'swap-boards'].includes(m);

  function emitResult(result) {
    window.dispatchEvent(new CustomEvent('tomgoesfirst:result', { detail: result }));
    if (typeof window.TomGoesFirstOnResult === 'function') window.TomGoesFirstOnResult(result);
    if (embedded && result.success) post('sundance-tom-won', {result});
  }

  // ---- input: each button or key is its own source, so one press is one jump ----
  const sources = new Map();
  const down = (k) => [...sources.values()].includes(k);
  function press(source, k) {
    if (sources.get(source) === k) return;
    const already = down(k);
    sources.set(source, k);
    paintButtons();
    if (!already) command(k);
  }
  function release(source) { if (sources.delete(source)) paintButtons(); }
  function releaseAll() { sources.clear(); paintButtons(); }
  function paintButtons() {
    for (const b of document.querySelectorAll('[data-key]')) b.classList.toggle('on', down(b.dataset.key));
  }

  function command(k) {
    if (k === 'menu') {
      if (mode === 'play' || isSwap(mode)) { resumeMode = mode; setMode('pause'); }
      else if (mode === 'pause') setMode(resumeMode);
      return;
    }
    if (isSwap(mode) && k === 'b') { act('skip-swap'); return; }
    if (mode === 'play') {
      if (k === 'a' || k === 'up') run.jump();
      return;
    }
    const buttons = [...$('ui').querySelectorAll('button')];
    if (!buttons.length) return;
    let at = Math.max(0, buttons.findIndex((b) => b.classList.contains('selected')));
    if (k === 'up' || k === 'down') {
      buttons[at].classList.remove('selected');
      at = (at + (k === 'up' ? buttons.length - 1 : 1)) % buttons.length;
      buttons[at].classList.add('selected');
    } else if (k === 'a') act(buttons[at].dataset.cmd);
    else if (k === 'b' && mode === 'exit-confirm') act('stay');
    else if (k === 'b' && embedded && mode === 'title') { if(session.level>0&&!session.done)setMode('exit-confirm');else act('quit'); }
  }

  // ---- flow ----
  function newSession() {
    session = T.createSession({ count: T.LEVELS.length, onResult: emitResult });
    practice = false; levelIndex = 0; swapSeen = false; swapTime = 0; resumeMode = 'play'; run = T.createRun(T.LEVELS[0]);
    setMode('title');
  }
  function load(i) { levelIndex = i; run = T.createRun(T.LEVELS[i]); line = ''; setMode('intro'); }
  function act(cmd) {
    releaseAll();
    if (cmd === 'story') { practice = false; load(session.level); }
    else if (cmd === 'practice') setMode('practice');
    else if (cmd.startsWith('p')  && cmd.length === 2) { practice = true; load(Number(cmd[1])); }
    else if (cmd === 'go') {
      if (!practice && levelIndex === 0 && !swapSeen) {
        swapSeen = true; swapTime = 0; setMode(swapArtReady() ? 'swap-crash' : 'swap-load');
      } else setMode('play');
    }
    else if (cmd === 'resume' && mode === 'pause') setMode(resumeMode);
    else if (cmd === 'swap' && mode === 'swap-dialog') { swapTime = 0; setMode('swap-boards'); }
    else if (cmd === 'skip-swap' && isSwap(mode)) setMode('play');
    else if (cmd === 'retry') load(levelIndex);
    else if (cmd === 'next') load(session.level);
    else if (cmd === 'title') { practice = false; setMode('title'); }
    else if (cmd === 'stay' && mode === 'exit-confirm') setMode('title');
    else if (cmd === 'quit') { if(leaveReplayGame()){if(mode==='swap-dialog')window.SundanceAudio?.stopMurmur?.();return;} session.quit(); setMode('closed'); if (embedded) hostDone('quit'); }
    else if (cmd === 'again') { if (embedded && session.done && session.result.success) hostDone('rescued'); else newSession(); }
  }
  function setMode(m) {
    const was = mode;
    if (was === 'swap-dialog' && m !== was) window.SundanceAudio?.stopMurmur?.();
    if (m === 'play' && was !== 'pause') sfx('game-start');
    mode = m; releaseAll(); acc = 0; show();
    // One spoken panel, not an audio loop; resume after pause keeps the same beat.
    if (m === 'swap-dialog' && was !== m && was !== 'pause') sfx('murmur-b');
  }

  const btn = (cmd, label, i) => `<button data-cmd="${cmd}" class="${i ? '' : 'selected'}">${label}</button>`;
  function panel(title, lines, buttons, extra = '') {
    const html = `<div class="panel ${extra}"><h1>${title}</h1>${lines.map((l) => `<p>${l}</p>`).join('')}${buttons.map(([c, l], i) => btn(c, l, i)).join('')}</div>`;
    if (html === markup) return;
    markup = html; $('ui').hidden = false; $('ui').innerHTML = html;
  }
  function hidePanel() { markup = ''; $('ui').hidden = true; $('ui').innerHTML = ''; }

  function show() {
    const L = T.LEVELS[levelIndex], s = run.state;
    let hint = 'D-pad chooses · A confirms';
    if (mode === 'title') {
      panel('TOM GOES FIRST', ['He picks the line. You follow.'], [['story', session.level ? 'Continue: level ' + (session.level + 1) : 'Start'], ['practice', 'Practice a level'], ['quit', embedded ? 'Back to Sundance' : 'Quit']]);
    } else if (mode === 'exit-confirm') {
      panel('ARE YOU SURE?', ['Run progress will be lost.'], [['stay', 'Keep playing'], ['quit', 'Leave game']]);
      hint = '↑ ↓ Choose · A Confirm · B Stay';
    } else if (mode === 'practice') {
      panel('PRACTICE', ['Just for fun. No reward.'], T.LEVELS.map((l, i) => ['p' + i, 'Level ' + (i + 1)]).concat([['title', 'Back']]), 'tight');
    } else if (mode === 'intro') {
      panel(`LEVEL ${levelIndex + 1}`, ['<em>A jump, A again: double<br>▼ duck · ◀ ▶ move</em>'], [['go', 'Drop in'], ['title', 'Back']]);
    } else if (mode === 'swap-load') {
      panel('TOM GOES FIRST', ['Getting your gear ready…'], [['skip-swap', 'Skip scene']]);
      hint = 'B skips';
    } else if (mode === 'swap-dialog') {
      panel('TOM', ['What the… Oh, we switched boards again.', 'Let’s switch back.'], [['swap', 'Switch back'], ['skip-swap', 'Skip']], 'board-swap');
      hint = 'A confirms · B skips';
    } else if (mode === 'swap-crash' || mode === 'swap-boards') {
      hidePanel();
      hint = 'B skips';
    } else if (mode === 'pause') {
      panel('PAUSED', [], [['resume', 'Resume'], ['retry', 'Retry level'], ['title', 'Title screen'], ['quit', 'Quit game']]);
    } else if (mode === 'clear') {
      const n = run.stars() || 1;
      panel('LEVEL CLEAR', ['★'.repeat(n) + '☆'.repeat(3 - n)], practice ? [['retry', 'Ride again'], ['title', 'Title screen']] : [['next', 'Next level'], ['title', 'Title screen']]);
    } else if (mode === 'lose') {
      panel('WIPEOUT', [], [['retry', 'Retry level'], ['title', 'Title screen'], ['quit', 'Quit game']]);
    } else if (mode === 'win') {
      panel('YOU SURVIVED TOM', ['Stars: ' + session.result.totalStars + '/' + T.LEVELS.length * 3], [['again', embedded ? 'Continue' : 'Play again']]);
    } else if (mode === 'closed') {
      panel('SEE YOU', ['Tom went ahead without you.'], [['again', 'Play again']]);
    } else {
      hidePanel();
      hint = 'A A double · ▼ duck · ◀ ▶';
    }
    $('hint').textContent = hint;
  }

  $('ui').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) act(b.dataset.cmd);
  });

  // D-pad: one finger can slide between directions.
  const pad = $('pad');
  const padKey = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    return el && pad.contains(el) ? el.dataset.key : undefined;
  };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); pad.setPointerCapture(e.pointerId);
    const k = padKey(e); if (k) press('p' + e.pointerId, k);
  });
  pad.addEventListener('pointermove', (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return;
    const k = padKey(e), src = 'p' + e.pointerId;
    if (!k) release(src); else if (sources.get(src) !== k) press(src, k);
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, (e) => release('p' + e.pointerId));
  for (const b of document.querySelectorAll('.ab button, #menu')) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); press('p' + e.pointerId, b.dataset.key); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, (e) => release('p' + e.pointerId));
  }
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'a', a: 'a', A: 'a', b: 'b', B: 'b', Enter: 'a', Escape: 'menu' };
  addEventListener('keydown', (e) => { const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!e.repeat) press('k' + e.code, k); } });
  addEventListener('keyup', (e) => { if (KEYS[e.key]) { e.preventDefault(); release('k' + e.code); } });
  // Stop iOS page scroll, pinch, long-press menu and double-tap zoom.
  for (const n of ['touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, (e) => e.preventDefault(), { passive: false });
  const interrupt = () => { releaseAll(); if (mode === 'play' || isSwap(mode)) { resumeMode = mode; setMode('pause'); } };
  addEventListener('blur', interrupt);
  addEventListener('pagehide', interrupt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });

  // ---- loop: fixed 60 Hz simulation ----
  function tick(dt) {
    if (hostPaused) return;
    if (mode === 'swap-load') {
      swapTime += dt;
      if (swapArtReady()) { swapTime = 0; setMode('swap-crash'); }
      else if (swapTime >= 3) setMode('play'); // Missing art never blocks the real race.
      return;
    }
    if (mode === 'swap-crash') {
      const before = swapTime; swapTime += dt * SWAP_PLAYBACK_RATE;
      if (before < 0.31 && swapTime >= 0.31) sfx('land');
      if (swapTime >= 0.95) setMode('swap-dialog');
      return;
    }
    if (mode === 'swap-boards') {
      swapTime += dt * SWAP_PLAYBACK_RATE;
      if (swapTime >= 1.7) setMode('play');
      return;
    }
    if (mode !== 'play') return;
    const hits = run.state.hits, finale = run.state.finale || 0;
    run.update(dt, { right: down('right') || (down('b') && !down('left')), left: down('left'), down: down('down') });
    if (run.state.hits > hits) sfx('health-loss');
    // The K2 finale: stick the landing, then the binding lets go.
    const k = run.state.finale || 0, passed = (at) => finale < at && k >= at;
    if (passed(2.2)) sfx('land');

    lineT -= dt;
    if (lineT <= 0) line = '';
    for (const e of run.events.splice(0)) { if (SOUNDS[e]) sfx(SOUNDS[e]); if (LINES[e]) { line = LINES[e]; lineT = 1.3; } }
    const s = run.state;
    if (s.phase === 'lose') setMode('lose');
    else if (s.phase === 'win') {
      if (practice) setMode('clear');
      else {
        session.clearLevel(levelIndex, run.stars());
        setMode(session.done ? 'win' : 'clear');
      }
    }
  }
  function frame(now) {
    acc += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60; }
    const scene = mode === 'pause' ? resumeMode : mode;
    if (isSwap(scene) && scene !== 'swap-load') renderer.drawBoardSwap(run.level, scene, swapTime);
    else renderer.draw(run, levelIndex + 1, mode === 'play' ? line : '');
    T.presentNativeFrame(native, canvas, display);
    requestAnimationFrame(frame);
  }

  // Integration and test surface.
  window.TomGoesFirst = {
    quit: () => act('quit'),
    result: () => session.result,
    setRider,
    debug: { act, tick, state: () => ({ mode, practice, levelIndex, swapSeen, swapTime, k2BreakEligible:renderer.k2BreakEligible, held: [...sources.values()], ...run.state }), run: () => run },
  };
  newSession();
  if (embedded) {
    window.addEventListener('message', (e) => {
      const m = e.data;
      if (e.source !== window.parent || e.origin !== location.origin || !m || typeof m !== 'object') return;
      if (m.type === 'sundance-rj-init' && !hostSession && typeof m.session === 'string') { hostSession = m.session; renderer.k2BreakEligible = m.k2BreakEligible === true; if(m.rider)setRider(m.rider); return; }
      if (!hostSession || m.session !== hostSession) return;
      if (m.type === 'sundance-rj-key') {
        if (m.down) press('host:' + m.key, m.key); else release('host:' + m.key);
      }
      if (m.type === 'sundance-rj-pause') { hostPaused = !!m.paused; if (hostPaused) interrupt(); }
    });
    post('sundance-rj-ready');
  }
  if (window.TomGoesFirstRider) setRider(window.TomGoesFirstRider);
  requestAnimationFrame((t) => { last = t; frame(t); });
})();
