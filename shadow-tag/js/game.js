'use strict';
const SRC = Object.fromEntries(['blake', 'ollie', 'pine', 'rock', 'log'].map(k => [k, 'assets/' + k + '.png']));
const A = {};
SRC.blake='../assets/characters/Blake-Snowboard-Pose.png';SRC.ollie='../assets/characters/Ollie-Ski-Glide.png';SRC.pine='../carve-runner/assets/pine-medium.png';SRC.rock='../carve-runner/assets/rock.png';SRC.log='../carve-runner/assets/log.png';
const embedded=window.parent!==window&&new URLSearchParams(location.search).has('embedded');let tagSession=null,tagEquipment=null,tagPose='snowboard-glide',tagComposite=false,tagReady=!embedded;
// The main game may set window.ShadowTagConfig before this script runs.
const CFG = Object.assign({ rounds: 3, autostart: false, sprites: {}, blakeHasBoard: true }, window.ShadowTagConfig);
for (const k in SRC) { A[k] = new Image(); A[k].src = CFG.sprites[k] || SRC[k]; }
let reported = true;
function report(status) {
  if (reported) return; reported = true;
  const detail = { game: 'shadow-tag', version: 1, status, rounds: CFG.rounds, roundsWon: wins[0] };
  window.dispatchEvent(new CustomEvent('shadowtag:result', { detail }));
  if (typeof window.ShadowTagOnResult === 'function') window.ShadowTagOnResult(detail);
  if(embedded&&tagSession)window.parent.postMessage({type:'shadowtag:result',session:tagSession,...detail},location.origin);
}
const cv = document.getElementById('screen'), g = cv.getContext('2d'), hint = document.getElementById('hint');
// Match the master game's physical 2x rendering; keep the original 160x144 logical physics.
g.setTransform(cv.width/160,0,0,cv.height/144,0,0);
if(!embedded&&typeof ArcadeOutfit!=='undefined'){tagEquipment=ArcadeOutfit.get();if(tagEquipment){if(tagEquipment.jib_saw){tagEquipment.all_mountain_snowboard=true;tagEquipment.snowboard_bindings=true}tagPose=tagEquipment.skis||tagEquipment.shop_skis?'ski-glide':'snowboard-glide'}}
const INK = '#233749', ROUND = 35;
const ROUNDS = [['ROUND 1: NOON', 'day'], ['ROUND 2: SUNSET', 'sunset'], ['ROUND 3: NIGHT', 'night']];
let mode = 'title', round = 0, wins = [0, 0], keys = {}, pup = false, time = ROUND, t = 0, it = 1, me, ol, things = [], dist = 0, nextRow = 0, safe = 0, msg = '', msgT = 0, cardT = 0, wantJump = false, seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rider = (x, y) => ({ x, y, vx: 0, air: 0, crash: 0, stun: 0, think: 0, gx: x, gy: y });
function begin() {
  seed = 41 + round * 97; me = rider(56, round === 1 ? 92 : 52); ol = rider(104, round === 1 ? 52 : 92);
  it = round === 1 ? 0 : 1; time = ROUND; things = []; dist = 0; nextRow = 150; safe = 2; msgT = 0; cardT = 0; mode = 'card';
}
function start() { round = 0; wins = [0, 0]; reported = false; begin(); }
const theme = () => ROUNDS[round][1];
// Direction and length of a rider's shadow on the snow (pointing away from the light).
function cast(a) {
  const k = 1 - time / ROUND;
  if (theme() === 'night') {
    let best = null;
    for (const o of things) if (o.k === 'lamp') { const d = Math.hypot(a.x - o.x, a.y - o.y); if (!best || d < best.d) best = { o, d }; }
    const lx = best ? best.o.x : 80, ly = best ? best.o.y : 0, dx = a.x - lx, dy = a.y - ly, m = Math.hypot(dx, dy) || 1;
    return { x: dx / m, y: dy / m, len: Math.max(14, Math.min(32, 10 + m * .25)) };
  }
  const ang = theme() === 'day' ? Math.PI * (.15 + .7 * k) : Math.PI * (.95 - .9 * k);
  return { x: Math.cos(ang), y: Math.sin(ang) * .55, len: theme() === 'day' ? 20 : 34 };
}
function shadow(a) {
  const c = cast(a), up = a.air > 0 ? Math.sin(Math.PI * a.air / .6) : 0;
  // in the air the shadow slides away from the board
  const bx = a.x + c.x * up * 14, by = a.y + c.y * up * 14;
  return { x0: bx + c.x * 7, y0: by + c.y * 7, x1: bx + c.x * c.len, y1: by + c.y * c.len, bx, by, c };
}
function near(px, py, s) {
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0, k = Math.max(0, Math.min(1, ((px - s.x0) * dx + (py - s.y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - s.x0 - dx * k, py - s.y0 - dy * k);
}
function addRow() {
  const y = 170;
  if (theme() === 'night') things.push({ k: 'lamp', x: rnd() < .5 ? 16 : 144, y });
  const r = rnd();
  if (r < .12 && theme() !== 'night') { rnd(); return; } // clear snow, no artificial gray shade square
  const kind = r < .4 ? 'tree' : r < .55 ? 'rock' : r < .65 ? 'log' : 'kicker';
  things.push({ k: kind, x: rnd() < .5 ? 14 + rnd() * 34 : 112 + rnd() * 34, y });
}
function ride(a, dx, dy, jump, dt, who) {
  if (a.crash > 0) { a.crash -= dt; dx *= .6; dy *= .6; jump = false; }
  if (a.air > 0) a.air = Math.max(0, a.air - dt);
  else if (jump) a.air = .6;
  a.vx += (dx * 108 - a.vx) * Math.min(1, dt * (a.air > 0 ? 9 : 18));
  a.x = Math.max(7, Math.min(153, a.x + a.vx * dt)); a.y = Math.max(28, Math.min(138, a.y + dy * 86 * dt));
  for (const o of things) {
    if (o.k === 'lamp' || o.hit === who || Math.abs(o.x - a.x) > (o.k === 'log' ? 11 : o.k === 'kicker' ? 10 : 6) || Math.abs(o.y - a.y) > 4) continue;
    if (o.k === 'kicker') { if (a.air <= 0) { a.air = .6; o.hit = who; } }
    else if (a.air <= 0 && a.crash <= 0) { a.crash = .3; o.hit = who; }
  }
}
function brain(dt) {
  const a = ol, lag = [.3, .24, .18][round]; a.think -= dt;
  if (a.think <= 0) {
    a.think = lag;
    if (it === 1) { const s = shadow(me); if (s) { a.gx = (s.x0 + s.x1) / 2 + (rnd() - .5) * 12; a.gy = (s.y0 + s.y1) / 2; } else { a.gx = me.x; a.gy = me.y; } }
    else if (Math.hypot(a.x - me.x, a.y - me.y) < 48 || rnd() < .15) { a.gx = me.x < 80 ? 95 + rnd() * 50 : 15 + rnd() * 50; a.gy = me.y < 79 ? 90 + rnd() * 34 : 36 + rnd() * 34; }
  }
  let dx = Math.abs(a.gx - a.x) < 3 ? 0 : Math.sign(a.gx - a.x);
  const dy = Math.abs(a.gy - a.y) < 3 ? 0 : Math.sign(a.gy - a.y);
  let jump = it === 0 && Math.hypot(a.x - me.x, a.y - me.y) < 24 && rnd() < dt * 3;
  const block = things.find(o => !['lamp', 'kicker'].includes(o.k) && o.hit !== 1 && o.y > a.y && o.y < a.y + 26 && Math.abs(o.x - a.x) < (o.k === 'log' ? 17 : 11));
  if (block) { if (block.k === 'tree') dx = a.x >= block.x ? 1 : -1; else if (block.y - a.y < 14) jump = true; }
  const pace = [.55, .63, .7][round];
  return [dx * pace, dy * pace, jump];
}
let tagHeard = { mode: 'title', it: 1 };
window.SundanceAudio?.scene('shadow-tag');
function tagSound() {
  const A = window.SundanceAudio;
  if (A) {
    if (mode !== tagHeard.mode) {
      if (mode === 'play' && tagHeard.mode !== 'pause') A.effect('game-start');
      else if (mode === 'end') A.effect(it === 1 ? 'game-correct' : 'game-wrong');
      else if (mode === 'final') A.effect(wins[0] > wins[1] ? 'game-success' : 'game-fail');
    } else if (mode === 'play' && it !== tagHeard.it) A.effect('snow-hit');
  }
  tagHeard = { mode, it };
}
function step(dt) {
  if(mode==='exit-confirm'||mode==='pause')return;
  t += dt;
  if (mode === 'card') { cardT += dt; if (cardT > 2.2) mode = 'play'; return; }
  if (mode !== 'play') return;
  time -= dt; msgT -= dt; safe -= dt;
  const v = 52 + round * 6; dist += v * dt;
  for (const o of things) o.y -= v * dt;
  things = things.filter(o => o.y > -50);
  if (dist > nextRow - 150) { nextRow += 62; if (time > 3) addRow(); }
  const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  ride(me, dx, dy, wantJump, dt, 0); wantJump = false;
  const [ox, oy, oj] = brain(dt); ride(ol, ox, oy, oj, dt, 1);
  const a = it ? ol : me, b = it ? me : ol, s = shadow(b);
  if (safe <= 0 && s && a.air <= 0 && a.crash <= 0 && near(a.x, a.y, s) < 7) {
    msg = it ? 'OLLIE GOT YOU!' : 'GOTCHA!'; msgT = 1.3; it = 1 - it; safe = 1.6;
  }
  if (time <= 0) { time = 0; wins[it === 1 ? 0 : 1]++; mode = 'end'; }
}
let exitChoice=0,exitFrom='pause';
function requestExit(){exitFrom=mode;mode='exit-confirm';exitChoice=0;keys={};wantJump=false}
function press(k) {
  if(!tagReady)return;
  if(mode==='exit-confirm'){if(k==='b'||k==='start'||k==='a'&&!exitChoice){mode=exitFrom;keys={};return}if(['up','down','left','right'].includes(k))exitChoice=1-exitChoice;else if(k==='a'&&exitChoice){mode='title';keys={};report('quit')}return}
  if (mode === 'title') { if (k === 'a' || k === 'start') start(); else if(k==='b'&&embedded&&tagSession){reported=false;requestExit()} }
  else if (mode === 'card') { if (k === 'a') mode = 'play'; }
  else if (mode === 'play') { if (k === 'a' || k === 'b') wantJump = true; if (k === 'start') mode = 'pause'; }
  else if (mode === 'pause') { if (k === 'start' || k === 'a') mode = 'play'; else if (k === 'b') requestExit() }
  else if (mode === 'end') { if (k === 'a' || k === 'start') { if (round < CFG.rounds - 1) { round++; begin(); } else { mode = 'final'; } } }
  else if (mode === 'final') { if (k === 'a' || k === 'start') { report(wins[0] > wins[1] ? 'win' : 'loss'); mode = 'title'; } }
}
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function text(s, x, y, color = INK, align = 'center') { g.font = '16px Mono, monospace'; g.textAlign = align; g.fillStyle = color; g.fillText(s, Math.round(x), Math.round(y)); }
function panel(x, y, w, h) { box(x, y, w, h, INK); box(x + 1, y + 1, w - 2, h - 2, '#fffdf1'); }
function sprite(key, x, foot, h) {
  const im = A[key]; if (!im.width) return;
  const hh = h || im.height, w = Math.round(im.width * hh / im.height);
  g.drawImage(im, Math.round(x - w / 2), Math.round(foot - hh), w, hh);
}
const olKey = () => 'ollie';
function snow() {
  const c = { day: ['#f2f8fc', '#d4e6f0'], sunset: ['#fbe0c8', '#edc3a6'], night: ['#8b9ecb', '#6f83b3'] }[theme()];
  box(0, 0, 160, 144, c[0]);
  for (let i = 0; i < 34; i++) box((i * 67) % 160, ((i * 41 - dist) % 150 + 150) % 150, 3, 1, c[1]);
}
// The rider's own outline, laid flat on the snow in the light's direction.
const dark = {};
function silhouette(key, color) {
  const id = key + color;
  if (!dark[id]) { const im = A[key]; if (!im.width) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); dark[id] = c; }
  return dark[id];
}
function drawShadow(a, who, key) {
  const s = shadow(a); if (!s) return;
  const target = who !== it && safe <= 0;
  const im = silhouette(key, target ? '#7b35b8' : '#3b4668'); if (!im) return;
  const L = s.c.len, w = 15;
  g.save(); g.globalAlpha = .85;
  g.translate(s.bx, s.by); g.rotate(Math.atan2(s.c.y, s.c.x) + Math.PI / 2);
  g.drawImage(im, -w / 2, -L, w, L);
  g.restore();
}
function thing(o) {
  if (o.k === 'tree') sprite('pine', o.x, o.y + 3, 26);
  else if (o.k === 'rock') sprite('rock', o.x, o.y + 4, 11);
  else if (o.k === 'log') sprite('log', o.x, o.y + 5, 14);
  else if (o.k === 'kicker') { box(o.x - 9, o.y - 3, 18, 6, INK); box(o.x - 8, o.y - 2, 16, 2, '#f2b63c'); box(o.x - 8, o.y, 16, 2, '#fff'); }
  else if (o.k === 'lamp') { box(o.x - 1, o.y - 20, 2, 22, '#1a2140'); g.globalAlpha = .3; box(o.x - 9, o.y - 27, 18, 14, '#ffe27a'); g.globalAlpha = 1; box(o.x - 3, o.y - 23, 6, 6, '#ffe27a'); }
}
function drawRider(a, key, h) {
  const up = a.air > 0 ? Math.sin(Math.PI * a.air / .6) * 12 : 0;
  if (a.crash > 0 && Math.floor(t * 10) % 2) return;
  const foot = a.y - up + 2;
  if (key === 'blake' && !CFG.blakeHasBoard) { box(a.x - 9, foot - 2, 18, 4, INK); box(a.x - 8, foot - 1, 16, 2, '#d8323c'); }
  sprite(key, a.x, foot, key === 'blake' ? 30 : 25);
}
function draw() {
  if (mode === 'title'||mode==='exit-confirm'&&exitFrom==='title') {
    round = 0; time = ROUND * .75; dist = t * 40; things = []; snow();
    drawShadow({ x: 44, y: 116, air: 0 }, 0, 'blake'); drawShadow({ x: 112, y: 116, air: 0 }, 1, olKey());
    drawRider({ x: 44, y: 116, air: 0, crash: 0 }, 'blake', 30); drawRider({ x: 112, y: 116, air: 0, crash: 0 }, olKey());
    panel(8, 10, 144, 56); text('SHADOW TAG', 80, 26); text('Ride across a', 80, 40); text('shadow to tag!', 80, 50); text('A: DROP IN', 80, 62);
  } else if (mode === 'final') {
    snow(); panel(14, 34, 132, 62);
    text(wins[0] > wins[1] ? 'YOU WIN!' : 'OLLIE WINS!', 80, 54); text(CFG.rounds > 1 ? 'ROUNDS ' + wins[0] + ' - ' + wins[1] : 'Bottom of the run', 80, 70); text('A: DONE', 80, 87);
  } else {
    snow();
    drawShadow(me, 0, 'blake'); drawShadow(ol, 1, olKey());
    const list = things.map(o => ({ y: o.y, f: () => thing(o) }));
    list.push({ y: me.y, f: () => drawRider(me, 'blake', 30) }, { y: ol.y, f: () => drawRider(ol, olKey()) });
    list.sort((p, q) => p.y - q.y).forEach(o => o.f());
    const who = it ? ol : me, top = who.y - (it ? 30 : 36) - (who.air > 0 ? Math.sin(Math.PI * who.air / .6) * 12 : 0);
    box(who.x - 7, top - 7, 14, 9, '#b0283f'); text('IT', who.x, top + 1, '#fff');
    box(0, 0, 160, 13, '#fffdf1'); text('YOU ' + wins[0], 3, 10, INK, 'left'); text(Math.ceil(time) + '', 80, 10); text('OLLIE ' + wins[1], 157, 10, INK, 'right');
    box(0, 13, 160 * (1 - time / ROUND), 2, '#3d8f6f');
    if (msgT > 0) { panel(24, 17, 112, 15); text(msg, 80, 28); }
    if (mode === 'card') { panel(6, 30, 148, 44); text(CFG.rounds > 1 ? ROUNDS[round][0] : 'SHADOW TAG', 80, 46); text(it ? 'Ollie is IT. Ride!' : 'You are IT!', 80, 62); }
    if (mode === 'pause') { panel(30, 46, 100, 36); text('PAUSED', 80, 61); text('B: QUIT', 80, 76); }
    if (mode === 'end') { panel(12, 34, 136, 52); text(it === 1 ? 'YOU TAKE IT!' : 'OLLIE TAKES IT!', 80, 52); text('Still IT = lose', 80, 66); text(round < CFG.rounds - 1 ? 'A: NEXT RUN' : 'A: RESULTS', 80, 79); }
  }
  if(mode==='exit-confirm'){panel(6,32,148,80);text('ARE YOU SURE?',80,48);text('Progress will be lost.',80,62);text((exitChoice===0?'▶ ':'  ')+'Keep playing',18,83,INK,'left');text((exitChoice===1?'▶ ':'  ')+'Leave match',18,101,INK,'left')}
  const h = { 'exit-confirm':'↑ ↓ Choose · A Confirm · B Stay',title: 'Shadow tag with Ollie', card: 'A: ready', play: 'D-pad: steer · A: jump', pause: 'START: resume', end: 'A: continue', final: 'Good game' }[mode];
  if (hint.textContent !== h) hint.textContent = h;
}
const MAP = { ' ': 'a', Enter: 'start', z: 'a', x: 'b', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'a', b: 'b' };
const down = k => { keys[k] = true; press(k); };
const pad = document.querySelector('nav'), arrows = [...pad.querySelectorAll('[data-key]')];
let padId = null;
function steer(e) {
  const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, far = Math.hypot(x, y) > r.width * .08;
  const want = { left: far && x < -Math.abs(y) * .4, right: far && x > Math.abs(y) * .4, up: far && y < -Math.abs(x) * .4, down: far && y > Math.abs(x) * .4 };
  for (const el of arrows) { const k = el.dataset.key; if (want[k] && !keys[k]) down(k); else if (!want[k]) keys[k] = false; el.classList.toggle('on', !!want[k]); }
}
function release(e) { if (e.pointerId !== padId) return; padId = null; for (const el of arrows) { keys[el.dataset.key] = false; el.classList.remove('on'); } }
pad.addEventListener('pointerdown', e => { e.preventDefault(); padId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (_) {} steer(e); });
pad.addEventListener('pointermove', e => { if (e.pointerId === padId) steer(e); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, release);
for (const el of document.querySelectorAll('[data-key]')) {
  if (pad.contains(el)) continue;
  const k = el.dataset.key, up = () => { keys[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (_) {} down(k); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up);
}
addEventListener('keydown', e => { const k = MAP[e.key]; if (k && !e.repeat) { e.preventDefault(); down(k); } });
addEventListener('keyup', e => { const k = MAP[e.key]; if (k) keys[k] = false; });
addEventListener('blur', () => { keys = {}; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') mode = 'pause'; });
let last = 0, acc = 0;
function tightRider(im){
 const width=im.naturalWidth||im.width,height=im.naturalHeight||im.height;if(!width||!height)return null;
 const raw=document.createElement('canvas');raw.width=width;raw.height=height;const rg=raw.getContext('2d');rg.drawImage(im,0,0);
 const p=rg.getImageData(0,0,width,height).data;let x0=width,y0=height,x1=-1,y1=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(p[(y*width+x)*4+3]>=128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1<x0)return null;const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;const og=out.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(raw,x0,y0,out.width,out.height,0,0,out.width,out.height);return out
}
const normalizedRiders=new Set();
function clearTagShadow(key){for(const k of Object.keys(dark))if(k.startsWith(key))delete dark[k]}
function updateTagOutfit(){
 // Normalize Ollie and the actual fallback pose once; use approved rider art, not the prototype placeholders.
 for(const key of ['ollie','blake'])if(!normalizedRiders.has(key)&&A[key]?.complete&&A[key].naturalWidth){const frame=tightRider(A[key]);if(frame){A[key]=frame;normalizedRiders.add(key);clearTagShadow(key)}}
 if(!tagEquipment||tagComposite||typeof SundanceSprites==='undefined')return;
 const im=SundanceSprites.composite(tagPose,tagEquipment);if(!im)return;
 const trimmed=tightRider(im);if(!trimmed)return;A.blake=trimmed;tagComposite=true;CFG.blakeHasBoard=true;normalizedRiders.add('blake');clearTagShadow('blake');
}
function frame(now) {
 updateTagOutfit();
  acc += Math.min(.1, (now - last) / 1000 || 0); last = now;
  while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; }
  g.imageSmoothingEnabled = false; tagSound(); draw(); requestAnimationFrame(frame);
}
if(embedded){
 addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='shadowtag:init'||tagReady||typeof e.data.session!=='string')return;
 const m=e.data;tagSession=m.session;CFG.rounds=m.quest?1:3;tagEquipment=m.equipment&&typeof m.equipment==='object'?m.equipment:null;tagPose=m.sport==='ski'?'ski-glide':'snowboard-glide';tagReady=true;if(m.quest)start();});
 window.parent.postMessage({type:'shadowtag:ready'},location.origin);
}
document.fonts.load('16px Mono').finally(() => { if (!embedded&&CFG.autostart) start(); requestAnimationFrame(frame); });
window.__tag = { s: () => ({ mode, wins, it, time, me, ol, shadow: ol && shadow(ol) }) };
