/* 160x144 pixel drawing. Reads the simulation, never changes it. */
(function (root) {
  'use strict';
  const T = root.TGF;
  const W = 160, H = 144, TOM = 108, G = T.G;
  const THEMES = {
    forest: { sky: '#dbe8ec', far: '#b4cdd0', hill: '#cddfe2', pit: '#3f7896' },
    town: { sky: '#e6e6ee', far: '#bdc3d6', hill: '#d3d9e6', pit: '#35445c' },
    park: { sky: '#cfe8f5', far: '#a7cbe0', hill: '#d2e6ef', pit: '#365f7d' },
    night: { sky: '#141c38', far: '#222d52', hill: '#35466e', pit: '#0b1022' },
    dusk: { sky: '#d9cbe0', far: '#a99bc0', hill: '#c9c0d8', pit: '#2e3457' },
  };

  function tomLine(L) {
    const N = Math.ceil(L.end + 400), STEP = 2;
    const top = [];
    for (let x = 0; x <= N; x += STEP) {
      let y = null;
      for (const p of L.plats) {
        if (x < p.x0 || x >= p.x1) continue;
        const u = (x - p.x0) / (p.x1 - p.x0);
        let v = p.y1 !== undefined ? p.y + (p.y1 - p.y) * u : p.y;
        if (p.arc) v -= p.arc * Math.sin(u * Math.PI);
        if (p.zig) v -= p.zig * (1 - Math.abs((u * 4) % 2 - 1));
        if (y === null || v < y) y = v;
      }
      top.push(y);
    }
    const line = top.map((y) => (y === null ? G : y));
    const hops = [];
    const at = (x) => Math.max(0, Math.min(line.length - 1, Math.round(x / STEP)));
    const hop = (x0, x1, height) => hops.push({ a: at(x0), b: at(x1), height });
    // Gaps (including short drops between rooftops).
    for (let i = 1; i < top.length; i++) {
      const before = top[i - 1];
      if (before === null) continue;
      const low = (v) => v === null || v > before + 20;
      if (!low(top[i])) continue;
      let j = i;
      while (j < top.length && low(top[j])) j++;
      if (j < top.length && (j - i) * STEP <= 110) { hop((i - 1) * STEP - 4, j * STEP + 4, 18); i = j; }
    }
    // Walls and higher platforms.
    for (let i = 1; i < top.length; i++) {
      if (top[i] !== null && top[i - 1] !== null && top[i - 1] - top[i] > 7) hop(i * STEP - 22, i * STEP + 6, 12);
    }
    for (const h of L.haz) if (!h.over) hop(h.x - h.w / 2 - 14, h.x + h.w / 2 + 14, h.h + 7);
    const out = line.slice();
    for (const { a, b, height } of hops) {
      for (let i = a; i <= b; i++) {
        const u = (i - a) / (b - a || 1);
        const y = line[a] + (line[b] - line[a]) * u - height * 4 * u * (1 - u);
        out[i] = Math.min(out[i], y);
      }
    }
    return { y: (x) => out[at(x)], ducking: (x) => L.haz.some((h) => h.over && Math.abs(h.x - x) < 24) };
  }
  const mod = (n, m) => ((n % m) + m) % m;

  // Render the whole native frame at an exact integral scale into the display
  // backing store, then centre it. A fractional phone viewport simply leaves
  // a small border. Controls/UI remain in their existing layout.
  function presentNativeFrame(source, canvas, g) {
    const w = source.width, h = source.height;
    const scale = Math.max(1, Math.floor(Math.min(canvas.width / w, canvas.height / h)));
    const x = Math.floor((canvas.width - w * scale) / 2), y = Math.floor((canvas.height - h * scale) / 2);
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#263744'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(source, x, y, w * scale, h * scale);
    return {scale, x, y};
  }

  function createRenderer(g, A) {
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const img = (a, x, y, w, h) => {
      if (a && a.complete && a.naturalWidth) g.drawImage(a, Math.round(x), Math.round(y), w || a.naturalWidth, h || a.naturalHeight);
    };
    const text = (t, x, y, c = '#f7f0dc', align = 'left') => {
      g.font = '16px MonogramExtended, monospace'; g.textAlign = align; g.fillStyle = c; g.fillText(t, Math.round(x), Math.round(y));
    };
    function slice(a, x, y, w, h, cap = 7) {
      if (!a || !a.complete || !a.naturalWidth) return;
      const sw = a.naturalWidth, sh = a.naturalHeight;
      x = Math.round(x); y = Math.round(y); w = Math.round(w);
      g.drawImage(a, 0, 0, cap, sh, x, y, cap, h);
      g.drawImage(a, cap, 0, sw - cap * 2, sh, x + cap, y, w - cap * 2, h);
      g.drawImage(a, sw - cap, 0, cap, sh, x + w - cap, y, cap, h);
    }

    function house(x, base, n) {
      const wall = ['#8a6a55', '#7d5560', '#5f7480'][mod(n, 3)];
      R(wall, x, base - 26, 34, 28);
      for (let j = 0; j < 9; j++) R('#f7fbfa', x - 4 + j * 2.4, base - 27 - j * 1.6, 42 - j * 4.8, 2);
      R('#f6ce72', x + 5, base - 19, 7, 7); R('#f6ce72', x + 22, base - 19, 7, 7); R('#4a3830', x + 14, base - 11, 7, 13);
    }

    // Far mountains, then a snow hill that everything in the background stands on.
    function background(L, cam, t) {
      const c = THEMES[L.theme];
      R(c.sky, 0, 0, W, H);
      const night = L.theme === 'night';
      if (night) {
        for (let k = 0; k < 40; k++) R(k % 7 ? '#8f9cc4' : '#fff6cf', mod(k * 47 - cam * 0.05, W), 16 + (k * 29) % 70, 1, 1);
        for (let j = -7; j <= 7; j++) { const w = Math.sqrt(49 - j * j); R('#f4efd0', 128 - w, 34 + j, w * 2, 1); }
      }
      for (let i = Math.floor(cam * 0.2 / 44) - 1, n = i + 7; i < n; i++) {
        const x = i * 44 - cam * 0.2, top = 40 + mod(i * 17, 23);
        for (let j = 0; j < 13; j++) R(c.far, x + 22 - j * 3, top + j * 5, 4 + j * 6, 5);
      }
      R(c.hill, 0, 100, W, 44); R(night ? '#6a7ca8' : '#f4f8f8', 0, 100, W, 2);
      const names = ['pine-tall', 'pine-medium', 'pine-small'];
      const off = cam * 0.5;
      for (let i = Math.floor(off / 41) - 1, n = i + 7; i < n; i++) {
        const x = i * 41 - off;
        if (L.theme === 'town' && mod(i, 2)) { g.globalAlpha = 0.8; house(x, 104, (i - 1) / 2); g.globalAlpha = 1; continue; }
        const a = A[names[mod(i, 3)]];
        if (!a.naturalWidth) continue;
        g.globalAlpha = night ? 0.35 : 0.75; img(a, x, 106 - a.naturalHeight); g.globalAlpha = 1;
        R(night ? '#6a7ca8' : '#f4f8f8', x + 3, 104, a.naturalWidth - 6, 3);
      }
      if (night) {
        for (let i = Math.floor(cam * 0.7 / 90) - 1, n = i + 4; i < n; i++) {
          const x = i * 90 - cam * 0.7;
          g.globalAlpha = 0.13;
          for (let j = 0; j < 14; j++) R('#ffe9a0', x - j * 1.6, 46 + j * 4.5, 4 + j * 3.2, 5);
          g.globalAlpha = 1;
          R('#0d1226', x + 1, 42, 2, 64); R('#0d1226', x - 3, 40, 10, 4); R('#fff3b0', x - 2, 43, 8, 3);
        }
      }
      if (L.theme === 'park' || L.theme === 'dusk') {
        R('#54697a', 0, 26, W, 1);
        for (let i = Math.floor(cam * 0.5 / 120) - 1, n = i + 4; i < n; i++) {
          const x = i * 120 - cam * 0.5;
          // Tower: crossarm on top, long shaft, yellow padding down on the snow.
          if (A.pole.naturalWidth) {
            g.drawImage(A.pole, 0, 0, 28, 24, Math.round(x), 20, 28, 24);
            g.drawImage(A.pole, 0, 24, 28, 3, Math.round(x), 44, 28, 42);
            g.drawImage(A.pole, 0, 27, 28, 21, Math.round(x), 86, 28, 21);
          }
        }
      }
    }

    function lodge(z, cam, theme) {
      const x = z.x0 - cam, w = z.x1 - z.x0;
      if (x > W || x + w < 0) return;
      R('#6b4a3a', x, 30, w, 86);
      for (let y = 38; y < 114; y += 9) R('#5a3d30', x, y, w, 1);
      for (let q = 26; q < w - 20; q += 62) {
        if (mod(q, 186) === 88) { R('#66483a', x + q, 76, 26, 40); R('#523a30', x + q + 5, 94, 16, 22); R('#8c5a3c', x + q + 8, 104, 10, 12); }
        else { R('#55392d', x + q, 58, 22, 24); R('#8d8f98', x + q + 2, 60, 18, 20); R('#55392d', x + q + 10, 58, 2, 24); R('#55392d', x + q, 69, 22, 2); }
      }
      R('#3f2b23', x - 6, 26, w + 12, 8); R('#f7fbfa', x - 8, 21, w + 16, 5);
      R('#233749', x + 6, 38, 48, 14); text(theme === 'town' ? 'COFFEE' : 'LODGE', x + 30, 49, '#ffe6a8', 'center');
    }
    // Door posts drawn over the riders, so they visibly go in and come out.
    function doors(z, cam) {
      for (const x of [z.x0 - cam, z.x1 - cam]) {
        if (x < -8 || x > W) continue;
        R('#3f2b23', x - 3, 30, 6, 86); R('#d9a862', x - 1, 60, 2, 56);
      }
    }
    function tunnel(z, cam) {
      const x = z.x0 - cam, w = z.x1 - z.x0;
      if (x > W + 20 || x + w < -20) return;
      R('#24383f', x, 62, w, 54);
      for (let q = 6; q < w - 10; q += 17) img(A['pine-medium'], x + q - 6, 36);
      R('#f4f8f8', x, 64, w, 4);
      for (let q = 4; q < w; q += 9) R('#f4f8f8', x + q, 68, 3, 3 + mod(q, 7));
      for (const e of [x, x + w - 12]) img(A['pine-tall'], e - 12, 76);
    }

    function platform(run, i, cam) {
      const p = run.level.plats[i];
      const s = run.state;
      const cracked = s.cracked[i];
      if (p.x1 - cam < -60 || p.x0 - cam > W + 60) return;
      if (run.gone(i)) {
        // The roof breaks into pieces and drops out of sight.
        const q = s.t - cracked - (p.time || T.PHYS.crumble);
        if (q < 0.9) for (let k = 0; k * 14 < p.x1 - p.x0; k++) {
          const x = p.x0 - cam + k * 14 + (k % 2 ? 1 : -1) * q * 14, y = p.y + 260 * q * q + (k % 3) * q * 30;
          if (p.t === 'ice') { R('#4f7f9c', x, y, 12, 8); R('#aee3ee', x, y, 12, 4); R('#aee3ee', x + 4, y + 8, 3, 6); } else { R(k % 2 ? '#765640' : '#9a5a48', x, y + 3, 12, 8); R('#fcfdf9', x, y, 12, 4); }
        }
        return;
      }
      const r = run.rect(i);
      let x = r.x0 - cam;
      const y = r.y;
      const w = r.x1 - r.x0;
      if (p.t === 'snow') {
        R('#bfd7dd', x, y, w, H - y); R('#fcfdf9', x, y, w, 4); R('#6f93a9', x, y + 4, 1, H - y); R('#6f93a9', x + w - 1, y + 4, 1, H - y);
        for (let k = 6; k < w - 3; k += 13) if (x + k > -3 && x + k < W) R('#e3efef', x + k, y + 8 + (k % 7), 3, 1);
      } else if (p.t === 'ramp' || p.t === 'kicker') {
        for (let k = 0; k < w; k++) {
          const top = y + (p.y1 - y) * (k / w);
          R(p.t === 'kicker' ? '#7a9ca8' : '#bfd7dd', x + k, top, 1, H - top);
          R('#fcfdf9', x + k, top, 1, 3);
        }
        if (p.t === 'kicker') { R('#36505c', x + w - 2, p.y1, 2, 16); R('#e2a84a', x + w - 6, p.y1 + 4, 3, 4); }
      } else if (p.t === 'roof') {
        const since = cracked === undefined ? 0 : s.t - cracked;
        const tomPassed = p.crumble && s.cam + TOM > r.x1;
        if (cracked !== undefined || tomPassed) x += Math.sin(s.t * 55) > 0 ? 1 + since * 2 : -since * 2;
        if (run.level.theme === 'town' && !p.crumble) {
          // Whole houses: a wall with windows and a passage through to the street.
          R(i % 2 ? '#a58c80' : '#8f97ac', x + 4, y + 10, w - 8, 106 - y);
          for (let q = 12; q < w - 16; q += 26) { R('#4d5a70', x + q, y + 14, 9, 9); R('#ffe09a', x + q + 1, y + 15, 7, 7); }
          R('#5b4a4a', x + w / 2 - 8, 94, 16, 22);
        }
        R('#36505c', x + 5, y + 8, 3, 116 - y - 8); R('#36505c', x + w - 8, y + 8, 3, 116 - y - 8);
        R(p.crumble ? '#8a4a3c' : '#765640', x, y + 3, w, 9); R('#fcfdf9', x, y, w, 4);
        for (let q = 4; q < w - 3; q += 11) R('#fcfdf9', x + q, y + 4, 3, 2);
        for (let q = 9; q < w - 6; q += 18) R('#f6ce72', x + q, y + 7, 5, 4);
        if (p.crumble) {
          for (let q = 7; q < w - 4; q += 13) { R('#1b1b22', x + q, y, 1, 4); R('#1b1b22', x + q + 1, y + 4, 1, 4); R('#1b1b22', x + q, y + 8, 1, 4); }
          if (tomPassed || cracked !== undefined) text('CRACK!', x + w / 2, y - 30, '#9b2f3f', 'center');
        }
      } else if (p.t === 'log') {
        R('#3f7896', x - 30, 124, w + 60, 20);
        for (let q = -26; q < w + 26; q += 17) R('#9fd0dd', x + q + Math.sin(s.t * 4 + q) * 3, 128 + mod(q, 9), 7, 1);
        R('#4a2f22', x, y, w, 12); R('#8a5a3a', x + 1, y + 1, w - 2, 9); R('#f4f8f8', x + 2, y, w - 4, 2);
        for (let q = 12; q < w - 6; q += 19) R('#4a2f22', x + q - mod(cam, 3), y + 5, 8, 1);
        R('#d8a86e', x + w - 5, y + 2, 4, 8);
      } else if (p.t === 'ice') {
        if (cracked !== undefined) x += Math.sin(s.t * 55) > 0 ? 1 : -1;
        R('#4f7f9c', x, y, w, 9); R('#aee3ee', x, y, w, 4); R('#f4ffff', x + 3, y + 1, w / 3, 1);
        for (let q = 6; q < w - 4; q += 12) { R('#aee3ee', x + q, y + 9, 3, 4); R('#aee3ee', x + q + 1, y + 13, 1, 3); }
        if (cracked !== undefined) for (let q = 9; q < w - 4; q += 14) { R('#1b3550', x + q, y, 1, 4); R('#1b3550', x + q + 1, y + 4, 1, 5); }
      } else if (p.t === 'box') {
        R('#36505c', x + 6, y + 9, 4, H - y); R('#36505c', x + w - 10, y + 9, 4, H - y);
        slice(A[y < 102 ? 'raised' : 'box'], x, y - 1, w, 11);
      } else if (p.t === 'rail') {
        for (let q = 7; q < w - 4; q += 24) R('#36505c', x + q, y + 3, 3, H - y);
        slice(A.rail, x, y - 3, w, 10);
      } else if (p.t === 'arch' || p.t === 'zigzag') {
        const shape = (u) => (p.arc ? y - p.arc * Math.sin(u * Math.PI) : y - p.zig * (1 - Math.abs((u * 4) % 2 - 1)));
        for (let q = 4; q < w; q += 22) R('#36505c', x + q, shape(q / w) + 3, 3, H);
        for (let k = 0; k < w; k++) {
          const v = Math.round(shape(k / w));
          R('#5d2430', x + k, v - 1, 1, 6); R('#b9493f', x + k, v, 1, 3); R('#e8876a', x + k, v, 1, 1);
        }
      } else if (p.t === 'lift') {
        // Chairs hang from the overhead cable by a grip and two arms.
        R('#54697a', 0, 26, W, 2);
        const m = x + w / 2;
        R('#233749', m - 3, 24, 7, 5); R('#233749', m, 28, 2, y - 50);
        for (let k = 0; k <= 22; k++) { R('#233749', m - (w / 2 - 4) * k / 22, y - 22 + k, 1, 1); R('#233749', m + (w / 2 - 4) * k / 22, y - 22 + k, 1, 1); }
        R('#233749', x, y, w, 7); R('#e2a84a', x + 1, y, w - 2, 3);
        for (let q = 4; q < w - 3; q += 8) R('#f2e9cf', x + q, y + 4, 3, 2);
      }
    }

    // The orange warning is a lesson for the first half of level one only.
    let warn = false;
    const edge = () => (warn ? '#ff5a1f' : '#2b2b36');
    const tints = new Map();
    // A one pixel orange outline means "this hurts". Scenery never gets one.
    function outlined(a, x, y) {
      if (!a || !a.complete || !a.naturalWidth) return;
      if (!warn) { g.drawImage(a, Math.round(x), Math.round(y)); return; }
      let t = tints.get(a);
      if (!t) {
        t = document.createElement('canvas'); t.width = a.naturalWidth; t.height = a.naturalHeight;
        const c = t.getContext('2d'); c.drawImage(a, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = edge(); c.fillRect(0, 0, t.width, t.height);
        tints.set(a, t);
      }
      x = Math.round(x); y = Math.round(y);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(t, x + dx, y + dy);
      g.drawImage(a, x, y);
    }
    const box = (x, y, w, h, fill) => { R(edge(), x - 1, y - 1, w + 2, h + 2); R(fill, x, y, w, h); };

    function obstacle(h, cam) {
      const x = h.x - cam, y = h.y;
      if (x < -30 || x > W + 30) return;
      if (h.over) {
        // Hangs from the top of the screen: there is no going over, only under.
        const rope = h.kind === 'branch' ? '#5a4030' : '#2a1c16';
        R(rope, x - 9, 15, 2, y - 43); R(rope, x + 7, 15, 2, y - 43);
        if (h.kind === 'sign') { box(x - 13, y - 30, 26, 13, '#f2e9cf'); img(A.banner, x - 12, y - 30, 24, 13); }
        else if (h.kind === 'branch') { box(x - 12, y - 28, 24, 10, '#365d57'); R('#f4faf8', x - 12, y - 28, 24, 3); img(A.branch, x - 15, y - 29, 30, 12); }
        else box(x - 12, y - 29, 24, 13, '#a9744b');
        for (let k = 0; k < 24; k += 4) R(k % 8 ? '#1f1f24' : '#ffd23f', x - 12 + k, y - 18, 4, 4);
        const bob = Math.floor(x / 6) % 2;
        for (let j = 0; j < 4; j++) R(warn ? edge() : '#ffd23f', x - 4 + j, y - 11 + j + bob, 9 - j * 2, 1);
      } else if (h.kind === 'yurt') {
        for (let j = 0; j < 8; j++) R(edge(), x - 18 + j * 2.2, y - 24 - j * 1.6, 36 - j * 4.4, 3);
        box(x - 15, y - 21, 30, 21, '#e9dcc0');
        for (let j = 0; j < 8; j++) { R('#3b4a55', x - 17 + j * 2.2, y - 23 - j * 1.6, 34 - j * 4.4, 2); R('#f7fbfa', x - 16 + j * 2.2, y - 23 - j * 1.6, 32 - j * 4.4, 1); }
        for (let k = -13; k < 14; k += 6) R('#b99f76', x + k, y - 20, 1, 9);
        R('#7a4b3a', x - 4, y - 13, 8, 13); R('#f6ce72', x + 1, y - 7, 2, 2);
      } else if (h.kind === 'chair') {
        box(x - 6, y - 14, 4, 14, '#c98b55'); box(x - 3, y - 8, 9, 3, '#c98b55'); box(x + 3, y - 5, 2, 5, '#c98b55');
      } else if (h.kind === 'table') {
        box(x - 1, y - 9, 3, 9, '#c98b55'); box(x - 10, y - 12, 20, 3, '#e0a86c'); R('#f4f8f8', x - 6, y - 17, 4, 4);
      } else if (h.kind === 'skier') {
        // Thin skis and poles smear under an outline, so the warning sits on the snow instead.
        if (warn) R(edge(), x - 11, y + 1, 22, 2); img(A.skier, x - 14, y - 30);
      } else {
        const a = A[h.kind];
        if (a && a.naturalWidth) outlined(a, x - a.naturalWidth / 2, y - a.naturalHeight + 1);
      }
    }

    function snowball(s, ground) {
      const x = Math.max(-4, 8 + Math.sin(s.t * 7) * 2), y = ground - 17;
      for (let j = -17; j <= 17; j++) { const w = Math.sqrt(289 - j * j); R('#5f7f96', x - w - 1, y + j, w * 2 + 2, 1); R('#f4faf8', x - w, y + j, w * 2, 1); }
      for (let k = 0; k < 5; k++) { const a = s.t * 9 + k * 1.26; R('#bfd7dd', x + Math.cos(a) * 10, y + Math.sin(a) * 10, 4, 3); }
    }

    // Ducking keeps the head and board pixels and drops the middle rows.
    function crouch(a, x, y) {
      const w = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
      if (!w) return;
      g.drawImage(a, 0, 0, w, 12, Math.round(x - w / 2), Math.round(y - 15), w, 12);
      g.drawImage(a, 0, h - 5, w, 5, Math.round(x - w / 2), Math.round(y - 4), w, 5);
    }
    function riderTom(x, y, low) {
      R('#20313b', x - 10, y - 2, 20, 3); R('#c4a977', x - 9, y - 2, 18, 1);
      if (low) crouch(A.tom, x, y - 1); else img(A.tom, x - 8, y - 28);
    }
    const rider = () => api.rider || A.blake;
    function riderBlake(x, y) {
      const a = rider(), w = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
      if (w) g.drawImage(a, Math.round(x - w / 2), Math.round(y - h + 1));
    }
    function blake(s, cam) {
      const x = Math.round(s.x - cam), y = Math.round(s.y);
      if (s.inv > 0 && Math.floor(s.t * 14) % 2) return;
      const spin = s.t - s.spunAt;
      if (s.air && spin < 0.36) {
        const a = rider(), w = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
        g.save(); g.translate(x, y - Math.round(h / 2)); g.rotate((Math.floor(spin / 0.09) % 4) * Math.PI / 2); g.drawImage(a, -Math.round(w / 2), -Math.round(h / 2)); g.restore();
      } else if (s.duck) crouch(rider(), x, y);
      else riderBlake(x, y);
    }

    function finale(run, cam) {
      const s = run.state, k = s.finale;
      const L = run.level, start = L.end - cam;
      const land = 106;
      // Tom waits at the bottom. Blake launches, lands perfectly, then the bindings give up.
      riderTom(132, T.G);
      if (k < 2.2) {
        const q = k / 2.2, x = start + (land - start) * q, y = T.G - 4 * 78 * q * (1 - q);
        g.save(); g.translate(Math.round(x), Math.round(y - 13)); g.rotate(Math.floor(q * 8) * Math.PI / 4 * (q < 0.96 ? 1 : 0)); g.drawImage(rider(), -11, -13); g.restore();
        R('#fffdf1', 50, 24, 60, 13); text(q < 0.5 ? 'NO WAY.' : 'WAY.', 80, 34, '#233749', 'center');
      } else if (k < 3) {
        riderBlake(land, T.G); R('#fffdf1', 50, 30, 60, 13); text('STUCK IT!', 80, 40, '#233749', 'center');
      } else if (!api.k2BreakEligible) {
        riderBlake(land, T.G); R('#fffdf1', 40, 30, 80, 13); text('NICE RUN!', 80, 40, '#233749', 'center');
      } else {
        const q = Math.min(1, (k - 3) / 1.3);
        // Blake, now boardless (sprite cropped above the board), and the K2 deck skating off.
        { const a = rider(), w = a.naturalWidth || a.width; g.drawImage(a, 0, 0, w, 23, Math.round(land - w / 2), T.G - 22 + (q > 0.5 ? 1 : 0), w, 23); }
        img(A.board, land - 8 - q * 70, T.G - 12 - Math.sin(q * Math.PI) * 30);
        if (k < 4.1) for (const [dx, dy] of [[-16, -12], [14, -14], [-12, 0], [16, -2]]) R('#f6ce72', land + dx * (1 + q), T.G - 8 + dy, 3, 3);
        R('#fffdf1', 24, 24, 112, 29);
        text('SNAP!', 80, 34, '#9b2f3f', 'center');
        text('K2 BINDINGS: GONE', 80, 48, '#233749', 'center');
      }
    }

    const lines = new Map();
    function draw(run, levelNo, lineText) {
      const L = run.level, s = run.state;
      g.imageSmoothingEnabled = false; g.textBaseline = 'alphabetic';
      const cam = s.cam;
      warn = levelNo === 1 && s.x < L.end / 2;
      if (!lines.has(L)) lines.set(L, tomLine(L));
      background(L, cam, s.t);
      R(THEMES[L.theme].pit, 0, 122, W, 22);
      for (const z of L.zones) if (z.kind === 'lodge') lodge(z, cam, L.theme);
      for (const z of L.zones) if (z.kind === 'tunnel') tunnel(z, cam);
      L.plats.forEach((_, i) => platform(run, i, cam));
      for (const c of L.checks) {
        const x = c - cam;
        if (x < -10 || x > W) continue;
        const i = L.plats.findIndex((_, k) => run.surface(k, c) !== null);
        const y = i < 0 ? T.G : run.surface(i, c);
        R('#315660', x, y - 17, 1, 17); R(s.checkpoint >= c ? '#4d9e72' : '#b86e4d', x + 1, y - 17, 8, 5);
      }
      for (const h of L.haz) obstacle(h, cam);
      for (const b of L.springs) img(A.drift, b.x - cam - 15, b.y - 14);
      if (!L.finale) { const fx = L.end - cam; R('#315660', fx, 68, 2, 48); R('#ebc378', fx + 2, 68, 14, 9); R('#233749', fx + 2, 68, 7, 4); R('#233749', fx + 9, 73, 7, 4); }

      if (s.phase === 'finale' || (L.finale && s.phase === 'win')) finale(run, cam);
      else {
        const tx = cam + TOM, tom = lines.get(L);
        let ty = tom.y(tx);
        L.plats.forEach((p, i) => {
          if (p.t === 'lift') { const r = run.rect(i); if (tx >= r.x0 && tx < r.x1 && Math.abs(ty - r.y) < 14) ty = r.y; }
        });
        const inside = L.zones.find((z) => z.kind === 'tunnel' && tx > z.x0 && tx < z.x1);
        if (!inside && ty < H) riderTom(TOM, ty, tom.ducking(tx));
        blake(s, cam);
        if (L.zones.some((z) => z.kind === 'chase' && s.x > z.x0 && s.x < z.x1)) {
          snowball(s, T.G);
          if (s.x - L.zones.find((z) => z.kind === 'chase').x0 < 130) text('RUN! HOLD ▶', 80, 48, '#9b2f3f', 'center');
        }
        for (const z of L.zones) {
          if (z.kind === 'lodge') doors(z, cam);
        }
        // First-time reminders, level one only.
        if (levelNo === 1) {
          const branch = L.haz.find((h) => h.over), gap = 520;
          if (branch.x - cam > 0 && branch.x - cam < W + 30) text('DUCK: HOLD ▼', branch.x - cam, 58, '#9b2f3f', 'center');
          if (gap - cam > 0 && gap - cam < W + 30) text('A, A = DOUBLE', gap - cam, 46, '#233749', 'center');
        }
      }

      R('#263744', 0, 0, W, 13);
      text('LEVEL ' + levelNo, 3, 10);
      for (let i = 0; i < 3; i++) text('♥', 133 + i * 9, 10, i < s.hearts ? '#ff8590' : '#5f7780');
      R('#a4bac3', 0, 13, W, 2);
      R('#edbe70', 0, 13, W * Math.max(0, Math.min(1, (s.x - T.PHYS.start) / (L.end - T.PHYS.start))), 2);
      if (lineText) {
        R('#fffdf1', 3, 17, W - 6, 13); text(lineText, W / 2, 26, '#233749', 'center');
      }
    }
    // A little level-one cutscene, drawn in the same native pixel renderer.
    // Both decks use the exact same artwork: that is the joke.
    function drawBoardSwap(L, mode, time) {
      g.imageSmoothingEnabled = false; g.textBaseline = 'alphabetic';
      background(L, 0, 0);
      R('#f7fbfa', 0, 77, W, 4); R('#bfd7dd', 0, 81, W, H - 81);
      for (let x = 0; x < W; x += 17) R('#e7f1f1', x, 85 + mod(x, 7), 6, 1);
      const ease = n => Math.max(0, Math.min(1, n));
      const board = (x, y) => img(A.board, x - 11, y - 6);
      // The same actual approved Tom-standing and Blake PNGs from the
      // accepted proof, plus their separately assembled pixel poses.
      // Each sprite is drawn at its own native dimensions (no rotation,
      // fractional downsampling, or redraw of the recognizable faces).
      const body = (who, x, y, pose) => {
        const a = A['swap-' + who + '-' + pose];
        if (!a?.complete || !a.naturalWidth) return;
        const dx = pose === 'reach' ? (who === 'blake' ? 6 : -6) : 0;
        img(a, x + dx - a.naturalWidth / 2, y - a.naturalHeight);
      };
      if (mode === 'swap-boards') {
        const stand = ease(time / 0.25), pass = ease((time - 0.25) / 1.05);
        const arc = Math.sin(pass * Math.PI);
        const pose = stand < .36 ? 'sit' : stand < 1 ? 'stumble' : pass > 0 && pass < 1 ? 'reach' : 'stand';
        body('blake', 44, 76 + (1 - stand) * 5, pose);
        body('tom', 116, 76 + (1 - stand) * 5, pose);
        // Two matching decks pass along the same previously approved arcs.
        board(33 + 83 * pass, 77 - 24 * arc);
        board(127 - 83 * pass, 77 + 16 * arc);
        if (pass === 1) {
          R('#fffdf1', 43, 22, 74, 13);
          text('SWAPPED!', 80, 32, '#233749', 'center');
        }
      } else {
        const p = mode === 'swap-dialog' ? 1 : ease((time - .14) / .52);
        const travel = mode === 'swap-dialog' ? 1 : ease(time / .35);
        const x1 = 32 + 12 * travel, x2 = 100 + 16 * travel;
        const pose = p < .12 ? 'stand' : p < .60 ? 'stumble' : 'sit';
        body('blake', x1, 76 + p * 5, pose);
        body('tom', x2, 76 + p * 5, pose);
        board(x1 - 11 * p, 77 - 7 * Math.sin(p * Math.PI));
        board(x2 + 11 * p, 77 - 9 * Math.sin(p * Math.PI));
        if (p > .12 && p < 1) {
          for (let k = 0; k < 9; k++) {
            const dx = (k - 4) * p * 5, y = 75 - 4 * (k % 3) - 15 * Math.sin(p * Math.PI);
            for (const x of [x1, x2]) R('#fffdf1', x + dx, y, 3, 3);
          }
          R('#fffdf1', 52, 23, 56, 13); text('OOF!', 80, 33, '#9b2f3f', 'center');
        }
      }
      R('#263744', 0, 0, W, 13); text('LEVEL 1', 3, 10);
      for (let j = 0; j < 3; j++) text('♥', 133 + j * 9, 10, '#ff8590');
    }
    const api = { draw, drawBoardSwap, rider: null, k2BreakEligible: true };
    return api;
  }
  T.createRenderer = createRenderer;
  T.presentNativeFrame = presentNativeFrame;
  T.tomLine = tomLine;
})(window);
