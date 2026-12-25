const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,"..","dist",f),"utf8"),game=read("downhill/game.js");
test("the cliff drop belongs to the Far East ridge only, before its first turn-off",()=>{
 assert.match(game,/const ROUTE_EVENTS=\{'ridge-shaunas':\{kind:'cliff-drop',at:160,fall:90\}\};/);
 assert.match(read("assets/trail-routes-v35.js"),/"ridge-shaunas":\{"id":"ridge-shaunas".{0,200}"fork":\{"at":328/);
});
test("it uses the supplied scream and costs nothing",()=>{
 const manifest=read("assets/audio/manifest.js");
 assert.match(manifest,/"far-east-scream":"CARVE-VOICE-01"/);
 const body=game.slice(game.indexOf("function maybeRouteEvent"),game.indexOf("const TUMBLE"));
 assert.doesNotMatch(body,/wipeout\(|health=|health--|coins|penalties/);
});

test('actual Far East rider drops, lands, resurfaces once, preserves controls, score, coins and Ollie trigger',()=>{
 const vm=require('node:vm'),events=[],sounds=[],listeners={},nodes=new Map(),no=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||no,set:(o,k,v)=>(o[k]=v,true)});
 const el=id=>{if(!nodes.has(id))nodes.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add:no,remove:no,toggle:no}});return nodes.get(id)};
 const origin='https://game.test',parent={postMessage:(m,o)=>{assert.equal(o,origin);events.push(JSON.parse(JSON.stringify(m)))}};let t=1000;
 const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null},SundanceSprites:{blake:no},Image:class{},parent,window:{SundanceAudio:{effect:id=>sounds.push(id),scene:no}},location:{origin},addEventListener:(k,h)=>listeners[k]=h,requestAnimationFrame:no,performance:{now:()=>t},console});
 vm.runInContext(read('assets/trail-routes-v35.js')+'\n'+game,c);
 const run=s=>vm.runInContext(s,c);
 const route=JSON.parse(run("JSON.stringify({...SUNDANCE_TRAIL_ROUTES_V35['bishops-bowl'],startSegment:'ridge-shaunas'})"));
 const send=m=>listeners.message({origin,source:parent,data:m});
 send({type:'sundance-run-init',runId:'far-east',route,equipment:{board:true,bindings:true,helmet:true},progress:{},health:4,ollieTag:true});
 run('start();run.y=159.8;run.speed=60;run.score=42;run.coins=1;run.crash=0;last=950');
 assert.equal(run('COINS.length'),2,'authored coins preserved');
 run('loop(1000)');assert.equal(run('mode'),'cliff-fall');assert.equal(run('run.events.size'),1);
 assert.equal(sounds.filter(x=>x==='far-east-scream').length,1);
 run("down('a');down('left');down('up')");assert.equal(run('held.size'),0);
 // Pause freezes the cinematic, resume continues it.
 run('pauseRun(true,1000)');t=1200;run('loop(1200)');assert.equal(run('run.drop.t'),0);run('pauseRun(false,1200)');
 // Run actual loop through tumble, powder impact, pop-up and regular mode.
 for(let i=1;i<=55;i++){t=1200+i*50;run('loop('+t+')')}
 assert.equal(run('mode'),'ride');assert.equal(run('run.drop'),null);assert.equal(run('health'),4);assert.equal(run('run.coins'),1);assert.equal(run('run.penalties'),0);assert.equal(sounds.filter(x=>x==='powder-landing').length,1);assert.equal(sounds.filter(x=>x==='far-east-scream').length,1);
 assert.ok(run('run.y>=250&&run.y<328'),'returns to same segment before fork');
 run('run.y=161');assert.equal(run('maybeRouteEvent()'),false,'no repeat when hopping back');
 run("down('left')");assert.equal(run('held.has("left")'),true);run("up('left')");
 run("initialized=false;exitSent=false;run=null;mode='set';paused=false");
 const ridge=route.segments.find(s=>s.id==='ridge-shaunas');
 send({type:'sundance-run-init',runId:'ollie-on-cliff',route:{id:'ollie-on-cliff',name:'Far East test',difficulty:'black',segments:[{...ridge,fork:null,next:null}],startSegment:ridge.id},equipment:{},health:5,ollieTag:true});
 run('start();run.y=160;maybeRouteEvent()');assert.equal(run('maybeOllieHalfway()'),false,'defer during cinematic');
 run('advanceRouteEvent(2.5)');assert.equal(run('mode'),'ride');assert.equal(run('maybeOllieHalfway()'),true,'Ollie gets her prompt safely after the drop');
 assert.equal(events.filter(e=>e.type==='sundance-ollie-halfway'&&e.runId==='ollie-on-cliff').length,1);
 run("initialized=false;exitSent=false;run=null;mode='set';paused=false");
 send({type:'sundance-run-init',runId:'unrelated',route:{id:'other',name:'Other',difficulty:'green'},equipment:{},health:5});
 run('start();run.y=200');assert.equal(run('maybeRouteEvent()'),false,'no event on ordinary slope');
});
