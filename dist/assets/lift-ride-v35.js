/* Open-frame rear-facing Ray's Lift renderer.
 * This file contains only presentation. The main game owns station choices,
 * phase clocks, controls, and travel. All coordinates are 160×144 logical px
 * (the parent uses a 2× physical-pixel canvas). */
const SundanceLiftRide = (() => {
  const root = 'assets/world/lift-v35/';
  const winter = 'assets/world/winter/';
  function load(src) {
    if (typeof Image === 'undefined') return null;
    const im = new Image();
    im.src = src;
    return im;
  }
  const assets = {
    approved: load(root + 'blake-seated-chairlift-open-rear.png'),
    blakeFallback: load(root + 'blake-seated-rear-fallback.png'),
    cam: load(root + 'cam-seated-rear.png'),
    back: load(root + 'chair-frame-back.png'),
    front: load(root + 'chair-frame-front.png'),
    midway: load(root + 'midway-station-sign.png'),
    stampede: load(root + 'stampede-green-trail-sign.png'),
    directionPost: load(root + 'midway-direction-post.png'),
    summit: load(root + 'rays-summit-sign.png'),
    patrolShack: load(root + 'ski-patrol-shack.png'),
    reds: load(root + 'reds-continuation-sign.png'),
    redsBase: load(root + 'reds-lift-base-sign.png'),
    transfer: load(root + 'reds-transfer-sign.png'),
    station: load(root + 'midway-terminal-clean.png'),
    pines: ['pine-tall.png', 'pine-medium.png', 'pine-small.png'].map(n => load(winter + n)),
    board: load(root + 'yard-sale-special-dangling.png'),
    all_mountain_snowboard: load(root + 'all-mountain-snowboard-dangling.png'),
    splitboard: load(root + 'splitboard-dangling.png'),
    skis: load(root + 'staff-loaner-skis-dangling.png'),
    shop_skis: load(root + 'shop-skis-dangling.png')
  };
  const ready = im => Boolean(im && im.complete && im.naturalWidth && im.naturalHeight);
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const mod = (n, d) => ((n % d) + d) % d;
  function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function pic(ctx, im, x, y, w, h) {
    if (!ready(im)) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return true;
  }
  function phasePose(phase, elapsed, duration) {
    // Ground motion is continuous and the station freezes in the same place
    // on the last approach frame and first continuation frame.
    const t = clamp(elapsed / duration);
    // Reverse the travel past the historical midstation on the return ride.
    // Descending passengers reach the same frozen frame before proceeding.
    if (phase === 'descend-midway' || phase === 'return-midway')
      return {worldMs: duration, stationY: 8, stationScale: 1, chairY: 30};
    if (phase === 'descend' || phase === 'return-upper')
      return {worldMs: duration * (2 - t), stationY: 188 - t * 180,
        stationScale: 1, summitY: 8 - t * 180, redsY:-172, chairY: 30};
    if (phase === 'descend-continue' || phase === 'return-lower')
      return {worldMs: duration * (1 - t), stationY: 8 - t * 104,
        stationScale: 1 - t * .25, chairY: 30};
    if (phase === 'midway') return {worldMs: duration, stationY: 8, stationScale: 1, chairY: 30};
    if (phase === 'summit') return {worldMs: 2*duration, stationY: 188,
      stationScale: 1, summitY:8, redsY:-172, chairY:30};
    if (phase === 'continue') return {
      worldMs: duration + elapsed, stationY: 8 + t * 180,
      stationScale: 1, summitY: -172 + 180*t, redsY:-172, chairY: 30
    };
    // Ray's runs over the crest and down the back side to Red's lower
    // transfer station. Keep the actual camera moving forward on the same
    // seat; only the landscape and the next terminal pass through view.
    if (phase === 'to-reds') return {worldMs:duration*(2+t), stationY:188,
      stationScale:1, summitY:8+180*t, redsY:-172+180*t, chairY:30};
    if (phase === 'reds-base') return {worldMs:3*duration, stationY:188,
      stationScale:1, summitY:188, redsY:8, chairY:30};
    if (phase === 'from-reds') return {worldMs:duration*(3-t), stationY:188,
      stationScale:1, summitY:188-180*t, redsY:8-180*t, chairY:30};
    return {
      worldMs: elapsed, stationY: -96 + t * 104,
      stationScale: .75 + t * .25, chairY: 30
    };
  }
  function terrain(ctx, worldMs, pathDrawer) {
    rect(ctx, '#edf5fc', 0, 0, 160, 144);
    if (pathDrawer) pathDrawer([[42, 0, 74, 144]]);
    else {
      rect(ctx, '#c1dbee', 40, 0, 78, 144);
      rect(ctx, '#deedf8', 42, 0, 74, 144);
    }
    // Windblown snow drifts gently downhill. No random per-frame color/size.
    const drift = Math.floor(worldMs / 130);
    for (let i = 0; i < 13; i++) {
      const x = 45 + (i * 29) % 64, y = mod(i * 17 + drift, 151) - 3;
      rect(ctx, '#cbe1f2', x, y, 1 + i % 3, 1);
    }
    for (let i = 0; i < 10; i++) {
      const x = i % 2 ? 124 + (i * 13) % 20 : 8 + (i * 7) % 25;
      const y = mod(i * 34 + drift, 168) - 14;
      const variant = i % 3, im = assets.pines[variant];
      const h = [20, 17, 14][variant], w = ready(im) ? h * im.naturalWidth / im.naturalHeight : 14;
      rect(ctx, '#c3dbef', x - 1, y + h - 1, 12, 2);
      pic(ctx, im, x - 1, y, w, h);
    }
  }
  function students(ctx, worldMs, spriteRenderer) {
    if (!spriteRenderer?.student) return;
    for (let i = 0; i < 3; i++) {
      const y = mod(i * 57 + Math.floor(worldMs / 60), 174) - 18;
      const x = (i % 2 ? 106 : 52) + Math.round(6 * Math.sin(y / 16));
      spriteRenderer.student(ctx, 'ski', i + 1, 'glide', x, y, 18);
    }
  }
  function terminalBase(ctx,x,y,w,h) {
    // Short stippled foundation shadows, leaving the world/path below them
    // visible. The art itself has no cut-off snow foreground patch.
    const sx = w/52, sy = h/59;
    for(const [dx,dy,sw] of [[2,47,9],[37,47,9],[43,41,8]]) {
      rect(ctx,'#abc8e2',x+dx*sx,y+dy*sy,sw*sx,Math.max(1,2*sy));
      rect(ctx,'#c7deef',x+(dx-1)*sx,y+(dy+2)*sy,(sw+2)*sx,Math.max(1,sy));
    }
    pic(ctx, assets.station, x,y,w,h);
  }
  function station(ctx, pose) {
    const s = pose.stationScale, y = pose.stationY;
    const w = 52 * s, h = 58.5 * s;
    if (y + h >= -2 && y < 144) {
      // On the moving lift the station name alone is visible. The shared
      // route post is reserved for the walkable ground scene.
      terminalBase(ctx,80-w/2,y,w,h);
      pic(ctx, assets.midway, 8, y + 47 * s, 54 * s, 22 * s);
    }
    const sy=pose.summitY;
    if(Number.isFinite(sy) && sy+80>=-2 && sy<144) {
      terminalBase(ctx,54,sy,52,59);
      pic(ctx,assets.summit,1,sy+45,62,22);
      // Viewed from the lift, ski patrol is on the rider's right. The
      // sign indicates the onward route without inventing a second lift.
      // The trail's right edge ends at x=118 (including blue edging).
      // Keep every opaque shack pixel beyond that edge, with 2px screen margin.
      pic(ctx,assets.reds,120,sy+7,38,14);
      pic(ctx,assets.patrolShack,120,sy+33,38,25);
    }
    const ry=pose.redsY;
    if(Number.isFinite(ry) && ry+80>=-2 && ry<144) {
      terminalBase(ctx,54,ry,52,59);
      pic(ctx,assets.redsBase,1,ry+45,62,28);
      pic(ctx,assets.transfer,110,ry+34,48,28);
    }
  }
  function gearBoard(equipped) {
    if (equipped?.shop_skis) return assets.shop_skis;
    if (equipped?.skis) return assets.skis;
    if (equipped?.splitboard) return assets.splitboard;
    if (equipped?.all_mountain_snowboard) return assets.all_mountain_snowboard;
    return equipped?.board === false ? null : assets.board;
  }
  const companionImages = new Map();
  function companionArt(desc) {
    if (!desc) return null;
    if (desc.image && typeof desc.image === 'object') return desc.image;
    const src = desc.png || desc.src || (typeof desc.image === 'string' ? desc.image : '');
    if (src) {
      if (!companionImages.has(src)) companionImages.set(src, load(src));
      return companionImages.get(src);
    }
    return desc.id === 'cam' || desc === 'cam' ? assets.cam : null;
  }
  function chair(ctx, cx, y, equipped, spriteRenderer, companion) {
    const x = cx - 20, top = Math.round(y);
    const rear = spriteRenderer?.composite?.('n-idle', equipped || {});
    const passenger = companionArt(companion);
    if (ready(passenger) && ready(assets.back) && ready(assets.front)) {
      // A single open-frame chair, two distinct seated riders. Keep a genuine
      // transparent center gap and keep their boards separate.
      pic(ctx,assets.back,x,top,40,48);
      ctx.imageSmoothingEnabled=false;
      if (rear) {
        ctx.drawImage(rear,12,0,40,39,x+4,top+14,15,16);
        ctx.drawImage(rear,20,35,25,22,x+5,top+28,14,11);
        pic(ctx,gearBoard(equipped),x-1,top+5,24,43);
      } else pic(ctx,assets.blakeFallback,x-1,top+5,24,43);
      pic(ctx,passenger,x+22,top+15,14,27);
      pic(ctx,assets.front,x,top,40,48);
      return;
    }
    // Rebuild the approved open frame with the exact native rear torso,
    // helmet, jacket, pants and boots of the player each frame. The two frame
    // layers leave every gap transparent; only the actual occupant is opaque.
    if (rear && ready(assets.back) && ready(assets.front)) {
      pic(ctx, assets.back, x, top, 40, 48);
      ctx.imageSmoothingEnabled = false;
      // Same crop/anchor as the authored 80×96 preview, but retain the entire
      // helmet including first rows of the equipped sprite at physical scale.
      ctx.drawImage(rear, 12, 0, 40, 39, x + 10, top + 12, 20, 19.5);
      // Preserve native equipment colors and boot silhouettes; lower body is
      // compressed into the seated pose, attached below the backrest.
      ctx.drawImage(rear, 20, 35, 25, 22, x + 11, top + 28, 18, 12.5);
      pic(ctx, gearBoard(equipped), x, top, 40, 48);
      pic(ctx, assets.front, x, top, 40, 48);
      return;
    }
    if (pic(ctx, assets.approved, x, top, 40, 48)) return;
    // Only needed by a loading-frame/test context; never render the old
    // filled rectangle. Draw an open metal outline even before PNGs load.
    rect(ctx, '#243752', cx - 1, top, 2, 11);
    rect(ctx, '#243752', x + 4, top + 13, 32, 2);
    rect(ctx, '#243752', x + 4, top + 13, 2, 19);
    rect(ctx, '#243752', x + 34, top + 13, 2, 19);
    rect(ctx, '#243752', x + 4, top + 29, 32, 2);
    rect(ctx, '#243752', x + 4, top + 33, 32, 2);
  }
  function draw(ctx, options = {}) {
    const phase = options.phase || 'approach';
    const elapsed = Math.max(0, Number(options.elapsed) || 0);
    const duration = Math.max(1, Number(options.duration) || 10000);
    const pose = phasePose(phase, elapsed, duration);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    terrain(ctx, pose.worldMs, options.pathDrawer);
    // Skiers continue gliding downhill even while the landscape reverses.
    const descending=phase.startsWith('descend')||phase.startsWith('return')||phase==='from-reds';
    const skierMs=phase==='from-reds' ? (6*duration-pose.worldMs) : descending ? (4*duration-pose.worldMs) : pose.worldMs;
    students(ctx,skierMs,options.spriteRenderer);
    rect(ctx, '#243752', 79, 0, 2, 144);
    rect(ctx, '#69858e', 80, 0, 1, 144);
    station(ctx, pose);
    // Keep exactly the same chair at a fixed viewpoint; the terminal passes
    // behind it as the rider ascends after choosing to stay aboard.
    const bob = (phase.includes('midway') || phase==='summit' || phase==='reds-base') || elapsed===0 || elapsed>=duration ? 0 : Math.round(Math.sin(pose.worldMs / 1000));
    chair(ctx, 80, pose.chairY + bob, options.equipped, options.spriteRenderer, options.companion);
    if (typeof options.dizzyDrawer === 'function') options.dizzyDrawer(80, pose.chairY - 2);
    ctx.restore();
    return true;
  }
  function drawGround(ctx){ctx.save();ctx.imageSmoothingEnabled=false;terminalBase(ctx,54,10,52,59);pic(ctx,assets.midway,53,58,54,22);pic(ctx,assets.directionPost,37,83,85,40);ctx.restore()}
  return {draw,drawGround, phasePose, ready: () => [assets.approved, assets.back, assets.front, assets.midway, assets.directionPost, assets.station, assets.summit, assets.patrolShack, assets.reds, assets.redsBase, assets.transfer, ...assets.pines].every(ready)};
})();
