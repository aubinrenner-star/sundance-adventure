/* Deterministic level simulation. No DOM, so it runs in the browser and in Node. */
(function (root) {
  'use strict';
  const PHYS = {
    slow: 0.72, fast: 1.3, gravity: 540, jump: -175, double: -160,
    coyote: 0.1, buffer: 0.13, step: 7, invuln: 1.2, respawnHold: 0.6,
    crumble: 0.8, start: 24, killY: 158, finaleTime: 5.2,
    tall: 20, short: 11, camBack: 14, camFront: 74, camStart: 40, ball: 24,
  };

  function createRun(level) {
    const s = {};
    const events = [];
    const emit = (name) => events.push(name);

    function rect(i, at = s.t) {
      const p = level.plats[i];
      let { x0, x1, y } = p;
      if (p.t === 'lift') {
        const born = s.woke[i];
        const phase = born === undefined ? 0 : Math.sin(((at - born) / p.period) * Math.PI * 2);
        if (p.ax) { x0 += phase * p.ax; x1 += phase * p.ax; }
        if (p.ay) y += phase * p.ay;
      }
      return { x0, x1, y };
    }
    const gone = (i) => s.cracked[i] !== undefined && s.t - s.cracked[i] >= (level.plats[i].time || PHYS.crumble);
    function surface(i, x) {
      const p = level.plats[i];
      if (x < p.x0 - 30 || x >= p.x1 + 30) return null;
      const r = rect(i);
      if (x < r.x0 || x >= r.x1 || gone(i)) return null;
      if (p.y1 !== undefined) return r.y + (p.y1 - r.y) * ((x - r.x0) / (r.x1 - r.x0));
      // Arched and zigzag rails are ridden along their own shape.
      const u = (x - r.x0) / (r.x1 - r.x0);
      if (p.arc) return r.y - p.arc * Math.sin(u * Math.PI);
      if (p.zig) return r.y - p.zig * (1 - Math.abs((u * 4) % 2 - 1));
      return r.y;
    }

    // Stand on the surface at x that is closest to the wanted height.
    function place(x, wantY) {
      s.x = x; s.vy = 0; s.on = -1; s.y = wantY;
      let best = Infinity;
      level.plats.forEach((p, i) => {
        const y = surface(i, x);
        if (y !== null && Math.abs(y - wantY) < best) { best = Math.abs(y - wantY); s.on = i; s.y = y; }
      });
      s.air = s.on < 0; s.coyote = 0; s.buffer = 0; s.airJumps = 1; s.duck = false;
      s.speed = level.speed; s.cam = x - PHYS.camStart;
    }

    function reset() {
      Object.assign(s, {
        phase: 'play', t: 0, hearts: 3, inv: 0, hold: 0, hits: 0, falls: 0,
        checkpoint: PHYS.start, checkY: 116, spunAt: -9, woke: {}, cracked: {}, sprung: {}, finale: 0,
      });
      events.length = 0;
      place(PHYS.start, 116);
    }

    function damage(reason) {
      s.hearts -= 1; s.hits += 1; s.inv = PHYS.invuln; emit(reason);
      if (s.hearts <= 0) { s.phase = 'lose'; emit('lose'); }
    }

    function fall() {
      s.falls += 1;
      s.inv = 0;
      damage('fall');
      if (s.phase === 'lose') return;
      s.woke = {}; s.cracked = {}; s.sprung = {};
      place(s.checkpoint, s.checkY);
      s.hold = PHYS.respawnHold;
    }

    function takeoff(vy) {
      s.vy = vy; s.air = true; s.on = -1; s.coyote = 0; s.buffer = 0; s.duck = false;
    }

    // Call once per button press, never per held frame. A second press in the air double jumps.
    function jump() {
      if (s.phase === 'play' && s.hold <= 0) s.buffer = PHYS.buffer;
    }

    function update(dt, input = {}) {
      if (s.phase === 'finale') {
        s.finale += dt;
        if (s.finale >= PHYS.finaleTime) { s.phase = 'win'; emit('win'); }
        return;
      }
      if (s.phase !== 'play') return;
      if (s.hold > 0) { s.hold -= dt; return; }
      s.t += dt;
      s.inv = Math.max(0, s.inv - dt);

      const target = level.speed * (input.right ? PHYS.fast : input.left ? PHYS.slow : 1);
      s.speed += (target - s.speed) * Math.min(1, dt * 8);

      level.plats.forEach((p, i) => {
        if (p.t === 'lift' && s.woke[i] === undefined && s.x > p.x0 - 90) s.woke[i] = s.t;
      });
      let carry = 0;
      if (!s.air && s.on >= 0 && level.plats[s.on].t === 'lift') carry = rect(s.on).x0 - rect(s.on, s.t - dt).x0;

      if (s.buffer > 0) {
        if (!s.air || s.coyote > 0) { takeoff(PHYS.jump); emit('jump'); }
        else if (s.airJumps > 0) { s.airJumps -= 1; s.spunAt = s.t; takeoff(PHYS.double); emit('double'); }
      }
      s.buffer = Math.max(0, s.buffer - dt);

      const prevX = s.x;
      s.x += s.speed * dt + carry;
      // The view keeps Tom's pace; speeding up or slowing down moves Blake across it.
      s.cam = Math.min(s.x - PHYS.camBack, Math.max(s.x - PHYS.camFront, s.cam + level.speed * dt));

      for (let i = 0; i < level.plats.length; i++) {
        const p = level.plats[i];
        if (p.solid && prevX < p.x0 && s.x >= p.x0 && s.y > p.y + PHYS.step) { fall(); return; }
      }

      if (!s.air) {
        const current = level.plats[s.on];
        let next = -1;
        let nextY = Infinity;
        for (let i = 0; i < level.plats.length; i++) {
          const y = surface(i, s.x);
          if (y !== null && Math.abs(y - s.y) <= PHYS.step && y < nextY) { next = i; nextY = y; }
        }
        if (current && current.launch && s.x >= current.x1) {
          takeoff(current.launch); s.airJumps = 1; emit('kick');
        } else if (next >= 0) {
          s.on = next; s.y = nextY;
        } else {
          s.air = true; s.on = -1; s.vy = 0; s.coyote = PHYS.coyote;
        }
      }

      if (s.air) {
        s.coyote = Math.max(0, s.coyote - dt);
        const before = s.y;
        s.y += s.vy * dt + 0.5 * PHYS.gravity * dt * dt;
        s.vy += PHYS.gravity * dt;
        if (s.vy >= 0) {
          let land = -1;
          let landY = Infinity;
          for (let i = 0; i < level.plats.length; i++) {
            const y = surface(i, s.x);
            const slack = level.plats[i].t === 'lift' ? 3 : 1.5;
            if (y !== null && before <= y + slack && s.y >= y && y < landY) { land = i; landY = y; }
          }
          if (land >= 0) {
            s.y = landY; s.vy = 0; s.air = false; s.on = land; s.coyote = 0; s.airJumps = 1; emit('land');
          }
        }
      }
      s.duck = !!input.down && !s.air;

      if (!s.air && level.plats[s.on].crumble && s.cracked[s.on] === undefined) {
        s.cracked[s.on] = s.t; emit('crack');
      }

      level.springs.forEach((b, i) => {
        if (Math.abs(s.x - b.x) < b.w / 2 && s.y >= b.y - 12 && s.y <= b.y + 2 && s.vy >= 0 && !s.sprung[i]) {
          s.sprung[i] = true; takeoff(b.vy); s.airJumps = 1; emit('bounce');
        }
      });

      const height = s.duck ? PHYS.short : PHYS.tall;
      for (const h of level.haz) {
        if (s.inv > 0 || Math.abs(s.x - h.x) >= h.w / 2 + 2) continue;
        // Overhead things fill the band 14 to 70 (duck; no jumping over) above their floor; everything else rises from it.
        const hit = h.over ? s.y - height < h.y - 14 && s.y > h.y - 70 : s.y > h.y - h.h + 3 && s.y - height < h.y;
        if (hit) { damage('hit'); break; }
      }
      const chasing = level.zones.some((z) => z.kind === 'chase' && s.x > z.x0 + 60 && s.x < z.x1);
      if (s.phase === 'play' && chasing && s.inv === 0 && s.x - s.cam < PHYS.ball) damage('snowball');
      if (s.phase !== 'play') return;

      if (s.y > PHYS.killY) { fall(); return; }

      for (const c of level.checks) {
        if (c > s.checkpoint && s.x >= c && !s.air) { s.checkpoint = c; s.checkY = s.y; emit('checkpoint'); }
      }

      if (s.x >= level.end) {
        if (level.finale) { s.phase = 'finale'; emit('finale'); }
        else { s.phase = 'win'; emit('win'); }
      }
    }

    const stars = () => (s.phase !== 'win' ? 0 : s.hits === 0 ? 3 : s.hits === 1 ? 2 : 1);
    const clone = () => {
      const c = createRun(level);
      Object.assign(c.state, s, { woke: { ...s.woke }, cracked: { ...s.cracked }, sprung: { ...s.sprung } });
      return c;
    };

    const api = { level, state: s, events, reset, jump, update, rect, surface, gone, stars, clone };
    reset();
    return api;
  }

  // Held controls a demonstrating rider would use at this spot.
  const pilot = (level, x, input = {}) =>
    Object.assign({ down: level.haz.some((h) => h.over && x > h.x - 24 && x < h.x + h.w / 2 + 6) }, input);

  // Replays a list of press positions. Used for Tom's demonstration line and by the tests.
  function replay(level, jumps, input = {}, stop = () => false) {
    const run = createRun(level);
    const path = [];
    let j = 0;
    for (let f = 0; f < 20000 && run.state.phase === 'play' && !stop(run.state); f++) {
      if (run.state.hold <= 0 && j < jumps.length && run.state.x >= jumps[j] - 0.001) { run.jump(); j++; }
      run.update(1 / 60, pilot(level, run.state.x, input));
      path.push([run.state.x, run.state.y]);
    }
    return { run, path };
  }

  /* Finds a damage-free route by depth-first search over "press now or wait".
     Run at build time and by the tests; the game itself only replays the result. */
  function solve(level, input = {}, limit = 1500000, margin = 0) {
    const DT = 1 / 60;
    const lv = margin ? { ...level, haz: level.haz.map((h) => ({ ...h, w: h.w + margin })) } : level;
    const seen = new Set();
    const stack = [{ run: createRun(lv), jumps: null }];
    let nodes = 0;
    let far = 0;
    const list = (node) => { const out = []; for (; node; node = node.prev) out.push(node.x); return out.reverse(); };
    while (stack.length && nodes < limit) {
      let { run, jumps } = stack.pop();
      for (let f = 0; ; f++) {
        const s = run.state;
        if (s.phase === 'win' || s.phase === 'finale') return { jumps: list(jumps), far: s.x };
        if (s.hits > 0 || ++nodes > limit) break;
        far = Math.max(far, s.x);
        const canPress = s.buffer <= 0 && (!s.air || (s.airJumps > 0 && s.coyote <= 0 && f % 3 === 0));
        const inp = pilot(lv, s.x, input);
        if (canPress) {
          const key = `${Math.round(s.x * 2)},${s.on},${Math.round(s.y / 3)},${Math.round(s.vy / 30)},${s.airJumps},${Math.round(s.t * 8)}`;
          if (seen.has(key)) break;
          seen.add(key);
          const alt = run.clone();
          alt.jump();
          alt.update(DT, inp);
          stack.push({ run: alt, jumps: { x: s.x, prev: jumps } });
        }
        run.update(DT, inp);
      }
    }
    solve.far = far;
    return null;
  }

  root.TGF = root.TGF || {};
  Object.assign(root.TGF, { PHYS, createRun, pilot, replay, solve });
  if (typeof module !== 'undefined') module.exports = root.TGF;
})(typeof window !== 'undefined' ? window : globalThis);
