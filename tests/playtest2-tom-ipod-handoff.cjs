const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const prefix=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','gear-catalog','kenzie-quest','tom-quest','banter'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n';
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
function boot(host,cache=new Map(),failure={on:false}){
 const noop=()=>{},g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){return {style:{},classList:{add:noop,remove:noop,contains:()=>false,toggle:noop},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const elements=new Map(),document={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const stopped=[];
 const ctx=vm.createContext({document,window:{addEventListener:noop,SundanceAudio:{stopIpod:()=>stopped.push(true)}},localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(failure.on&&k==='sundance-v10-progress'){if(failure.pass>0)failure.pass--;else throw Error('storage full');}cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},console});
 vm.runInContext(prefix+fs.readFileSync('dist/'+host,'utf8').split('<script>').at(-1).split('</script>')[0],ctx);
 return {r:s=>vm.runInContext(s,ctx),cache,failure,stopped};
}
const j=(r,s)=>JSON.parse(r('JSON.stringify('+s+')'));
const tap=r=>r('revealUntil=0;select()');
const pages=(r)=>{
 const said=[];
 for(let i=0;i<24&&r("screen==='dialog'||screen==='choice'");i++){
  said.push(r("dialogue.join(' ')"));
  if(r("screen==='choice'&&!dialogueMore()"))break;
  tap(r);
 }
 return said.join(' ');
};
function pick(r,label){
 const before=pages(r);
 const i=j(r,'responses.map(q=>q.label)').indexOf(label);
 assert.equal(r('screen'),'choice',label);
 assert.ok(i>=0,label+' not offered: '+before);
 r('cursor='+i);tap(r);return before;
}
const borrowedNotices=r=>r("noticeHistory.filter(n=>n.title==='Quest Updated: Lost iPod'&&n.detail==='Borrowed iPod').length");
const has=r=>r('ownsIpod()');
function setup(r){r("gotReady=true;saveFlag('sundance-v10-ready');enter('raySummit',282,122);close();equipped.jacket=equipped.blackpants=true;saveGear();saveProgress()")}
function nearTom(r,location){
 r("enter('"+location+"',184,120);close()");
 // Use real scene collision and targeting to place the regression fixture at a legal Tom-facing position.
 const found=r("(()=>{const e=tomWorldEntities(entities).find(e=>e.type==='tom');if(!e)return false;for(let y=e.y-15;y<=e.y+15;y++)for(let x=e.x-15;x<=e.x+15;x++){if(!valid(x,y))continue;player.x=x;player.y=y;player.facing=y<e.y?'d':y>e.y?'u':x<e.x?'r':'l';if(nearest()?.type==='tom')return true}return false})()");
 assert.ok(found,'Tom reachable at '+location);
}
for(const host of hosts){
 let p=boot(host),r=p.r;setup(r);
 // Standard order: no iPod until finding it, request first, then return to Tom.
 r('openMenu()');assert.ok(!r("mainItems.includes('iPod')"));r('close();tomReturn()');assert.equal(r('tomQuest.stage'),0);
 r('tomTalk()');pick(r,'Good to be back.');pick(r,'Yeah, sure.');assert.equal(r('tomQuest.stage'),1);pages(r);
 assert.equal(r('tomCollectIpod()'),true);assert.equal(r('tomCollectIpod()'),false);assert.ok(has(r));
 r('openMenu()');assert.ok(r("mainItems.includes('iPod')"));r('close();tomTalk()');
 pick(r,'Not yet.');pages(r);assert.equal(r('tomQuest.stage'),1);
 p.failure.on=true;r('tomTalk()');pick(r,'Found your iPod.');p.failure.on=false;
 assert.equal(r('tomQuest.stage'),1);assert.equal(borrowedNotices(r),0);assert.ok(has(r));r('close();tomTalk()');
 pick(r,'Found your iPod.');
 assert.equal(r('tomQuest.stage'),2);assert.equal(borrowedNotices(r),1);
 assert.equal(r('!!purchased.jib_saw'),false);assert.ok(!r("downhillProgress.learned.includes('indy')"));
 const text=pages(r);
 assert.match(text,/Thanks, man.*done up here.*night skiing.*keep it for now.*Look through some of the songs/s);
 assert.ok(has(r));assert.equal(r("inventory().filter(i=>i.id===ipodID).length"),1);assert.equal(r('ownsHeadphones()'),false);
 assert.match(r("inventory().find(i=>i.id===ipodID).desc"),/borrowed iPod/);
 pick(r,'Seriously? Thanks.');
 assert.match(pages(r),/one more run together.*I’ll go first/s);
 assert.ok(r("responses.some(q=>q.label==='Maybe later')"));
 pick(r,'Maybe later');pages(r);assert.equal(r('tomQuest.stage'),2);assert.equal(borrowedNotices(r),1);
 assert.equal(r('tomCollectIpod()'),false);r('close();tomReturn()');assert.equal(borrowedNotices(r),1);
 // Returning the optional loan before the race does not cause a duplicate award after the race.
 nearTom(r,'raySummit');p.failure.on=true;
 assert.equal(r('returnTomLoan()'),false);assert.ok(has(r));
 p.failure.on=false;r('close()');assert.equal(r('returnTomLoan()'),true);assert.equal(has(r),false);assert.equal(p.stopped.length,1);
 r('close();openMenu()');assert.ok(!r("mainItems.includes('iPod')"));r('close()');
 assert.equal(r('tomWin()'),true);assert.equal(r('tomWin()'),false);assert.equal(has(r),false,'race does not give the iPod back');
 assert.equal(r("inventory().filter(i=>i.id==='jib_saw').length"),1);assert.equal(borrowedNotices(r),1);
 r("tomFinishRace({frame:{remove(){}}},'won')");
 const reward=pages(r);assert.match(reward,/Rossignol Jib Saw/);assert.doesNotMatch(reward,/iPod|night skiing|Look through some of the songs/i);
 if(host!=='new-game.html'){
  r('saveGear();saveProgress()');p=boot(host,p.cache);r=p.r;assert.equal(r('tomQuest.stage'),3);assert.equal(has(r),false);
  nearTom(r,'schoolApproach');assert.equal(r('borrowTomLoan()'),true);assert.equal(r('borrowTomLoan()'),false);
  assert.equal(r("inventory().filter(i=>i.id===ipodID).length"),1);assert.equal(r('ownsHeadphones()'),false);
 }
 console.log('PASS',host,'normal request/found/return, both rollback paths, pre-race loan and one-time notice, no premature reward, no post-race re-award or headphones.');
 // Early find and old stage-0 saves take the same genuine NPC handoff; both thanks choices work.
 p=boot(host);r=p.r;setup(r);r('tomCollectIpod();tomTalk()');pick(r,'Good to be back.');pick(r,'Found your iPod.');
 assert.equal(r('tomQuest.stage'),2);assert.equal(borrowedNotices(r),1);assert.match(pages(r),/night skiing.*keep it for now.*songs/s);
 pick(r,'Nice. Appreciate it.');assert.match(pages(r),/one more run/);r('back()');assert.ok(has(r));assert.equal(borrowedNotices(r),1);
 if(host!=='new-game.html'){
  r('saveProgress()');p=boot(host,p.cache);r=p.r;assert.ok(has(r));assert.equal(r('tomQuest.stage'),2);
  r('tomTalk()');assert.match(pages(r),/Ready for that run/);assert.doesNotMatch(r("dialogue.join(' ')"),/night skiing/);assert.equal(borrowedNotices(r),0);
 }
 console.log('PASS',host,'early find, optional second response, close/reload resumes ride, no repeat loan notice.');
 if(host!=='new-game.html'){
  // An earlier save may contain a found iPod before Tom's quest was accepted.
  const legacy=new Map([['sundance-v10-ready','yes'],['sundance-v10-progress',JSON.stringify({coins:19,foundItems:{'found-ipod-classic':true},tomQuest:{stage:0,rode:false}})]]);
  p=boot(host,legacy);r=p.r;assert.equal(r('coins'),19);assert.ok(has(r));assert.equal(r('tomQuest.stage'),0);
  r('tomTalk()');pick(r,'Good to be back.');
  p.failure.on=true;p.failure.pass=1;pick(r,'Found your iPod.');p.failure.on=false;
  assert.equal(r('tomQuest.stage'),1,'accept saved but failed loan is retryable');assert.ok(has(r));assert.equal(borrowedNotices(r),0);
  r('close();tomTalk()');pick(r,'Found your iPod.');
  assert.equal(r('tomQuest.stage'),2);assert.equal(borrowedNotices(r),1);assert.ok(has(r));assert.equal(r('coins'),19);
 }
 // Actual Discman banter after the quest: both fallback and dialogue-sheet are used by picker.
 for(const response of ['Free remixes.','Classic.']){
  p=boot(host);r=p.r;r("tomQuest={stage:3,rode:true};foundItems.tomIndyTaught=true;tomTalk()");
  assert.match(pages(r),/Remember riding with a Discman.*Mine skipped on every bump/s);
  assert.equal(r("BANTER_CHATS.tom[0].lines.every((line,i)=>line===dialogueText('banter.chat.tom.tom-discman.line.'+(i+1)))"),true);
  assert.equal(r("BANTER_CHATS.tom[0].choices.every((q,i)=>q.label===dialogueText('banter.chat.tom.tom-discman.choice.'+(i+1))&&q.reply[0]===dialogueText('banter.chat.tom.tom-discman.reply.'+(i+1)+'.1'))"),true);
  pick(r,response);assert.match(r("dialogue.join(' ')"),response==='Classic.'?/Somebody gets it/:/Exactly, bro/);
 }
 console.log('PASS',host,'Discman branch and both replies, canonical dialogue/fallback synced.');
}
