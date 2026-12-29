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
    brett: load(root + 'brett-seated-rear.png'),
    childrenRear: load(root + 'children-seated-rear.png'),
    studentRear: load(root + 'student-seated-rear-native.png'),
    aubinRear: load(root + 'aubin-seated-rear-native.png'),
    aubinFamilyV2: load(root + 'aubin-family-v2-rear-native.png'),
    rjFamilyV2: load(root + 'rj-family-v2-rear-native.png'),
    ollieFamilyV2: load(root + 'ollie-family-v2-rear-native.png'),
    menRear: load(root + 'men-seated-rear.png'),
    womenRear: load(root + 'women-seated-rear.png'),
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
    // Reuse the owner-approved historical hut, terminals and Monogram PNGs.
    raysBack: load(root + 'rays-back-terminal.png'),
    redsLower: load(root + 'reds-lower-terminal.png'),
    redsLiftSign: load(root + 'reds-lift-monogram.png'),
    openReturn: load(root + 'open-return-terminal.png'),
    openDrive: load(root + 'open-drive-terminal.png'),
    jakesUpper: load(root + 'jakes-upper-terminal.png'),
    jakesMid: load(root + 'jakes-midload-terminal.png'),
    operatorHut: load(root + 'operator-hut.png'),
    redsUpperPlaque: load(root + 'reds-upper-plaque.png'),
    jakesUpperPlaque: load(root + 'jakes-upper-plaque.png'),
    jakesBasePlaque: load(root + 'jakes-base-plaque.png'),
    jakesMidPlaque: load(root + 'jakes-midload-plaque.png'),
    flatheadUpperPlaque: load(root + 'flathead-upper-plaque.png'),
    flatheadBasePlaque: load(root + 'flathead-base-plaque.png'),
    summitLifties: Object.fromEntries(['rays-summit','jakes-upper','flathead-upper','reds-summit'].map(name=>[name,load('assets/characters/standing/'+name+'-liftie.png')])),
    pines: ['pine-tall.png', 'pine-medium.png', 'pine-small.png'].map(n => load(winter + n)),
    beadsTree: load(root + 'mardi-gras-beads-tree.png'),
    braTree: load(root + 'bra-tree.png'),
    throwBeads: load('assets/items/lost-found/mardi-gras-beads.png'),
    throwBra: load('assets/items/lost-found/bra.png'),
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
  // Exact original station lettering and plaque frame, without the maroon I
  // station marker. Recenter just the affected text row at native pixel size.
  const jakeRows={base:[10,26,23],mid:[2,20,35]};
  function drawJakeSign(ctx,im,x,y,w,h,kind){
    if(!ready(im))return false;
    if(kind==='upper'){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h));return true}
    if(!jakeRows[kind])return false;
    const [row,start,len]=jakeRows[kind],nw=im.naturalWidth,nh=im.naturalHeight;
    const sx=w/nw,sy=h/nh,xx=Math.round(x),yy=Math.round(y);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(im,xx,yy,w,h);
    ctx.fillStyle='#ffe8a0';ctx.fillRect(xx+2*sx,yy+row*sy,(nw-4)*sx,7*sy);
    ctx.drawImage(im,start,row,len,7,xx+Math.floor((nw-len)/2)*sx,yy+row*sy,len*sx,7*sy);
    return true;
  }
  function pic(ctx, im, x, y, w, h) {
    if (!ready(im)) return false;
    const kind=im===assets.jakesBasePlaque?'base':im===assets.jakesMidPlaque?'mid':im===assets.jakesUpperPlaque?'upper':null;
    if(kind)return drawJakeSign(ctx,im,Math.round(x),Math.round(y),Math.round(w),Math.round(h),kind);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return true;
  }
  function phasePose(phase, elapsed, duration) {
    // Ground motion is continuous and the station freezes in the same place
    // on the last approach frame and first continuation frame.
    const t = clamp(elapsed / duration);
    // Riding down is the uphill travel played backwards.
    if (phase === 'rays-down') return elapsed < duration/2
      ? phasePose('descend', elapsed*2, duration) : phasePose('descend-continue', elapsed*2-duration, duration);
    if (phase === 'midway-down') return phasePose('descend-continue', elapsed, duration);
    if (/^(reds|jakes|flathead)-down$/.test(phase)) return phasePose(phase.replace('-down','-up'), duration-Math.min(duration,elapsed), duration);
    // Named new lifts preserve the same open-frame rear seat. Start with the
    // lower terminal moving past the rider,
    // then approach the matching summit terminal. Arrival matches last frame.
    const liftKind = {
      'reds-up':'reds', 'reds-arrival':'reds',
      'jakes-up':'jakes', 'jakes-arrival':'jakes',
      'jakes-mid-up':'jakes-mid', 'jakes-mid-arrival':'jakes-mid',
      'flathead-up':'flathead', 'flathead-arrival':'flathead',
    }[phase];
    if (liftKind) {
      const isArrival = phase.endsWith('-arrival');
      const u = isArrival ? 1 : t;
      const pose = {worldMs: (liftKind === 'reds' ? 4 : liftKind.startsWith('jakes') ? 6 : 8)*duration + u*duration,
        stationY:Infinity, stationScale:1, chairY:30, liftKind,
        liftBaseY:8+u*280, liftUpperY:-272+u*280, liftMidY:liftKind==='jakes'?-86+u*280:undefined};
      return pose;
    }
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
  // One historical decorated tree passes naturally down the screen on
  // each specified ride. Phase-local timing makes it a single sighting,
  // with both endpoints outside the frame; never show it on arrivals,
  // Ray's transfer, Jake's, or any other lift.
  function decoratedPine(ctx, phase, elapsed, duration) {
    const im=phase==='reds-up'?assets.beadsTree:phase==='flathead-up'?assets.braTree:null;
    if(!ready(im))return;
    const u=clamp(elapsed/duration);
    const y=Math.round(53+300*(u-.5));
    const h=47,w=40;
    if(y+h<=0||y>=144)return;
    const x=phase==='reds-up'?0:120;
    // Off the groomed band: left side on Red's, right side on Flathead.
    // Foreground tree is slightly larger so the tiny ornaments are readable.
    rect(ctx,'#c3dbef',x+9,y+Math.round(h*.89),22,2);
    pic(ctx,im,x,y,w,h);
  }
  function treeToss(ctx,phase,elapsed,duration,throwing,chairY){
    if(!throwing)return;
    const im=phase==='reds-up'&&throwing.id==='found-mardi-gras-beads'?assets.throwBeads:phase==='flathead-up'&&throwing.id==='found-bra'?assets.throwBra:null;
    if(!ready(im))return;
    const u=clamp((Number(throwing.progress)||0)/.88),treeY=Math.round(53+300*(clamp(elapsed/duration)-.5));
    const x0=phase==='reds-up'?66:94,x1=phase==='reds-up'?20:140;
    const y0=chairY+12,y1=treeY+20;
    // Upward arc from the side of the occupied chair to the moving tree canopy.
    const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-Math.sin(Math.PI*u)*26;
    // Larger, high-contrast item sprite, with a four-sided dark silhouette
    // edge. Hold briefly over the canopy so the tiny ornament reads clearly.
    ctx.save();ctx.shadowColor='#142434';ctx.shadowBlur=0;
    for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){ctx.shadowOffsetX=dx;ctx.shadowOffsetY=dy;pic(ctx,im,x-10,y-10,20,20)}
    ctx.restore();pic(ctx,im,x-10,y-10,20,20);
  }
  function students(ctx, worldMs, spriteRenderer) {
    if (!spriteRenderer?.student) return;
    // Four stable scenery riders, two of each sport. Space them around
    // the same 174px scroll cycle so one snowboarder remains visible at
    // all times, even while the other leaves the frame. No motion changes.
    for (let i = 0; i < 4; i++) {
      const y = mod(i * 43 + Math.floor(worldMs / 60), 174) - 18;
      const x = (i % 2 ? 106 : 52) + Math.round(6 * Math.sin(y / 16));
      const sport=(i===1||i===2)?'snowboard':'ski';
      spriteRenderer.student(ctx, sport, i + 1, 'glide', x, y, 22);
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
  function fitTerminal(ctx, im, cx, y, maxW=64, maxH=59) {
    if (!ready(im)) {
      terminalBase(ctx,cx-26,y,52,59);
      return;
    }
    const scale=Math.min(maxW/im.naturalWidth,maxH/im.naturalHeight);
    const w=Math.round(im.naturalWidth*scale),h=Math.round(im.naturalHeight*scale);
    const x=Math.round(cx-w/2);
    rect(ctx,'#abc8e2',x+4,y+h-3,Math.max(4,w-8),2);
    rect(ctx,'#c7deef',x+2,y+h-1,Math.max(4,w-4),1);
    pic(ctx,im,x,y,w,h);
  }
  function visibleStation(y) {return Number.isFinite(y) && y+80>=-2 && y<144;}
  function unloadingAttendant(ctx,kind,y){const im=assets.summitLifties[kind];if(ready(im))pic(ctx,im,31,y+9,16,30)}
  function newStation(ctx, pose) {
    const k=pose.liftKind, base=pose.liftBaseY, upper=pose.liftUpperY, mid=pose.liftMidY;
    if (visibleStation(base)) {
      fitTerminal(ctx,k==='reds'?assets.redsLower:k==='flathead'?assets.openDrive:k==='jakes-mid'?assets.jakesMid:assets.openReturn,80,base);
      if (k==='reds') pic(ctx,assets.redsLiftSign,4,base+35,48,24);
      else if (k==='jakes') pic(ctx,assets.jakesBasePlaque,1,base+52,68,31);
      else if (k==='jakes-mid') pic(ctx,assets.jakesMidPlaque,1,base+52,68,31);
      else if (k==='flathead') pic(ctx,assets.flatheadBasePlaque,1,base+52,68,31);
      if(k!=='reds') pic(ctx,assets.operatorHut,120,base+18,36,30);
    }
    if (visibleStation(mid)) {
      // The old mid-load is an exposed low boarding guide, not a second lift.
      fitTerminal(ctx,assets.jakesMid,80,mid,52,45);
      pic(ctx,assets.jakesMidPlaque,1,mid+52,68,31);
    }
    if (visibleStation(upper)) {
      fitTerminal(ctx,k.startsWith('jakes')?assets.jakesUpper:assets.openReturn,80,upper);
      const plaque=k==='reds'?assets.redsUpperPlaque:k==='flathead'?assets.flatheadUpperPlaque:assets.jakesUpperPlaque;
      pic(ctx,plaque,1,upper+49,61,31);
      unloadingAttendant(ctx,k==='reds'?'reds-summit':k==='flathead'?'flathead-upper':'jakes-upper',upper);
      // Bearclaw remains in the walkable summit hub, not the chair view.
    }
  }
  function station(ctx, pose) {
    if(pose.liftKind) {newStation(ctx,pose);return;}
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
      pic(ctx,assets.summit,1,sy+45,62,28);
      unloadingAttendant(ctx,'rays-summit',sy);
      // Viewed from the lift, ski patrol is on the rider's right. The
      // sign indicates the onward route without inventing a second lift.
      // The trail's right edge ends at x=118 (including blue edging).
      // Keep every opaque shack pixel beyond that edge, with 2px screen margin.
      pic(ctx,assets.patrolShack,120,sy+33,38,25);
    }
    const ry=pose.redsY;
    if(Number.isFinite(ry) && ry+80>=-2 && ry<144) {
      // The historical Ray's back return and Red's lower terminal are two
      // different stations. Red's is visible off route, not in the chair lane.
      fitTerminal(ctx,assets.raysBack,80,ry,52,56);
      pic(ctx,assets.redsBase,1,ry+45,62,28);
      pic(ctx,assets.redsLower,119,ry+4,39,32);
      // Red's Base sign alone identifies the transfer; retain the real lift terminal in view.
    }
  }
  function gearBoard(equipped) {
    const id = equipped?.shop_skis ? 'shop_skis' : equipped?.skis ? 'skis' : equipped?.splitboard ? 'splitboard' : equipped?.all_mountain_snowboard ? 'all_mountain_snowboard' : 'board';
    const art = plainBoard(equipped);
    return art && (globalThis.SundanceRentals?.paint(id, art) || art);
  }
  function plainBoard(equipped) {
    if (equipped?.shop_skis) return assets.shop_skis;
    if (equipped?.skis) return assets.skis;
    if (equipped?.splitboard) return assets.splitboard;
    if (equipped?.all_mountain_snowboard) return assets.all_mountain_snowboard;
    return equipped?.board === false ? null : assets.board;
  }
  // Original approved rear artwork, each source crop registered to its own gear.
  const companionCrops = {
    aubin:['aubinRear',0,0,36,52,26],
    'student-1':['studentRear',0,0,32,44,22],
    'student-2':['studentRear',40,0,31,44,22],
    'student-3':['studentRear',80,0,31,44,22],
    'student-4':['studentRear',120,0,31,44,22],
    ollie:['childrenRear',303,260,314,669,22],
    rj:['childrenRear',898,149,350,786,25],
    caleb:['menRear',231,15,377,698,27],
    rob:['menRear',866,11,439,672,26],
    tom:['menRear',1534,14,435,669,26],
    kasey:['womenRear',127,16,499,699,26],
    kenzie:['womenRear',828,53,501,661,26],
    kelsie:['womenRear',1545,52,503,662,26],
  };
  function passengerId(desc){return typeof desc==='string'?desc:desc?.id}
  const familyRearSeats={"aubin":["aubinFamilyV2",20,31,20],"rj":["rjFamilyV2",14,33,19],"ollie":["ollieFamilyV2",13,29,17]};
  function passengerReady(id){return familyRearSeats[id]&&ready(assets[familyRearSeats[id][0]])?true:companionCrops[id]?ready(assets[companionCrops[id][0]]):['cam','brett'].includes(id)&&ready(assets[id])}
  function passengerList(options){
    const ids=[passengerId(options.companion),...(Array.isArray(options.companions)?options.companions.map(passengerId):[])];
    return [...new Set(ids)].filter(id=>Object.hasOwn(companionCrops,id)||id==='cam'||id==='brett');
  }
  function drawPassenger(ctx,id,cx,top,maxWidth=18){
    const family=familyRearSeats[id];if(family&&ready(assets[family[0]])){const [key,w,h,hip]=family;pic(ctx,assets[key],Math.round(cx-w/2),Math.round(top+33-hip),w,h);return true;}
    const cell=companionCrops[id];
    if(cell){const [key,sx,sy,sw,sh,h]=cell,im=assets[key];if(!ready(im))return false;
      const scale=Math.min(h/sh,maxWidth/sw),dw=Math.round(sw*scale),dh=Math.round(sh*scale);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(im,sx,sy,sw,sh,Math.round(cx-dw/2),Math.round(id==='aubin'?top+32-34*scale:top+(id==='ollie'||id.startsWith('student-')?40:id==='rj'?42:43)-dh),dw,dh);return true;
    }
    // Cam and Brett's existing approved compact rear seats.
    return pic(ctx,assets[id],Math.round(cx-6),top+18,12,22);
  }
  function chairWidth(count){return count<=2?40:count===3?56:72}
  function seatCenter(cx,width,count,i){const margin=count===4?12:10;return count===1?cx:cx-width/2+margin+i*(width-2*margin)/(count-1)}
  function extraChair(ctx,cx,top,ids){
    if(!ids.length||!ready(assets.back)||!ready(assets.front))return;
    const w=chairWidth(ids.length);
    pic(ctx,assets.back,cx-w/2,top,w,48);
    ids.forEach((id,i)=>drawPassenger(ctx,id,seatCenter(cx,w,ids.length,i),top,17));
    pic(ctx,assets.front,cx-w/2,top,w,48);
  }
  function chair(ctx, cx, y, equipped, spriteRenderer, companions, classIds=[]) {
    const x = cx - 20, top = Math.round(y);
    const rear = spriteRenderer?.composite?.('n-idle', equipped || {});
    const passengers = companions.filter(passengerReady);
    const klass=[...new Set(classIds)].filter(id=>/^student-[1-4]$/.test(id)&&passengerReady(id)).slice(0,4);
    // Keep the supervised class together on the following four-seat chair.
    if(klass.length)extraChair(ctx,cx,top+55,klass);
    if (passengers.length && ready(assets.back) && ready(assets.front)) {
      const own=passengers.slice(0,3),count=1+own.length,width=chairWidth(count);
      // A following chair carries the remaining visible crew. Any further
      // passengers travel on the next chair, beyond this camera's viewport.
      if(!klass.length)extraChair(ctx,cx,top+55,passengers.slice(3,7));
      pic(ctx,assets.back,cx-width/2,top,width,48);
      const rider=seatCenter(cx,width,count,0);
      ctx.imageSmoothingEnabled=false;
      if (rear) {
        ctx.drawImage(rear,12,0,40,39,Math.round(rider-7),top+14,15,16);
        ctx.drawImage(rear,20,35,25,22,Math.round(rider-6),top+28,14,11);
        pic(ctx,gearBoard(equipped),rider-12,top+1,24,43);
      } else pic(ctx,assets.blakeFallback,rider-12,top+5,24,43);
      own.forEach((id,i)=>drawPassenger(ctx,id,seatCenter(cx,width,count,i+1),top,count===4?16:18));
      pic(ctx,assets.front,cx-width/2,top,width,48);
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
      pic(ctx, gearBoard(equipped), x, top - 3, 40, 48);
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
    decoratedPine(ctx,phase,elapsed,duration);
    // Skiers continue gliding downhill even while the landscape reverses.
    const descending=phase.startsWith('descend')||phase.startsWith('return')||phase==='from-reds'||phase.endsWith('-down');
    const skierMs=pose.liftKind&&phase.endsWith('-down') ? (20*duration-pose.worldMs) : phase==='from-reds' ? (6*duration-pose.worldMs) : descending ? (4*duration-pose.worldMs) : pose.worldMs;
    students(ctx,skierMs,options.spriteRenderer);
    rect(ctx, '#243752', 79, 0, 2, 144);
    rect(ctx, '#69858e', 80, 0, 1, 144);
    station(ctx, pose);
    // Keep exactly the same chair at a fixed viewpoint; the terminal passes
    // behind it as the rider ascends after choosing to stay aboard.
    const bob = (phase.includes('midway') || phase==='summit' || phase==='reds-base' || phase.endsWith('-arrival')) || elapsed===0 || elapsed>=duration ? 0 : Math.round(Math.sin(pose.worldMs / 1000));
    chair(ctx, 80, pose.chairY + bob, options.equipped, options.spriteRenderer, passengerList(options), Array.isArray(options.studentPassengers)?options.studentPassengers:[]);
    treeToss(ctx,phase,elapsed,duration,options.treeThrow,pose.chairY+bob);
    if (typeof options.dizzyDrawer === 'function') options.dizzyDrawer(80, pose.chairY - 2);
    ctx.restore();
    return true;
  }
  function drawGround(ctx){ctx.save();ctx.imageSmoothingEnabled=false;terminalBase(ctx,54,10,52,59);pic(ctx,assets.midway,53,58,54,22);pic(ctx,assets.directionPost,54,108,52,33);ctx.restore()}
  return {draw,drawGround,drawJakeSign,phasePose, ready: () => [assets.approved, assets.back, assets.front, assets.midway, assets.directionPost, assets.station, assets.summit, assets.patrolShack, assets.reds, assets.redsBase, assets.transfer, assets.raysBack, assets.redsLower, assets.redsLiftSign, assets.openReturn, assets.openDrive, assets.jakesUpper, assets.jakesMid, assets.operatorHut, assets.redsUpperPlaque, assets.jakesUpperPlaque, assets.jakesBasePlaque, assets.jakesMidPlaque, assets.flatheadUpperPlaque, assets.flatheadBasePlaque, ...assets.pines].every(ready)};
})();
