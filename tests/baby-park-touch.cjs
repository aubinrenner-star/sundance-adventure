const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const noop=()=>{},origin='https://game.local';
function surface(review=false){
 const listeners={},winListeners={},sent=[],els=new Map();
 const g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function make(id,parent=null){const set=new Set(),events={};return{id,parent,dataset:{},style:{},events,classList:{add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle:(k,v)=>v?set.add(k):set.delete(k)},getContext:()=>g,toDataURL:()=>'',append:noop,remove:noop,setAttribute:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true,contains:t=>t===els.get(id)||t?.parent===els.get(id),closest(q){if(q==='nav')return this===nav||this.parent===nav?nav:null;if(q==='[data-key]')return this.dataset.key?this:null;if(q==='button')return keys.includes(this)?this:null;return null},addEventListener:(type,fn)=>(events[type]??=[]).push(fn)}}
 const nav=make('nav');els.set('nav',nav);
 const names=review?['up','left','right','down','a','b','menuBtn']:['u','l','r','d','a','b','m'];
 const keys=names.map((id,i)=>{const e=make(id,i<4?nav:null);if(review&&i<6)e.dataset.key=id;els.set(id,e);return e});
 const other=make('other'),overlay=make('overlay');els.set('overlay',overlay);
 const get=k=>els.get(k)||els.set(k,make(k)).get(k);
 const document={hidden:false,body:{append:noop},querySelector:q=>q==='nav'?nav:q==='.overlay'?overlay:/^\[data-key=/.test(q)?keys.find(e=>e.dataset.key===q.split('"')[1]):get(q),querySelectorAll:q=>q==='article button,footer button'?keys.slice(4):q==='[data-key]'?keys.slice(0,6):[],createElement:make,getElementById:get,addEventListener:(type,fn,opts)=>(listeners[type]??=[]).push({fn,opts})};
 const storage=new Map(),ctx=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console,TouchEvent:function(){},addEventListener:(type,fn)=>(winListeners[type]??=[]).push(fn),onblur:null});ctx.window=ctx;ctx.globalThis=ctx;ctx.ontouchstart=null;
 const r=code=>vm.runInContext(code,ctx);
 function e(type,changed,target=changed[0]?.target||other){let prevented=0;const event={type,target,changedTouches:changed,cancelable:true,preventDefault(){prevented++}};for(const h of listeners[type]||[])h.fn(event);return prevented}
 const touch=(identifier,target,x=60,y=60)=>({identifier,target,clientX:x,clientY:y});
 const ptr=(el,type,pointerId,pointerType='mouse',x=60,y=60)=>{let prevented=0;const event={pointerId,pointerType,clientX:x,clientY:y,cancelable:true,preventDefault(){prevented++}};el['on'+type]?.(event);for(const fn of el.events[type]||[])fn(event);return prevented};
 return {ctx,r,nav,keys,other,overlay,document,listeners,sent,touch,e,ptr,get};
}
function common(h,review){
 const {e,touch,nav,keys,other,sent,r,ptr,listeners}=h,B=keys[5],L=keys[1],R=keys[2],b=touch(1,B),l=touch(2,L,10,60),rr=touch(2,R,105,60),center=touch(2,nav,60,60);
 const seq=()=>sent.map(({key,down})=>[key,down]);
 const active=()=>r(review?'activeSources.size':'held.size');
 assert.equal(e('touchstart',[touch(90,other)]),0,'outside menus remain scrollable');
 assert.ok(e('touchstart',[b])>0);assert.ok(e('touchstart',[l])>0);assert.deepEqual(seq(),[['b',true],['left',true]]);
 assert.ok(e('gesturechange',[])>0,'pinch gesture canceled only while a game touch is active');
 assert.ok(e('touchmove',[rr])>0);assert.deepEqual(seq().slice(-2),[['left',false],['right',true]]);assert.equal(active(),2,'B still held while carving');
 assert.ok(e('touchmove',[center])>0);assert.deepEqual(seq().at(-1),['right',false]);assert.equal(active(),1);
 assert.ok(e('touchmove',[l])>0);assert.deepEqual(seq().at(-1),['left',true]);assert.ok(e('touchcancel',[l])>0);assert.deepEqual(seq().at(-1),['left',false]);assert.equal(active(),1);
 assert.ok(e('touchstart',[touch(3,B)])>0);const n=sent.length;assert.ok(e('touchend',[b])>0);assert.equal(sent.length,n,'release of one B source cannot release the other B source');
 assert.ok(e('touchcancel',[touch(3,B)])>0);assert.deepEqual(seq().at(-1),['b',false]);assert.equal(active(),0);
 assert.equal(e('gesturechange',[]),0,'outside native gesture stays available');
 const before=sent.length;ptr(B,'pointerdown',5,'touch');assert.equal(sent.length,before,'pointer replay does not duplicate native touch');
 ptr(B,'pointerdown',6);ptr(review?L:nav,'pointerdown',7,'mouse',10,60);assert.equal(active(),2);ptr(review?L:nav,'pointermove',7,'mouse',105,60);assert.deepEqual(seq().at(-1),['right',true]);ptr(review?L:nav,'pointercancel',7);ptr(B,'lostpointercapture',6);assert.equal(active(),0);assert.deepEqual(seq().slice(-2),[['right',false],['b',false]]);
 e('touchstart',[b,l]);h.document.hidden=true;for(const {fn} of listeners.visibilitychange||[])fn({});assert.equal(active(),0,'hidden page cancels every active source');
 assert.ok(listeners.touchmove.some(h=>h.opts?.passive===false&&h.opts.capture===true),'nonpassive capture guard is registered');
}
for(const path of ['index.html','new-game.html','sprite-repair-v14.html']){
 const h=surface(false),prefix=['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park','dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n'),source=fs.readFileSync('dist/'+path,'utf8');
 assert.ok(source.includes('touch-action:none!important;overscroll-behavior:contain'));h.r(prefix+'\n'+source.split('<script>')[1].split('</script>')[0]);
 h.ctx.capture=h.sent;h.r("gameFontsReady=true;screen='baby-park';babySession={ready:true,id:'touch-run',frame:{contentWindow:{postMessage:m=>capture.push(m)}}};");
 common(h,false);console.log('PASS actual production '+path+' B + D-pad native touch/slide, pointer fallback, pinch suppression, cancel/visibility release and outside scroll unaffected');
}
{
 const h=surface(true);h.ctx.capture=h.sent;h.ctx.overlay=h.overlay;h.ctx.hint={textContent:''};h.ctx.clear=noop;h.ctx.render=noop;h.ctx.babySession=null;h.ctx.screen='review';h.ctx.babyProgress=()=>({done:false,accepted:false,clean:[]});h.ctx.babySend=m=>h.sent.push(m);h.ctx.SundanceAudio={stopAll:noop};
 const fixture=fs.readFileSync('tests/fixtures/baby-park-review-controls.js','utf8'),actual=process.env.BABY_PARK_REVIEW_CONTROLS?fs.readFileSync(process.env.BABY_PARK_REVIEW_CONTROLS,'utf8'):fixture;assert.equal(actual,fixture,'actual private review wrapper matches tested fixture');
 h.r(actual);h.r("babySession={ready:true};");common(h,true);console.log('PASS actual private review wrapper multi-touch B/carve and cancellation, no pinch or page gesture while controlling');
}
