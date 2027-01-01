'use strict';
const { RIDERS: C, makeShift, chairSlope, TIERS, TIER_SPEEDS, TIER_GRAB, TIER_PERFECT, QUAD_HALF, seatLayout, chairSpeed } = typeof module === 'object' ? require('./roster.js') : window.LiftRoster;
const A = {};
for (const id in C) { A[id] = new Image(); A[id].src = 'assets/riders/' + id + '.png'; }
A.pine = new Image(); A.pine.src = 'assets/pine.png';

const cv = document.getElementById('screen'), g = cv.getContext('2d');
const hint = document.getElementById('hint');g.setTransform(cv.width/160,0,0,cv.height/144,0,0);
const SHIFT_TARGET=12;
const LINE = 84, START = 164, FLOOR = 122, CHAIR = 34, SLOW = .35, POWER = 3, GRAB = 11, PERFECT = 4;
let shift=makeShift(),lastTier=-1,completionSent=false,finishChoice=0;
let mode = 'title', n = 0, hearts = 3, score = 0, stars = 0, run = null, keys = {}, clock = 0;
let best = 0; try { best = +localStorage.getItem('liftie-best') || 0; } catch (e) {}

function setup() {
  const ids=shift[n][1],{total,fit}=seatLayout(ids);
  let x = LINE - total / 2;
  const riders = ids.map((id, i) => { const w=C[id].seat*fit,r={id,w,fit,slot: x + w / 2, x: START + (x - LINE + total / 2) + i * 4, t: i * .7, y: 0, vy: 0, spin: 0 }; x += w; return r; });
  return { riders,total,speed:operatingSpeed(n),grabWindow:Math.max(5,TIER_GRAB[shift[n][2]]-Math.max(0,n-23)*.045),perfectWindow:Math.max(1.6,TIER_PERFECT[shift[n][2]]-Math.max(0,n-23)*.025),chair: -total / 2 - 10, power: POWER, state: 'load', t: 0, pressed: null, lift: 0, tilt: 0, targetTilt: chairSlope(riders,LINE) };
}
const tierOf = i => shift[i][2];
// Retain the tested rider-combination sequence; increase the actual speed and narrow timing after completion.
const operatingSpeed=i=>chairSpeed(Math.min(i,23))+Math.min(14,Math.max(0,i-11)*.35);
function extendShift(){if(n>=shift.length)shift.push(...makeShift().slice(2).map(c=>[c[0],c[1],4]))}
const audio = window.SundanceAudio;
const cue = id => audio?.effect(id);
audio?.scene('lift-operator');audio?.state('title');
function begin() {
  const tier=tierOf(n),fresh=tier!==lastTier, checkpoint=fresh&&lastTier>=0;
  if(fresh){hearts=3;lastTier=tier;}
  run=setup(); mode=checkpoint?'checkpoint':'card'; run.t=0;
  audio?.state(mode);
  if(checkpoint)cue('game-round');
}
function startCard(){mode='play';run.t=0;audio?.state('play');}
function continueLevel(){mode='card';run.t=0;audio?.state('card');}
let reported = true;
function report(status) {
  if(status==='complete'){if(completionSent)return;completionSent=true;}else{if(reported)return;reported=true;}
  // A perfectly loaded chair still riding away isn't a completed chair yet.
  // On quit only report stars belonging to completed chairs, so the host can accept the result.
  const chairs=n;
  const detail = { game: 'lift-operator', version: 1, status, success: status !== 'quit', chairs, stars:Math.min(stars,chairs) };
  if(typeof location!=='undefined'&&window.parent&&window.parent!==window){const session=new URLSearchParams(location.search).get('liftSession');if(session)window.parent.postMessage({type:'sundance-lift-operator-result',session,...detail},location.origin)}
  if(status==='complete')return;
  window.dispatchEvent(new CustomEvent('liftoperator:result', { detail }));
  if (typeof window.LiftOperatorOnResult === 'function') window.LiftOperatorOnResult(detail);
}
function newShift() { shift=makeShift();lastTier=-1;n = 0; hearts = 3; score = 0; stars = 0; reported = false;completionSent=false;finishChoice=0; cue('game-start'); begin(); }
const ready = () => run.riders.every(r => Math.abs(r.x - r.slot) < 2);
function fail(why) {
  run.state = 'oops'; run.why = why; run.t = 0; hearts--; cue('lift-operator-bonk');
  run.riders.forEach((r, i) => { r.vy = -50 - i * 14; });
}
function step(dt) {
  clock += dt;
  if (!run || !['card','play'].includes(mode)) return;
  run.t += dt;
  if (mode === 'card') { if (run.t > 2.25) startCard(); return; }
  if (mode !== 'play') return;
  if (run.state === 'load') {
    const slow = keys.b && run.power > 0;
    if (slow) run.power = Math.max(0, run.power - dt);
    run.slow = slow;
    const v = run.speed * (slow ? SLOW : 1);
    run.chair += v * dt; run.lift += v * dt;
    for (const r of run.riders) {
      r.t += dt;
      const stop = C[r.id].habit === 'stops' && r.t % 2 > 1.6;
      r.stopped = stop && r.x > r.slot + 2;
      if (!r.stopped) r.x = Math.max(r.slot, r.x - C[r.id].speed*(run.speed/chairSpeed(Math.min(n,23))) * dt);
    }
    if (run.chair > LINE + run.grabWindow) {
      if (!ready()) fail('THEY WEREN\'T READY!');
      else fail(run.pressed === null ? 'BONK! MISSED THE BUMP' : 'TOO EARLY!');
    }
  } else if (run.state === 'ride') {
    run.chair += (run.speed+12)*dt;run.lift+=(run.speed+12)*dt; run.tilt+=(run.targetTilt-run.tilt)*Math.min(1,dt*9);
    if (run.t > 2.1) next();
  } else {
    for (const r of run.riders) { r.vy += 150 * dt; r.y += r.vy * dt; r.spin += dt * 8; if (r.y > 0) { r.y = 0; r.vy = 0; r.spin = 0; } }
    if (run.t > 2.2) { if (hearts <= 0) { mode = 'over'; audio?.state('over');cue('game-fail');save(); } else begin(); }
  }
}
function save() { if (score > best) { best = score; try { localStorage.setItem('liftie-best', best); } catch (e) {} } }
function next() { n++; if (n === SHIFT_TARGET) { mode = 'done';finishChoice=0; audio?.state('done');cue('game-success');save();run=null;report('complete'); } else {if(n>SHIFT_TARGET)save();extendShift();begin();} }
function endShift(){if(n>=SHIFT_TARGET)save();report(n>=SHIFT_TARGET?'win':'quit');mode='title';run=null;keys={};audio?.state('title')}
function grab() {
  if (run.state !== 'load' || run.pressed !== null) return;
  const off = Math.abs(run.chair - LINE);
  run.pressed = run.chair;
  if (off <= run.grabWindow && ready()) {
    run.state = 'ride'; run.t = 0; run.perfect = off <= run.perfectWindow;
    run.chair = LINE;
    score += run.riders.length * 100 + (run.perfect ? 100 : 0); if (run.perfect) stars++;
    cue(run.perfect?'game-correct':'lift-arrive');
  }
}
let exitFrom='',exitChoice=0;
function requestExit(){if(mode==='exit-confirm')return;exitFrom=mode;exitChoice=0;keys={};mode='exit-confirm';audio?.state('pause')}
function leaveShift(){exitFrom='';endShift()}
function exitInput(k){if(k==='b'||k==='start'||k==='a'&&!exitChoice){mode=exitFrom;exitFrom='';keys={};audio?.state(mode);return}
 if(['up','down','left','right'].includes(k))exitChoice=1-exitChoice;
 else if(k==='a'&&exitChoice)leaveShift()}
function press(k) {
  if(mode==='exit-confirm'){exitInput(k);return}
  if (mode === 'title') {
    if (k === 'a' || k === 'start') newShift();
    else if(k==='b'&&typeof location!=='undefined'&&window.parent!==window&&new URLSearchParams(location.search).has('liftSession')&&new URLSearchParams(location.search).get('replay')==='1'){reported=false;requestExit()}
  } else if (mode === 'play') { if (k === 'a') grab(); if(k==='start'){mode='pause';audio?.state('pause');} }
  else if (mode === 'pause') { if(k==='start'||k==='a'){mode='play';audio?.state('play');} else if(k==='b')requestExit() }
  else if (mode === 'checkpoint') { if(k==='a'||k==='start')continueLevel(); }
  else if (mode === 'card') { if (k === 'a') startCard(); }
  else if (mode === 'over') { if (k === 'a') { hearts = 3; begin(); } else if (k === 'b') requestExit() }
  else if (mode === 'done') { if(['up','down','left','right'].includes(k))finishChoice=1-finishChoice;else if(k==='a'||k==='start'){if(finishChoice){extendShift();begin();}else endShift()} }
}

/* ---------- drawing ---------- */
const INK = '#233749';
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function text(s, x, y, size = 16, color = INK, align = 'center') {
  g.font = size + 'px Mono, monospace'; g.textAlign = align; g.fillStyle = color; g.fillText(s, Math.round(x), Math.round(y));
}
function panel(x, y, w, h) { box(x, y, w, h, INK); box(x + 1, y + 1, w - 2, h - 2, '#fffdf1'); }
function sprite(id, cx, foot, spin = 0, fit=1) {
  const im = A[id];
  if (!im || !(im.complete&&im.naturalWidth || im.getContext&&im.width)) { // art not supplied yet
    const hh=Math.round(C[id].height*fit),ww=Math.round((C[id].seat-2)*fit);
    box(cx - ww / 2, foot - hh, ww, hh, INK); box(cx - ww / 2 + 1, foot - hh + 1, ww - 2, hh - 2, '#fffdf1'); text('?', cx, foot - hh / 2 + 4);
    return;
  }
  const crop=C[id].crop,h=Math.round(C[id].height*fit),w=Math.round((crop?crop[2]/crop[3]:im.width/im.height)*h);
  g.save(); g.translate(Math.round(cx), Math.round(foot - h / 2));
  if (spin) g.rotate(Math.floor(spin) * Math.PI / 2);
  if(crop){g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(im,...crop,-Math.floor(w/2),-Math.floor(h/2),w,h)}else g.drawImage(im, -Math.floor(w / 2), -Math.floor(h / 2), w, h);
  g.restore();
}
// The cable runs level over the loading spot, then climbs toward the top of the hill.
const rise = x => x <= LINE ? 0 : (x - LINE) * .5;
function scene(lift) {
  box(0, 0, 160, 144, '#bfdbe8');
  for (let x = 0; x < 160; x++) box(x, 70 - Math.abs((x % 74) - 37) * .7, 1, 60, '#d9ebf1');
  const t = A.pine;
  if (t.width) [[8, 26], [30, 20], [132, 24], [151, 30]].forEach(([x, h]) => g.drawImage(t, x - h * .44, FLOOR - 6 - h, h * .875, h));
  box(0, FLOOR, 160, 22, '#f7fbfd'); box(0, FLOOR, 160, 1, '#9fbcd0');
  for (let x = 0; x < 160; x++) box(x, 24 - rise(x), 1, 1, INK);
  for (let x = (lift % 14); x < 160; x += 14) box(x, 23 - rise(x), 2, 3, '#5d7182');
  box(18, 24, 4, FLOOR - 24, '#6e8494'); box(12, 20, 16, 4, '#46596b');
  // operator shack and load line
  box(0, 90, 15, 32, '#8a4b35'); box(0, 86, 18, 5, '#eef4f8'); box(3, 97, 8, 9, '#f4d98a');
  for (let x = LINE - QUAD_HALF; x < LINE + QUAD_HALF; x += 6) box(x, FLOOR + 2, 4, 2, '#d8323c');
}
// One quad chair, four passenger places at most. Step each bar into whole pixels.
function beam(x,y,half,tilt,thickness,color){for(let dx=-half;dx<half;dx++)box(x+dx,y+Math.round(dx*tilt),1,thickness,color)}
function chair(x, total, tilt=0, bounce=0) {
  const up=rise(x)+bounce,seat=FLOOR-9-up,half=QUAD_HALF;
  box(x-1,24-up,2,seat-14-(24-up),'#46596b');
  beam(x,seat-14,half,tilt,2,'#46596b');
  box(x-half,seat-14+Math.round(-half*tilt),2,17,'#46596b');box(x+half-2,seat-14+Math.round((half-2)*tilt),2,17,'#46596b');
  return {seat,half,tilt};
}
function seatBar(x,total,tilt=0,bounce=0){const seat=FLOOR-9-rise(x)-bounce,half=QUAD_HALF;beam(x,seat,half,tilt,3,INK);beam(x,seat+1,half-1,tilt,1,'#c9a57a');
 for(const dx of [-half/2,0,half/2])box(x+dx,seat+Math.round(dx*tilt)+1,1,2,'#725d51');
}
function heartIcon(x,y,full){
 const pixels=['.##.##.','#######','#######','.#####.','..###..','...#...'];
 for(let row=0;row<pixels.length;row++)for(let col=0;col<7;col++)if(pixels[row][col]==='#'){
 const border=[[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>pixels[row+dy]?.[col+dx]!=='#');
 box(x+col,y+row,1,1,border?'#783b48':full?'#bd3d53':'#d8e4e7');
 }
 if(full)box(x+1,y+1,1,1,'#ec8290');
}
function hud() {
  for (let i = 0; i < 3; i++) heartIcon(3+i*8,3,i<hearts);
  text(score + '', 156, 11, 16, INK, 'right');
  text(n<SHIFT_TARGET?'CHAIR '+(n+1)+'/'+SHIFT_TARGET:'BONUS '+(n+1-SHIFT_TARGET),82,11);
}
function draw() {
  if (mode === 'title'||mode==='exit-confirm'&&exitFrom==='title') {
    scene(clock * 12);
    const x = 84; chair(x, 62); sprite('blake', x - 16, FLOOR - 6); sprite('tom', x + 12, FLOOR - 5); seatBar(x, 62);
    panel(10, 28, 140, 46); text('LIFT OPERATOR', 80, 43); text('B: SLOW CHAIR', 80, 56); text('A: BUMP CHAIR', 80, 68);
    if (best) text('BEST ' + best, 80, 140);
  } else if(mode==='checkpoint'){
    scene(0);panel(8,22,144,98);
    text('CHECKPOINT!',80,40);text('LEVEL '+(tierOf(n)+1)+' OF '+TIERS.length,80,55);
    text(n>=SHIFT_TARGET?'BONUS SHIFT':'SHIFT IN PROGRESS',80,70,14,'#b0283f');
    text('HEARTS REFILLED',80,86,13);text('A: CONTINUE',80,106);
  } else if (mode === 'done' || mode === 'over') {
    scene(0);
    panel(8, 22, 144, 88);
    text(mode === 'done' ? 'SHIFT COMPLETE!' : 'LIFT CLOSED', 80, 40);
    text('SCORE ' + score, 80, 58); text('PERFECT LOADS '+Math.min(stars,n)+'/'+n,80,72);
    if (mode === 'over') { text('A: RETRY THIS CHAIR', 80, 90); text(n>=SHIFT_TARGET?'B: END SHIFT':'B: QUIT',80,103); } else {text((finishChoice===0?'▶ ':'  ')+'End shift',18,87,16,INK,'left');text((finishChoice===1?'▶ ':'  ')+'Keep playing',18,102,16,INK,'left');}
  } else if (run) {
    scene(run.lift);
    const riding = run.state === 'ride';
    const cx=run.chair,tilt=riding?run.tilt:0;
    const weight=run.riders.reduce((sum,r)=>sum+C[r.id].mass,0);
    const bounce=riding?Math.round(-Math.min(5,Math.max(0,weight-1.6)*1.5)*Math.sin(run.t*15)*Math.exp(-run.t*5)):0;
    const c=chair(cx,run.total,tilt,bounce);
    if (riding) {
      run.riders.forEach((r, i) => sprite(r.id, cx + r.slot - LINE, c.seat+3+Math.round((r.slot-LINE)*tilt)+(Math.floor(run.t*6+i)%2),0,r.fit));
    } else {
      run.riders.forEach(r => {
        const walking = run.state === 'load' && !r.stopped && r.x > r.slot + 1;
        sprite(r.id, r.x, FLOOR + r.y - (walking ? Math.floor(r.t * 8) % 2 : 0), r.spin,r.fit);
        if (r.stopped) text('!', r.x, FLOOR - 34, 16, '#b0283f');
      });
    }
    seatBar(cx,run.total,tilt,bounce);
    hud();
    if (run.state === 'load') {
      box(4, 135, 62, 6, INK); box(5, 136, 60 * run.power / POWER, 4, run.slow ? '#e0a526' : '#3d8f6f');
      text('B SLOW', 70, 141, 16, INK, 'left');
      // coaching only for the first two chairs
      if (n < 2 && mode === 'play') {
        if (!ready() && run.chair > 16) text('HOLD B!', 80, 40, 16, '#b0283f');
        else if (Math.abs(run.chair - LINE) <= run.grabWindow && ready()) text('A: BUMP!', 80, 40, 16, '#b0283f');
      }
    }
    if (mode === 'card') { const names=shift[n][1].map(id=>C[id].name);const h=22+12*names.length;panel(4,19,152,h);text('NEXT CHAIR',80,33,14,'#b0283f');names.forEach((name,i)=>text((i?'+ ':'')+name,80,46+i*12,14)); }
    if (riding) {text(run.perfect ? 'PERFECT!' : 'LOADED!', 46, 40);if(run.perfect){box(73,34,2,7,'#d59c22');box(70,37,8,2,'#d59c22');box(72,36,4,4,'#ffdb57')}}
    if (run.state === 'oops') { panel(6, 30, 148, 18); text(run.why, 80, 43, 16, '#b0283f'); }
    if (mode === 'pause') { panel(24, 47, 112, 43); text('PAUSED', 80, 62);text(n>=SHIFT_TARGET?'B: END SHIFT':'B: QUIT',80,80); }
  }
  if(mode==='exit-confirm'){panel(6,32,148,80);text('ARE YOU SURE?',80,48);text(n>=SHIFT_TARGET?'Shift complete.':'Progress will be lost.',80,62,14);text((exitChoice===0?'▶ ':'  ')+'Keep playing',18,83,16,INK,'left');text((exitChoice===1?'▶ ':'  ')+(n>=SHIFT_TARGET?'End shift':'Leave shift'),18,101,16,INK,'left')}
  const h = { 'exit-confirm':'↑ ↓ Choose · A Confirm · B Stay',title: 'Hold B to slow · Bump (A) when riders ready at line', play: 'Hold B to slow · Bump (A) when riders ready at line', card: 'A: ready', checkpoint: 'A: continue · hearts refilled', pause: 'START: resume · B '+(n>=SHIFT_TARGET?'end shift':'quit'), over: 'A retry · B '+(n>=SHIFT_TARGET?'end shift':'quit'), done: '↑ ↓ Choose · A Confirm' }[mode];
  if (hint.textContent !== h) hint.textContent = h;
}
const MAP = { ' ': 'a', Enter: 'start', z: 'a', x: 'b', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'a', b: 'b' };
const down = k => { keys[k] = true; press(k); };
for (const el of document.querySelectorAll('[data-key]')) {
  const k = el.dataset.key, up = () => { keys[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (_) {} down(k); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up);
}
addEventListener('keydown', e => { const k = MAP[e.key]; if (k && !e.repeat) { e.preventDefault(); down(k); } });
addEventListener('keyup', e => { const k = MAP[e.key]; if (k) keys[k] = false; });
addEventListener('blur', () => { keys = {}; });
document.addEventListener('visibilitychange', () => { if(document.hidden&&mode==='play'){mode='pause';audio?.state('pause');} });
let liftOutfitReady=false;
function equipLiftBlake(){if(liftOutfitReady||typeof ArcadeOutfit==='undefined'||typeof SundanceSprites==='undefined')return;const eq=ArcadeOutfit.get();if(!eq)return;const im=SundanceSprites.composite('s-idle',eq);if(!im)return;
 const p=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let x0=im.width,y0=im.height,x1=-1,y1=-1;for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(p[(y*im.width+x)*4+3]>=128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<x0)return;
 const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(im,x0,y0,c.width,c.height,0,0,c.width,c.height);A.blake=c;liftOutfitReady=true
}
let last = 0, acc = 0;
function frame(now) {
  equipLiftBlake();acc += Math.min(.1, (now - last) / 1000 || 0); last = now;
  while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; }
  g.imageSmoothingEnabled = false; draw(); requestAnimationFrame(frame);
}
document.fonts.load('16px Mono').finally(() => requestAnimationFrame(frame));
window.__lift = { state: () => ({ mode, n, hearts, score, chair: run && run.chair, ready: run && run.state === 'load' && ready(), rs: run && run.state, power: run && run.power }), LINE };
window.__lift = { state: () => ({ mode, n, hearts, score, chair: run && run.chair, ready: run && run.state === 'load' && ready(), rs: run && run.state, power: run && run.power }), LINE };
