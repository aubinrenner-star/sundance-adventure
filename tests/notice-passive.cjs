const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let clock=1000,callbacks=[];const noop=()=>{},cache=new Map(),nodes=new Map(),c2d=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function node(){const cls=new Set();return {style:{},classList:{toggle:(k,v)=>v?cls.add(k):cls.delete(k),contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)},hidden:true,innerHTML:'',getContext:()=>c2d,toDataURL:()=>'',querySelector:()=>null,querySelectorAll:()=>[],append:noop,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}}
const document={querySelector:k=>nodes.get(k)||nodes.set(k,node()).get(k),querySelectorAll:()=>[],createElement:node,getElementById:node,addEventListener:noop};
const ctx=vm.createContext({document,window:{addEventListener:noop},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>clock},setInterval:fn=>callbacks.push(fn),console});
cache.set('sundance-fun-facts-v1','["legacy fact already shown"]');
vm.runInContext(source,ctx);const run=s=>vm.runInContext(s,ctx);
const notice=nodes.get('.pickup-toast');
function press(k){run("setHeld('qa',"+JSON.stringify(k)+");release('qa')")}
// All playable entry points and offline cache exclude the retired ambient feature.
assert.ok(!fs.existsSync('dist/assets/fun-facts.js'));
for(const name of fs.readdirSync('dist').filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync('dist/'+name,'utf8');
 assert.doesNotMatch(html,/fun-facts\.js|SundanceFunFacts|thought-cloud-body|thoughtNotice|A Continue · D-pad Explore/,name);
}
assert.doesNotMatch(fs.readFileSync('dist/sw.js','utf8'),/fun-facts\.js/);
assert.equal(run('typeof SundanceFunFacts'),'undefined');
run("gotReady=true;saveWritesPaused=false;gameFontsReady=true;Math.random=()=>0;Date.now=()=>10000000");
assert.equal(callbacks.length,0,'ambient idle timer no longer registered');
// Repeated idle ticks in all previously eligible locations cannot queue a fact,
// even when RNG forces the old feature's success probability.
for(const spot of ['chair','owlInterior','raySummit','redsSummit','landmarks','ticketApproach','schoolApproach','cafe','bearclawDeck']){
 if(!run('!!scenes['+JSON.stringify(spot)+']'))continue;
 run("area="+JSON.stringify(spot)+";rideMode='ray';screen='world';activeNotice=null;notices.length=0;noticeHistory.length=0");
 for(let i=0;i<15;i++){clock+=1000;callbacks.forEach(fn=>fn());run('renderNotice(performance.now())')}
 assert.ok(run('!activeNotice&&!notices.length&&!noticeHistory.length'),spot+' idle');
}
assert.equal(cache.get('sundance-fun-facts-v1'),'["legacy fact already shown"]','legacy key left untouched');
// Actual scripted character dialogue remains intact.
assert.match(run('sneakLine()'),/Blake \(thinking\):/);
// Normal quest/item notices remain passive, timed and available in the log.
run("enter('ticketApproach',PARKING_SPAWN.x,PARKING_SPAWN.y);close();notices.length=0;noticeHistory.length=0;activeNotice=null;renderNotice(performance.now());queueNotice('New Quest: Report to Ski School','Reward: 1 coin','q-clipboard');queueNotice('Granola Bar added to Bag','','granola_bar');renderNotice(performance.now())");
assert.equal(notice.hidden,false);assert.doesNotMatch(notice.innerHTML,/New Quest/);assert.match(notice.innerHTML,/Report to Ski School/);assert.ok(run('noticeUntil')>clock);
assert.match(run('noticeHTML(activeNotice,true)'),/Reward: 1 coin/);
press('b');assert.equal(run('activeNotice.title'),'New Quest: Report to Ski School');press('r');assert.equal(run('activeNotice.title'),'New Quest: Report to Ski School');
press('m');assert.equal(run('screen'),'menu');assert.equal(notice.hidden,true);assert.ok(run('notices.some(n=>n.title==="New Quest: Report to Ski School")'));
run('cursor=mainItems.indexOf("Notices")');press('a');assert.equal(run('screen'),'noticeLog');assert.match(nodes.get('.overlay').innerHTML,/Granola Bar added to Bag/);
press('r');assert.match(nodes.get('.overlay').innerHTML,/Reward: 1 coin/);
press('b');assert.equal(run('screen'),'menu');press('b');assert.equal(run('screen'),'world');assert.equal(run('noticeHistory.filter(n=>n.title==="New Quest: Report to Ski School").length'),1);
run("enter('schoolApproach',24,192);player.x=entities.find(e=>e.type==='kelly').x;player.y=entities.find(e=>e.type==='kelly').y+12");assert.ok(run('nearest()'));
press('a');assert.notEqual(run('screen'),'world','normal A still opens a nearby NPC first press');assert.equal(notice.hidden,true);
run("close();renderNotice(performance.now())");assert.equal(run('activeNotice.title'),'New Quest: Report to Ski School');clock=run('noticeUntil');run('renderNotice(performance.now())');assert.equal(run('activeNotice.title'),'Granola Bar added to Bag');assert.match(notice.innerHTML,/granola-snack-bar.png/);
// Transport/active gameplay and hidden tabs defer unread timed notices.
run("screen='terrain-park';renderNotice(performance.now())");assert.equal(notice.hidden,true);assert.equal(run('notices[0].title'),'Granola Bar added to Bag');
run("screen='world';pendingTravel={shuttle:true};renderNotice(performance.now())");assert.equal(notice.hidden,true);
run('pendingTravel=null;document.hidden=true;renderNotice(performance.now())');assert.equal(notice.hidden,true);run('document.hidden=false;renderNotice(performance.now())');assert.equal(notice.hidden,false);
// Bounded history, full details and scroll/touch controls stay intact.
run("activeNotice=null;notices.length=0;for(let i=0;i<50;i++)queueNotice('Receipt '+i,'Detailed text '+i,'coin');notices.length=0;openMenu();cursor=mainItems.indexOf('Notices');select();renderOverlay()");assert.equal(run('noticeHistory.length'),40);assert.match(nodes.get('.overlay').innerHTML,/Detailed text 49/);press('r');assert.equal(run('cursor'),1);assert.match(nodes.get('.overlay').innerHTML,/Detailed text 48/);
const over=nodes.get('.overlay'),card={scrollTop:0,clientHeight:60,scrollHeight:180};const oldQuery=over.querySelector;over.querySelector=sel=>sel==='.notice-card'?card:oldQuery(sel);
press('d');assert.ok(card.scrollTop>0);assert.equal(run('cursor'),1);press('u');assert.equal(card.scrollTop,0);over.querySelector=oldQuery;
assert.equal(run("mainItems.indexOf('Notices')"),run("mainItems.indexOf('Trick Log')")+1);
nodes.get('.overlay').onclick({target:{closest:s=>s==='[data-notice-step]'?{dataset:{noticeStep:'1'}}:null}});assert.equal(run('cursor'),2);press('b');assert.equal(run('screen'),'menu');assert.ok(!JSON.stringify([...cache]).includes('noticeHistory'));
console.log('PASS passive facts fully removed, all former worlds quiet, legacy key retained, scripted quest dialogue preserved, compact quest/item timed notices and normal controls/history');
