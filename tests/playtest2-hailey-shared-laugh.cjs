const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const effects=[],listeners={};const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem();overlay.querySelector=k=>{if(k!=='.dialogue p')return null;const p=overlay.innerHTML?.match(/class="panel dialogue[^"]*"[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/);return p?{textContent:p[1].replace(/<[^>]*>/g,'')}:null};const probeText={offsetHeight:20,scrollWidth:200,clientWidth:200},probeBox={classList:{toggle:noop},firstElementChild:probeText},screenEl={clientWidth:302,appendChild:noop};const elements=new Map(),document={body:{append:noop},querySelector:k=>k==='.screen'?screenEl:k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:()=>({...elem(),firstElementChild:probeBox}),getElementById:elem,addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn)};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({getComputedStyle:()=>({lineHeight:'20px'}),window:{SundanceAudio:{effect:id=>(effects.push(id),true),stopMurmur:()=>effects.push('stop-murmur'),preloadEffect:id=>effects.push('preload:'+id),stopEffect:id=>effects.push('stop:'+id)},addEventListener:noop},document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {effects,hide(){document.hidden=true;for(const fn of listeners.visibilitychange||[])fn()},show(){document.hidden=false;for(const fn of listeners.visibilitychange||[])fn()},run:s=>{time+=100;return vm.runInContext(s,ctx)},frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}






for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();const p=boot(host),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');k2Noticed=true;equipped.jacket=equipped.blackpants=true;saveGear();coins=30;enter('owlInterior',63,96);player.facing='u';close();saveProgress()");
 assert.equal(r("nearest().type"),'hailey');
 function talk(){r("close();select();renderOverlay()")}
 function begin(){for(let i=0;i<16&&r("screen==='dialog'");i++)r('revealUntil=0;select()');assert.equal(r('screen'),'hailey')}
 const count=id=>p.effects.filter(x=>x===id).length;
 // Pending but not yet active: normal pre-existing lineup interaction, no new laugh branch.
 r("foundItems.haileyCookiePending=30000;baileysUntil=0");talk();
 assert.match(r("dialogue.join(' ')"),/lineup/i);assert.doesNotMatch(r("dialogue.join(' ')"),/Huhuhuh/);r("back()");
 // Active effect, before a first completed visit: no quest or cookie mutation.
 r("baileysUntil=Number.MAX_SAFE_INTEGER;delete foundItems.haileyCookiePending;lastFx.clear()");p.effects.length=0;talk();
 assert.match(r("dialogue.join(' ')"),/Hailey: Hehehehehe/);assert.match(r("dialogue.join(' ')"),/Blake: Huhuhuhuhuh/);assert.doesNotMatch(r("dialogue.join(' ')"),/You feeling okay\?/,'Hailey shared laugh replaces generic hindrance remark');
 assert.ok(p.effects.includes('preload:hailey-shared-laugh')&&p.effects.includes('preload:blake-laugh'));
 assert.equal(count('hailey-shared-laugh'),0);r('back()');assert.equal(count('hailey-shared-laugh'),0);assert.equal(count('blake-laugh'),0);
 r('lastFx.clear()');p.effects.length=0;talk();
 // Capture callback deliberately to challenge double-dispatch, including after finish.
 r("var oldShared=dialogueNext");begin();assert.equal(r('haileyAnimation.shared'),true);
 assert.equal(count('hailey-shared-laugh'),1);assert.equal(count('blake-laugh'),0);
 r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY-1)");assert.equal(count('blake-laugh'),0);
 r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY);advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY+300)");
 assert.equal(count('blake-laugh'),1);assert.equal(count('hailey-bong-rip'),0);r('oldShared()');
 assert.equal(count('hailey-shared-laugh'),1);r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_TOTAL);oldShared()");
 assert.equal(r('screen'),'world');assert.equal(count('hailey-shared-laugh'),1);assert.equal(count('blake-laugh'),1);
 assert.equal(r('foundItems.haileyVisits'),undefined);assert.equal(r('food.hailey_cookie'),undefined);assert.equal(r('coins'),30);assert.ok(r('woozy()'));
 assert.ok(p.effects.includes('stop:hailey-shared-laugh')&&p.effects.includes('stop:blake-laugh'));
 // Slow/background frame skips late second voice, and B cancels both.
 r('lastFx.clear()');p.effects.length=0;talk();begin();r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_TOTAL+1000)");
 assert.equal(count('blake-laugh'),0);assert.equal(r('screen'),'world');
 r('lastFx.clear()');p.effects.length=0;talk();begin();r('back()');
 assert.equal(count('blake-laugh'),0);assert.equal(r('haileyAnimation'),null);assert.ok(p.effects.includes('stop:blake-laugh'));
 r('lastFx.clear()');p.effects.length=0;talk();begin();p.hide();assert.equal(r('haileyAnimation'),null);assert.equal(r('screen'),'world');p.show();assert.equal(count('blake-laugh'),0);
 // No catch-up playback after long frame, menu and scene change cancel both voices.
 r('lastFx.clear()');p.effects.length=0;talk();begin();r("advanceHailey(haileyAnimation.at+800)");
 assert.equal(count('blake-laugh'),0);r("back()");
 r('lastFx.clear()');p.effects.length=0;talk();begin();r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY);openMenu()");
 assert.equal(r('haileyAnimation'),null);assert.equal(r('screen'),'menu');assert.equal(count('blake-laugh'),1);
 assert.ok(p.effects.includes('stop:hailey-shared-laugh')&&p.effects.includes('stop:blake-laugh'));
 r('lastFx.clear()');p.effects.length=0;talk();begin();r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY);enter('schoolApproach',110,150)");
 assert.equal(r('haileyAnimation'),null);assert.ok(p.effects.includes('stop:hailey-shared-laugh')&&p.effects.includes('stop:blake-laugh'));
 r("enter('owlInterior',63,96);player.facing='u';close()");
 // Active player with an already-held cookie retains it and visits after shared joke.
 r("foundItems.haileyVisits=2;food.hailey_cookie=1;lastFx.clear()");p.effects.length=0;talk();begin();r("advanceHailey(haileyAnimation.at+HAILEY_SHARED_DELAY);advanceHailey(haileyAnimation.at+HAILEY_SHARED_TOTAL)");
 assert.equal(r('food.hailey_cookie'),1);assert.equal(r('foundItems.haileyVisits'),2);assert.equal(r('woozy()'),true);
 // Coffee actually clears the state. Repeat-cookie offer remains normal and cannot award twice.
 r("food.deli_coffee=1;snackOffer(inventory().find(i=>i.id==='deli_coffee'));responses[0].action();close()");
 assert.equal(r('woozy()'),false);r('delete food.hailey_cookie');talk();assert.match(r("dialogue.join(' ')"),/Back for another/);
 assert.equal(r("responses.find(q=>q.label==='Yes, thanks.').action()"),true);
 assert.equal(r('food.hailey_cookie'),1);assert.equal(r('haileyRepeatCookie()'),false);
 assert.equal(r('foundItems.haileyVisits'),2);assert.equal(r('coins'),30);
 console.log('PASS',host,'active-only named lines, distinct staggered laugh cues, no double/catch-up/hidden or cancelled replay, no cookie/quest/economy side effect; coffee restores existing repeat offer');
}
