const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('../dist/avalanche-lab/engine.js'),controller=fs.readFileSync('dist/avalanche-lab/game.js','utf8');
const noop=()=>{},origin='https://game.local';
function child({query='?replay=1',inFrame=true,seed=1,onMessage=noop}={}){
 let s,frame,now=0,html='',buttons=[];const messages=[],listeners={},docListeners={};
 function element(key){return {dataset:{key},listeners:{},classList:{add(){},remove(){}},style:{},getBoundingClientRect:()=>({left:40,top:500,width:140,height:140}),addEventListener(k,fn,opts){this.listeners[k]={fn,opts}},querySelectorAll:()=>[],setPointerCapture(id){this.capture=id},hasPointerCapture(id){return this.capture===id}}}
 const keys=['up','down','left','right','a','b'].map(element),nav=element(),ui=element(),hint=element(),menu=element();
 nav.querySelectorAll=()=>keys.slice(0,4);
 Object.defineProperty(ui,'innerHTML',{get:()=>html,set(value){html=value;buttons=[...value.matchAll(/<button data-action="([^"]+)" class="([^"]*)">([^<]*)<\/button>/g)].map(m=>({dataset:{action:m[1]},className:m[2],label:m[3]}))}});
 ui.querySelectorAll=q=>q==='[data-action]'?buttons:[];
 const doc={documentElement:{classList:{add(){}}},listeners:docListeners,getElementById(id){return {screen:{getContext:()=>new Proxy({},{get:(_,k)=>()=>{}})},ui,hint,menu}[id]},querySelector(){return nav},querySelectorAll(q){return q==='[data-key]'?keys:[]},addEventListener:nav.addEventListener};
 const win={addEventListener(k,fn){(listeners[k]||=[]).push(fn)}};
 const parent=inFrame?{postMessage(m,to){messages.push({m,to});onMessage(m,to)}}:win;
 win.parent=parent;
 const context={AvalancheGame:{...E,create(){return s=E.create(seed)}},document:doc,window:win,parent,location:{search:query,origin},URLSearchParams,Image:class{},performance:{now:()=>now},requestAnimationFrame(fn){frame=fn}};
 vm.runInNewContext(controller,context);
 const event=(k,v)=>{for(const fn of listeners[k]||[])fn(v)},keydown=key=>event('keydown',{key,repeat:false,preventDefault:noop}),keyup=key=>event('keyup',{key,preventDefault:noop});
 const tap=key=>{keydown(key);keyup(key)},click=action=>{const b=buttons.find(b=>b.dataset.action===action);assert.ok(b,'visible button '+action+' missing from '+html);assert.equal(typeof b.onclick,'function');b.onclick()};
 return {s,messages,html:()=>html,buttons:()=>buttons.map(b=>b.dataset.action),selected:()=>buttons.find(b=>b.className==='selected')?.dataset.action,click,tap,keydown,keyup,advance(seconds){for(let i=0;i<Math.ceil(seconds*60);i++){now+=1000/60;frame(now)}},menu:()=>menu.onclick(),pointerB(){const b=keys[5],e={pointerType:'mouse',pointerId:12,preventDefault:noop};b.onpointerdown(e);b.onpointerup(e)},touchA(){const e={changedTouches:[{identifier:15}],preventDefault:noop};keys[4].listeners.touchstart.fn(e);docListeners.touchend.fn(e)},receive(m,from=parent,src=origin){event('message',{source:from,origin:src,data:m})},posts(){return messages.filter(v=>v.m.type==='sundance-replay-leave')},parent};
}
const leaveOnce=c=>{assert.deepEqual(c.posts().map(p=>({type:p.m.type,to:p.to})),[{type:'sundance-replay-leave',to:origin}]);};
function startPlay(c){c.click('start');assert.equal(c.s.phase,'intro');c.tap('z');assert.equal(c.s.phase,'play')}
function lose(c){startPlay(c);c.keydown('ArrowUp');c.advance(12);c.keyup('ArrowUp');assert.equal(c.s.phase,'result');assert.equal(c.s.result.won,false)}
function win(c){startPlay(c);c.keydown('x');for(let i=0;i<5000&&c.s.phase!=='result';i++){
 if(c.s.phase==='play'){const target=E.lineAt(c.s.course.route,c.s.y+c.s.speed*.16),x=c.s.x+c.s.vx*.075,steer=target-x>1.5?'ArrowRight':target-x<-1.5?'ArrowLeft':null;for(const dir of ['ArrowLeft','ArrowRight']){if(dir===steer)c.keydown(dir);else c.keyup(dir)}if(E.jumpCue(c.s))c.tap('z')}
 c.advance(1/60)
 }c.keyup('x');c.keyup('ArrowLeft');c.keyup('ArrowRight');assert.equal(c.s.phase,'result');assert.equal(c.s.result.won,true);assert.equal(c.s.result.progress,E.END*E.SECTIONS)
}
test('replay title visible Leave and B exit, including mouse input and no duplicate receipt',()=>{const visible=child();assert.deepEqual(visible.buttons(),['start','leave']);visible.click('leave');leaveOnce(visible);visible.tap('x');visible.menu();visible.advance(5);leaveOnce(visible);
 const b=child();b.pointerB();leaveOnce(b);const nav=child();nav.tap('ArrowDown');assert.equal(nav.selected(),'leave');nav.touchA();leaveOnce(nav)});
test('pause cancellation resumes original run, B stays boost while playing, and Leave is available',()=>{const c=child();startPlay(c);const speed=c.s.speed;c.keydown('x');c.advance(.3);c.keyup('x');assert.ok(c.s.speed>speed+5);assert.equal(c.posts().length,0);
 c.menu();assert.equal(c.s.phase,'paused');assert.deepEqual(c.buttons(),['resume','restart','leave']);const pos=c.s.y;c.advance(2);assert.equal(c.s.y,pos);c.tap('x');assert.equal(c.s.phase,'play');assert.equal(c.posts().length,0);c.menu();c.tap('ArrowUp');assert.equal(c.selected(),'leave');c.tap('z');leaveOnce(c);
 const restart=child();startPlay(restart);restart.menu();restart.click('restart');assert.equal(restart.s.phase,'intro');assert.equal(restart.posts().length,0);
 const pre=child();pre.click('start');pre.menu();pre.click('leave');leaveOnce(pre)});
test('actual timeout/caught result remains available for retry; B or visible Leave returns to parent',()=>{const retry=child();lose(retry);assert.deepEqual(retry.buttons(),['restart','leave']);assert.equal(retry.selected(),'restart');retry.advance(10);assert.equal(retry.s.phase,'result');assert.equal(retry.posts().length,0);retry.tap('z');assert.equal(retry.s.phase,'intro');assert.equal(retry.s.hearts,3);assert.equal(retry.s.section,1);
 const b=child();lose(b);b.tap('x');leaveOnce(b);
 const visible=child();lose(visible);visible.click('leave');leaveOnce(visible);
 const menu=child();lose(menu);menu.menu();leaveOnce(menu)});
test('deterministic successful three-slope run can ride again or exit; replay creates no completion receipt',()=>{const success=child();win(success);assert.deepEqual(success.buttons(),['leave','restart']);assert.equal(success.selected(),'leave');success.advance(5);assert.equal(success.posts().length,0);assert.equal(success.messages.length,0);success.tap('ArrowDown');success.tap('z');assert.equal(success.s.phase,'intro');assert.equal(success.posts().length,0);
 const exit=child();win(exit);exit.tap('z');leaveOnce(exit);assert.equal(exit.messages.length,1);exit.tap('x');leaveOnce(exit)});
test('non-replay standalone retains its existing title/paused controls and never posts to parent',()=>{const c=child({query:'',inFrame:false});assert.deepEqual(c.buttons(),['start']);c.tap('x');assert.equal(c.s.phase,'title');startPlay(c);c.menu();assert.deepEqual(c.buttons(),['resume','restart']);c.tap('x');assert.equal(c.s.phase,'play');c.keydown('ArrowUp');c.advance(14);c.keyup('ArrowUp');assert.equal(c.s.phase,'result');assert.deepEqual(c.buttons(),['restart','title']);c.tap('x');assert.equal(c.s.phase,'title');assert.equal(c.messages.length,0)});
test('embedded downhill mode has unchanged ready/init security, failure autoretry and one success receipt',()=>{const c=child({query:'?embedded=1'});assert.equal(c.messages[0].m.type,'sundance-avalanche-ready');assert.equal(c.buttons().length,0);c.receive({type:'sundance-avalanche-init',session:'bad'}, {},origin);assert.equal(c.s.phase,'title');c.receive({type:'sundance-avalanche-init',session:'run-1'});assert.equal(c.s.phase,'intro');c.receive({type:'sundance-avalanche-key',session:'run-1',key:'a',down:true});assert.equal(c.s.phase,'play');c.receive({type:'sundance-avalanche-key',session:'run-1',key:'up',down:true});c.advance(6);assert.ok(c.s.phase==='rescue'||c.s.phase==='result'||c.s.attempt>1);c.advance(5);assert.ok(c.s.attempt>1);assert.equal(c.posts().length,0);
 // Controlled final-slope checkpoint isolates protocol from seeded obstacle timing.
 c.s.phase='play';c.s.section=3;c.s.y=E.END-1;c.s.wall=-1000;c.s.course.debris=[];c.advance(3);const done=c.messages.filter(p=>p.m.type==='sundance-avalanche-complete');assert.equal(done.length,1);assert.equal(done[0].m.session,'run-1');assert.equal(done[0].m.won,true);c.advance(3);assert.equal(c.messages.filter(p=>p.m.type==='sundance-avalanche-complete').length,1)});
function boot(host='index.html',cache=new Map()){
 const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','caleb-quest','tom-quest','kenzie-quest','kasey-quest'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n');
 const code=prefix+'\n'+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0];
 const g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},children:[],setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/avalanche-lab/index.html'},postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append(...v){this.children.push(...v)},querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:elem(),querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const location={pathname:'/'+host,origin,search:'',replace:noop,assign:noop},storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>10},location,history:{replaceState:noop},console});vm.runInContext(code,ctx);
 const run=s=>vm.runInContext(s,ctx);
 return {run,ctx,cache};
}
for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'])test(host+' actual replay menu + trail return, save/reward isolation and spoof/duplicate rejection',()=>{
 const p=boot(host),r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');coins=23;health=5;equipped.jacket=true;equipped.blackpants=true;saveGear();enter('raySummit',212,152);close();saveProgress();saveLocation();openReplayList()");
 assert.equal(r("startReplay('avalanche-lab')"),false);r("runMarks.wonderboy=true;saveProgress();saveLocation()");
 const progress=p.cache.get('sundance-v10-progress'),loc=p.cache.get('sundance-v10-location'),gear=p.cache.get('sundance-v10-gear'),state=r('JSON.stringify([area,player.x,player.y,coins,health,runMarks,runSunAwards,foundItems])');
 function launch(local){if(local){r("close();mountainTrail({route:'bishops-bowl'})");assert.ok(r("responses.some(q=>q.label==='Replay Avalanche Escape')"));r("responses.find(q=>q.label==='Replay Avalanche Escape').action()")}else r("openReplayList();cursor=replayGames().findIndex(g=>g.id==='avalanche-lab');select()");
  assert.equal(r('screen'),'replay');assert.match(r('replaySession.frame.src'),/^avalanche-lab\/index\.html\?replay=1/);const source=r('replaySession.frame.contentWindow');p.ctx.src=source;
  assert.equal(r("handleReplayMessage({origin:'https://wrong.example',source:src,data:{type:'sundance-replay-leave'}})"),false);assert.equal(r("handleReplayMessage({origin:location.origin,source:{},data:{type:'sundance-replay-leave'}})"),false);assert.equal(r("handleReplayMessage({origin:location.origin,source:src,data:{type:'sundance-avalanche-complete',won:true,progress:1080,time:0,hearts:3}})"),false);
  return child({onMessage(m,to){assert.equal(to,origin);p.ctx.msg=JSON.stringify(m);assert.equal(r("handleReplayMessage({origin:location.origin,source:src,data:JSON.parse(msg)})"),true)}});
 }
 const menu=launch(false);menu.click('leave');assert.equal(r('screen'),'replay-list');assert.equal(r('replaySession'),null);assert.equal(r("handleReplayMessage({origin:location.origin,source:src,data:{type:'sundance-replay-leave'}})"),false);
 const trail=launch(true);lose(trail);trail.tap('x');assert.notEqual(r('screen'),'replay');assert.ok(r("responses.some(q=>q.label==='Start downhill')"));
 const won=launch(false);win(won);won.tap('z');assert.equal(r('screen'),'replay-list');
 const toolbar=launch(false);r("replaySession.panel.children[0].children[1].onclick()");assert.equal(r('screen'),'replay-list');r('back()');assert.equal(r('screen'),'menu');
 assert.equal(p.cache.get('sundance-v10-progress'),progress);assert.equal(p.cache.get('sundance-v10-location'),loc);assert.equal(p.cache.get('sundance-v10-gear'),gear);assert.equal(r('JSON.stringify([area,player.x,player.y,coins,health,runMarks,runSunAwards,foundItems])'),state);
});
