'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const base = path.join(__dirname, '../dist/tom-goes-first/js/');
require(base + 'levels.js'); require(base + 'engine.js'); require(base + 'routes.js');
const T = require(base + 'session.js');
const DT = 1 / 60;
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS', name); }
function ride(run, jumps, input = {}, stop = () => false) {
  let j = 0;
  for (let f = 0; f < 20000 && (run.state.phase === 'play' || run.state.phase === 'finale'); f++) {
    if (stop(run.state)) break;
    if (run.state.hold <= 0 && j < jumps.length && run.state.x >= jumps[j] - 0.001) { run.jump(); j++; }
    run.update(DT, T.pilot(run.level, run.state.x, input));
  }
  return run.state;
}
// A flat test course, for isolating one mechanic.
const course = (extra) => Object.assign({ end: 5000, speed: 80, plats: [{ x0: -80, x1: 6000, y: 116, t: 'snow', solid: true }], haz: [], springs: [], checks: [], zones: [] }, extra);
const calm = (L) => ({ ...L, zones: L.zones.filter((z) => z.kind !== 'chase') });

T.LEVELS.forEach((L, i) => test(`level ${i + 1}: shipped demonstration route wins without damage`, () => {
  const s = ride(T.createRun(L), T.ROUTES[i]);
  assert.equal(s.phase, 'win'); assert.equal(s.hearts, 3);
}));
for (const [name, input] of [['slow', { left: true }], ['fast', { right: true }]]) {
  T.LEVELS.forEach((L, i) => test(`level ${i + 1}: a damage-free route exists holding ${name}`, () => {
    // Holding slow all through the snowball chase is meant to hurt, so it is left out here.
    assert.ok(T.solve(name === 'slow' ? calm(L) : L, input));
  }));
}
T.LEVELS.forEach((L, i) => test(`level ${i + 1} cannot be won without jumping`, () => {
  assert.equal(ride(T.createRun(L), []).phase, 'lose');
}));
test('double jump: one extra press in the air, refilled on landing', () => {
  const peak = (presses) => {
    const run = T.createRun(course({})); let top = 116, used = 0;
    for (let f = 0; f < 120; f++) {
      if (used < presses && (f === 0 || (f % 18 === 0 && run.state.air))) { run.jump(); used++; }
      run.update(DT); top = Math.min(top, run.state.y);
    }
    assert.equal(run.state.airJumps, 1);
    return 116 - top;
  };
  assert.ok(peak(2) > peak(1) + 15); assert.ok(peak(3) - peak(2) < 1, 'no triple jump');
});
test('duck passes under a branch; standing hits it', () => {
  const make = () => T.createRun(course({ haz: [{ kind: 'branch', x: 90, y: 116, w: 16, h: 0, over: true }] }));
  for (const [down, hearts] of [[true, 3], [false, 2]]) {
    const run = make(); for (let f = 0; f < 120; f++) run.update(DT, { down });
    assert.equal(run.state.hearts, hearts);
  }
});
test('left and right move Blake across the view, within limits', () => {
  for (const [input, check] of [[{ right: true }, (x) => x === 74], [{ left: true }, (x) => x === 14], [{}, (x) => x > 39 && x < 41]]) {
    const run = T.createRun(course({})); for (let f = 0; f < 240; f++) run.update(DT, input);
    assert.ok(check(Math.round(run.state.x - run.state.cam)), String(run.state.x - run.state.cam));
  }
});
test('snowball catches a rider who lags, not one who keeps pace', () => {
  for (const [input, hit] of [[{ left: true }, true], [{}, false]]) {
    const run = T.createRun(course({ zones: [{ kind: 'chase', x0: 0, x1: 2000 }] }));
    for (let f = 0; f < 180; f++) run.update(DT, input);
    assert.equal(run.state.hearts < 3, hit);
  }
});
test('falling off a rooftop lands on the street below, with no damage', () => {
  const run = T.createRun(course({ plats: [{ x0: -80, x1: 900, y: 116, t: 'snow', solid: true }, { x0: 0, x1: 100, y: 84, t: 'roof' }] }));
  run.state.y = 84; run.state.on = 1;
  for (let f = 0; f < 150; f++) run.update(DT);
  assert.equal(run.state.y, 116); assert.equal(run.state.hearts, 3);
});
test('obstacle hit costs one heart, then short invulnerability', () => {
  const run = T.createRun(course({ haz: [{ kind: 'log', x: 80, y: 116, w: 14, h: 10 }, { kind: 'log', x: 100, y: 116, w: 14, h: 10 }] }));
  ride(run, [], {}, (s) => s.x > 130);
  assert.equal(run.state.hearts, 2); assert.ok(run.state.inv > 0);
});
test('landing on a platform, riding it, and jumping off it', () => {
  const run = T.createRun(course({ plats: [{ x0: 0, x1: 80, y: 116, t: 'snow' }, { x0: 90, x1: 400, y: 104, t: 'box' }] }));
  ride(run, [70], {}, (s) => s.x > 140 && !s.air);
  assert.equal(run.state.y, 104); assert.equal(run.state.on, 1);
  run.jump(); run.update(DT); assert.ok(run.state.air && run.state.y < 104);
});
test('missed gap: lose a heart and respawn at the checkpoint', () => {
  const run = T.createRun(course({ checks: [60], plats: [{ x0: 0, x1: 100, y: 116, t: 'snow' }, { x0: 200, x1: 900, y: 116, t: 'snow', solid: true }] }));
  ride(run, [], {}, (s) => s.falls === 1);
  assert.equal(run.state.hearts, 2); assert.ok(run.state.x >= 60 && run.state.x < 66); assert.equal(run.state.phase, 'play');
  run.jump(); assert.equal(run.state.buffer, 0, 'presses during the respawn pause are ignored');
});
test('moving platforms move and carry Blake', () => {
  for (const axis of [{ ax: 20 }, { ay: 8 }]) {
    const run = T.createRun(course({ plats: [{ x0: 0, x1: 600, y: 110, t: 'lift', period: 2, ...axis }] }));
    const xs = [], ys = [];
    let last = run.state.x, lo = 999, hi = 0;
    for (let f = 0; f < 120; f++) {
      run.update(DT);
      xs.push(run.rect(0).x0); ys.push(run.rect(0).y);
      lo = Math.min(lo, run.state.x - last); hi = Math.max(hi, run.state.x - last); last = run.state.x;
      assert.ok(!run.state.air && Math.abs(run.state.y - run.rect(0).y) < 0.01);
    }
    if (axis.ax) { assert.ok(Math.max(...xs) - Math.min(...xs) > 30); assert.ok(hi - lo > 1); }
    else assert.ok(Math.max(...ys) - Math.min(...ys) > 14);
  }
});
test('crumbling roof holds for the warning time, then collapses', () => {
  const run = T.createRun(course({ plats: [{ x0: 0, x1: 600, y: 100, t: 'roof', crumble: true }] }));
  for (let t = 0; t < 0.7; t += DT) run.update(DT);
  assert.ok(!run.state.air); assert.ok(run.events.includes('crack'));
  for (let t = 0; t < 0.3; t += DT) run.update(DT);
  assert.ok(run.gone(0) && run.state.air);
});
test('powder mound bounces higher than a jump', () => {
  const run = T.createRun(course({ springs: [{ x: 80, y: 116, w: 30, vy: -235 }] }));
  let top = 116;
  for (let f = 0; f < 200; f++) { run.update(DT); top = Math.min(top, run.state.y); }
  assert.ok(116 - top > 45);
});
test('checkpoint-to-loss then retry resets cleanly', () => {
  const run = T.createRun(T.LEVELS[0]);
  ride(run, []); assert.equal(run.state.phase, 'lose');
  run.reset(); assert.deepEqual([run.state.phase, run.state.hearts, run.state.x, run.state.checkpoint], ['play', 3, T.PHYS.start, T.PHYS.start]);
});
test('finale is scripted: no input needed, no damage, then win', () => {
  const run = T.createRun(T.LEVELS[4]);
  ride(run, T.ROUTES[4], {}, (s) => s.phase === 'finale');
  for (let f = 0; f < 400; f++) run.update(DT);
  assert.equal(run.state.phase, 'win'); assert.equal(run.state.hearts, 3);
});
test('result: win only after all five levels, exactly once', () => {
  const got = [];
  const s = T.createSession({ onResult: (r) => got.push(r) });
  assert.equal(s.clearLevel(4, 3), false, 'cannot skip ahead');
  for (let i = 0; i < 4; i++) s.clearLevel(i, 2);
  assert.equal(got.length, 0);
  s.clearLevel(4, 3); s.clearLevel(4, 3); s.quit();
  assert.equal(got.length, 1);
  assert.deepEqual([got[0].status, got[0].success, got[0].levelsCleared, got[0].totalStars], ['win', true, 5, 11]);
});
test('every level asks for ducking, and chairs and tables stay indoors', () => {
  T.LEVELS.forEach((L, i) => {
    assert.ok(L.haz.filter((h) => h.over).length >= 5, `level ${i + 1}`);
    for (const h of L.haz) if (h.kind === 'chair' || h.kind === 'table') assert.ok(L.zones.some((z) => z.kind === 'lodge' && h.x > z.x0 && h.x < z.x1), `level ${i + 1} x=${h.x}`);
  });
});
test('icicle ledges crack and fall', () => {
  const run = T.createRun(course({ plats: [{ x0: -80, x1: 600, y: 100, t: 'ice', crumble: true, time: 1 }] }));
  run.state.y = 100; run.state.on = 0; run.state.air = false;
  for (let f = 0; f < 72; f++) run.update(DT);
  assert.ok(run.gone(0) && run.state.air);
});
test('result: quitting is never success', () => {
  const got = [];
  const s = T.createSession({ onResult: (r) => got.push(r) });
  s.clearLevel(0, 3); s.quit(); s.quit();
  assert.equal(s.clearLevel(1, 3), false);
  assert.equal(got.length, 1); assert.equal(got[0].success, false); assert.equal(got[0].status, 'quit');
});
console.log(`\n${passed} tests passed`);
