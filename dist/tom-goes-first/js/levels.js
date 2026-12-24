/* Tom Goes First: handcrafted courses, built left to right. Units are viewport pixels; y grows downward. */
(function (root) {
  'use strict';
  const G = 116;
  const SIZE = {
    log: [14, 10], stump: [13, 12], rock: [13, 11], fence: [12, 13], skier: [14, 22], deer: [17, 18], turkey: [14, 13],
    chair: [11, 12], table: [18, 11], yurt: [24, 34], branch: [16, 0], beam: [16, 0], sign: [16, 0],
  };

  function build(meta, script) {
    const L = Object.assign({ plats: [], haz: [], springs: [], checks: [], zones: [] }, meta);
    let x = 0;
    let ground = null;
    const add = (p) => { L.plats.push(p); return p; };
    const b = {
      // Flat snow. Consecutive runs merge into one platform.
      run(n) {
        if (ground && ground.x1 === x) ground.x1 += n;
        else ground = add({ x0: x, x1: x + n, y: G, t: 'snow', solid: true });
        x += n; return b;
      },
      h(kind, dx = 0, y = G) { L.haz.push({ kind, x: x + dx, y, w: SIZE[kind][0], h: SIZE[kind][1], over: kind === 'branch' || kind === 'beam' || kind === 'sign' }); return b; },
      gap(n) { x += n; return b; },
      // Raised bank with a wall face: needs a jump (or two).
      cliff(height, n) { add({ x0: x, x1: x + n, y: G - height, t: 'snow', solid: true }); x += n; return b; },
      plat(n, y, t, extra) { add(Object.assign({ x0: x, x1: x + n, y, t }, extra)); x += n; return b; },
      // A platform above the current position that leaves the route underneath in place.
      over(dx, n, y, t, extra) { add(Object.assign({ x0: x + dx, x1: x + dx + n, y, t }, extra)); return b; },
      ramp(n, y0, y1) { add({ x0: x, x1: x + n, y: y0, y1, t: 'ramp' }); x += n; return b; },
      kicker(launch = -165) { add({ x0: x, x1: x + 22, y: G, y1: G - 11, t: 'kicker', launch }); x += 22; return b; },
      spring(dx = 0) { L.springs.push({ x: x + dx, y: G, w: 28, vy: -235 }); return b; },
      check() { L.checks.push(x); return b; },
      zone(kind, dx, n) { L.zones.push({ kind, x0: x + dx, x1: x + dx + n }); return b; },
    };
    script(b);
    L.end = x;
    L.plats[0].x0 = -80;
    b.run(600);
    return L;
  }

  const ice = { crumble: true, time: 1.0 };
  const LEVELS = [
    build({ name: 'THE TREE RUN', theme: 'forest', speed: 80 }, (b) => b
      .run(170).h('log').run(110).h('branch').run(100).h('stump').run(100).h('rock').run(80).gap(28)
      .run(90).h('deer').run(100).check()
      .run(60).h('branch').run(90).h('log').run(80).h('branch').run(90)
      .cliff(18, 90).run(70).h('turkey').run(80).h('branch').run(70).check()
      .run(30).gap(26).plat(120, 110, 'log').gap(30).run(60).h('stump').run(100).h('branch').run(60)
      .run(60).cliff(30, 100).run(80).h('rock').run(90).h('branch').run(80).check()
      .run(20).zone('tunnel', 0, 230).run(90).h('log').run(90).h('branch').run(100)
      .gap(62).run(90).check()
      .h('deer', 40).run(130).h('branch').run(100).h('fence').run(80).kicker().gap(44).run(90).h('stump').run(130)),

    build({ name: 'TERRIBLE SHORTCUT', theme: 'town', speed: 86 }, (b) => b
      .run(150).h('fence').run(110).h('sign').run(90).h('skier').run(100).check()
      .run(40).ramp(50, G, 90).over(0, 90, 90, 'roof').over(120, 90, 82, 'roof').over(240, 100, 88, 'roof')
      .run(110).h('log').run(110).h('rock').run(110).h('log').run(100).check()
      .run(90).h('yurt').run(110).h('turkey').run(100).h('sign').run(80)
      .zone('lodge', 0, 440).run(60).h('chair').run(90).h('beam').run(80).h('table').run(90).h('beam').run(80).h('chair').run(100).h('beam').run(60).check()
      .run(60).h('skier').run(100).h('sign').run(80)
      .ramp(55, G, 88).plat(80, 88, 'roof').gap(30).plat(90, 80, 'roof').gap(56).plat(70, 88, 'roof', { crumble: true })
      .gap(30).plat(90, 84, 'roof').run(110).h('fence').run(100).check()
      .run(50).h('yurt').run(110).h('sign').run(90).h('skier').run(90).h('fence').run(130)),

    build({ name: 'THE TERRAIN PARK', theme: 'park', speed: 90 }, (b) => b
      .run(150).h('rock').run(100).h('sign').run(90).h('skier').run(90).kicker().gap(30).run(20).gap(20)
      .plat(90, 106, 'box').gap(28).plat(100, 102, 'rail')
      .run(100).h('sign').run(90).check()
      .run(40).kicker().gap(46).plat(100, 104, 'arch', { arc: 10 }).gap(52).plat(90, 96, 'box')
      .run(100).h('sign').run(90).h('log').run(100).h('sign').run(80).check()
      .run(30).plat(120, 108, 'zigzag', { zig: 7 }).run(90).h('sign').run(80)
      .run(60).spring().run(25).gap(30).plat(80, 84, 'lift', { ay: 3, period: 2.4 }).gap(40).plat(80, 80, 'lift', { ay: 5, period: 2.8 })
      .gap(46).plat(80, 86, 'lift', { ax: 7, period: 3 }).gap(34)
      .run(90).h('stump').run(100).h('sign').run(90).check()
      .run(60).h('yurt').run(110).h('fence').run(90).kicker().gap(70).plat(110, 104, 'rail')
      .gap(26).plat(90, 96, 'box').run(100).h('sign').run(80).h('turkey').run(90).check()
      .run(40).kicker(-185).gap(80).run(130)),

    build({ name: 'WHAT ARE WE DOING?!', theme: 'dusk', speed: 94 }, (b) => b
      .run(160).h('log').run(100).h('sign').run(80).gap(30).plat(80, 104, 'ice', ice).gap(34).plat(80, 94, 'ice', ice).gap(40).run(80).check()
      .run(30).zone('lodge', 0, 620).run(70).h('chair').run(90).h('beam').run(80).h('chair').run(90).h('beam').run(80).h('table').run(90).h('beam').run(80).h('chair').run(90).check()
      .cliff(32, 90).plat(90, 86, 'roof', { crumble: true }).gap(58).plat(80, 90, 'roof').run(90).h('yurt').run(110).h('sign').run(70).check()
      .run(30).spring().run(25).gap(34).plat(80, 82, 'lift', { ax: 8, period: 3.2 }).gap(54).plat(80, 86, 'lift', { ay: 6, period: 2.6 }).gap(36)
      .run(80).check()
      .zone('chase', 0, 660).run(100).h('rock').run(100).h('sign').run(100).h('stump').run(80).gap(34).run(100).h('deer').run(100).h('branch').run(90).h('log').run(80).gap(60).run(90).check()
      .run(30).zone('tunnel', 0, 180).run(100).h('log').run(120)
      .plat(80, 100, 'ice', ice).gap(52).plat(80, 90, 'ice', ice).gap(30).run(90).h('yurt').run(130).h('branch').run(90)
      .kicker(-185).gap(68).run(120)),

    build({ name: 'NIGHT SKIING', theme: 'night', speed: 96, finale: true }, (b) => b
      .run(170).h('log').run(100).h('sign').run(100).h('skier').run(100).h('branch').run(90).gap(34).run(90).check()
      .run(30).plat(100, 102, 'rail').gap(30).plat(120, 108, 'zigzag', { zig: 7 }).run(90).h('sign').run(90).h('fence').run(90).check()
      .run(40).plat(80, 100, 'ice', ice).gap(44).plat(80, 90, 'ice', ice).gap(44).plat(80, 100, 'ice', ice).gap(34)
      .run(90).h('sign').run(100).h('yurt').run(110).check()
      .run(20).zone('tunnel', 0, 260).run(90).h('log').run(90).h('branch').run(90).h('rock').run(70)
      .run(60).h('sign').run(90).kicker().gap(70).run(90).check()
      .zone('chase', 0, 420).run(100).h('stump').run(100).h('sign').run(90).gap(40).run(100).h('log').run(100).h('branch').run(110)
      .kicker(-185).gap(68).run(120)),
  ];
  root.TGF = root.TGF || {};
  root.TGF.LEVELS = LEVELS;
  root.TGF.G = G;
  if (typeof module !== 'undefined') module.exports = root.TGF;
})(typeof window !== 'undefined' ? window : globalThis);
