const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const origin='https://game.local',cache=new Map(),frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
let fail=false;let hostTime=1000;
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function hostBoot(host){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+host,'utf8').split('<script>')[host==='finale-preview.html'?2:1].split('</script>')[0];
 const c=vm.createContext({document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(fail&&k==='sundance-v10-progress')throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>hostTime},location:{origin,search:'',pathname:'/'+host},console});
 if(host==='finale-preview.html'){c.window=c;c.globalThis=c;c.addEventListener=noop}
 vm.runInContext(source,c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}
function slope(p){const r=p.run;
 r('close();launchDownhill("","bishops-bowl")');const f=frames.at(-1),out=[],listeners={},nodes=new Map(),parent={postMessage:m=>out.push(m)};let t=1000;
 const el=id=>{if(!nodes.has(id))nodes.set(id,elem());return nodes.get(id)};
 const c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:elem},SundanceSprites:{blake(){}},Image:class{},parent,window:{},location:{origin},addEventListener:(k,h)=>(listeners[k]??=[]).push(h),requestAnimationFrame:noop,performance:{now:()=>t},console});
 vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8'),c);const cr=s=>vm.runInContext(s,c),msg=m=>{for(const h of listeners.message)h({source:parent,origin,data:m})};
 let inAt=events.length,outAt=out.length;function pump(){for(let i=0;i<10;i++){let n=0;while(outAt<out.length){p.msg('handleDownhillMessage',f,out[outAt++]);n++}while(inAt<events.length){const e=events[inAt++];if(e.frame===f){msg(e.m);n++}}if(!n)return}throw Error('message pump busy')}
 p.msg('handleDownhillMessage',f,{type:'sundance-run-ready'});pump();assert.equal(cr('initialized'),true);cr('start();if(segment.id!=="bishop-bowl")travelTo("bishop-bowl");last='+t);pump();
 assert.equal(cr('segment.id'),'bishop-bowl');const id=r('downhillSession.id');return {f,id,cr,pump,out,ticks:n=>{for(let i=0;i<n;i++){t+=16;hostTime+=16;cr('loop('+t+')');pump()}},message:m=>p.msg('handleDownhillMessage',f,{runId:id,...m})}
}
function choose(r,label){while(r('dialogueMore()'))r('select()');r('cursor=responses.findIndex(x=>x.label==='+JSON.stringify(label)+');if(cursor<0)throw Error("missing choice");revealUntil=0;select()')}
function tap(r,d,k){r('gameFontsReady=true;setHeld("revisit-"+'+JSON.stringify(k)+','+JSON.stringify(k)+');release("revisit-"+'+JSON.stringify(k)+')');d.pump()}
function stageNear(d,offset){d.cr('run.y=rjPosition().y+('+offset+');run.x=center(run.y);run.speed=25;run.vx=0;run.crash=0;run.hop=null;run.forwardHop=null');}
function hopBack(r,d){let n=0;while(!d.cr('paused')&&n++<15){tap(r,d,'u');assert.ok(d.cr('run.hop'),'actual host Up tap launches uphill hop');d.ticks(24)}assert.ok(d.cr('paused'),'returned to RJ');assert.equal(r('screen'),'choice')}

for(const host of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
 cache.clear();hostTime=1000;let p=hostBoot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');coins=10;equipped.board=true;equipped.bindings=true;equipped.boots=true;equipped.jacket=true;equipped.blackpants=true;k2Noticed=true;saveGear();enter('schoolApproach',278,162);purchased.avalanche_pack_kit=true;saveProgress()");
 let d=slope(p);stageNear(d,-3);
 // Begin rapidly tapping while still riding, then continue blindly as the
 // actual downhill iframe reaches RJ and raises its parent encounter.
 for(let i=0;i<30;i++){tap(r,d,i%2?'b':'a');d.ticks(4)}
 assert.equal(r('screen'),'choice','rapid A/B must not skip RJ encounter');
 assert.equal(r('rjQuestAccepted'),false,'rapid A/B cannot silently accept');
 assert.equal(d.cr('paused'),true);assert.equal(r("responses[cursor].label"),'I’ll help you.','default choice is help');
 // Once the hands stop, a deliberate B remains a valid choice to leave.
 hostTime+=420;tap(r,d,'b');assert.equal(r('dialogue[0]'),'Leave RJ for now?');assert.equal(r('responses[cursor].label'),'Keep helping RJ');choose(r,'Leave RJ');d.pump();assert.equal(r('screen'),'downhill');assert.equal(r('rjQuestAccepted'),false);
 hopBack(r,d);
 // A slow A/B-only mash can alternate into/out of the leave confirmation, but never selects Leave RJ.
 hostTime+=420;tap(r,d,'b');assert.equal(r('dialogue[0]'),'Leave RJ for now?');hostTime+=420;tap(r,d,'a');assert.equal(r('responses[cursor].label'),'I’ll help you.');
 // Start a deliberate help and keep mashing into the kit prompt.
 hostTime+=420;r('revealUntil=0');tap(r,d,'a');assert.equal(r('rjQuestAccepted'),true);
 for(let i=0;i<18;i++){hostTime+=60;tap(r,d,i%2?'b':'a')}
 assert.equal(r('screen'),'choice','rapid A/B must not skip the kit prompt');
 assert.equal(r("responses[cursor].label"),'I have one');
 hostTime+=420;r('revealUntil=0');tap(r,d,'a');assert.equal(r('screen'),'rj-rescue');const child=frames.at(-1);p.msg('handleRJMessage',child,{type:'sundance-rj-ready'});
 const session=r('rjSession.session');
 const inputs=()=>events.filter(e=>e.frame===child&&e.m.type==='sundance-rj-key'&&e.m.down===true);
 const before=inputs().length;
 for(let i=0;i<18;i++){hostTime+=60;tap(r,d,i%2?'b':'a')}
 assert.equal(inputs().length,before,'queued mash must not reach rescue intro or dig');
 hostTime+=420;tap(r,d,'a');assert.equal(inputs().length,before+1);assert.equal(inputs().at(-1).m.key,'a','deliberate rescue start still forwarded');
 p.msg('handleRJMessage',child,{type:'sundance-rj-complete',session,outcome:'rescued'});assert.equal(r('rjState'),2);assert.equal(r('coins'),12);p.msg('handleRJMessage',child,{type:'sundance-rj-complete',session,outcome:'rescued'});assert.equal(r('coins'),12);
 console.log('PASS '+host+' actual child-to-parent approach and rapid A/B, intentional back, kit prompt, rescue intro and one reward');
}
