const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},cache=new Map(),nodes=new Map(),c2d=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function node(){const cls=new Set();return {style:{},classList:{toggle:(k,v)=>v?cls.add(k):cls.delete(k),contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)},hidden:true,innerHTML:'',getContext:()=>c2d,toDataURL:()=>'',querySelector:()=>null,querySelectorAll:()=>[],append:noop,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}}
const document={querySelector:k=>nodes.get(k)||nodes.set(k,node()).get(k),querySelectorAll:()=>[],createElement:node,getElementById:node,addEventListener:noop};
const ctx=vm.createContext({document,localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},console});
vm.runInContext(source,ctx);const run=s=>vm.runInContext(s,ctx);
const notice=nodes.get('.pickup-toast');
run("gotReady=true;enter('schoolApproach',24,192);close();notices.length=0;activeNotice=null");
run("queueNotice('New Quest: Psst… Parking Lot Surprise','Get a bottle at Owl Bar · From Rob','rob_whiskey');queueNotice('Quest Updated: Psst… Parking Lot Surprise','Meet Rob in the parking lot','rob_whiskey');queueNotice('Quest Completed: Cocoa Emergency','+1 Sun Dollar','sundollar');queueNotice('+2 coins','','coin')");
const start=1000;run('renderNotice('+start+')');const end=run('noticeUntil');assert.ok(end-start>=5200&&end-start<=7500);
assert.equal(notice.hidden,false);assert.match(notice.innerHTML,/Psst… Parking Lot Surprise/);assert.match(notice.innerHTML,/Get a bottle at Owl Bar/);assert.match(notice.innerHTML,/rob_whiskey/);
run('renderNotice(2700)');assert.match(notice.innerHTML,/New Quest:/);assert.equal(run('screen'),'world');
run('move(1,0,8)');assert.equal(run('player.x'),32,'quest toast does not block actual movement');
run('renderNotice('+ (end-1)+')');assert.match(notice.innerHTML,/New Quest:/);
run('renderNotice('+end+')');assert.match(notice.innerHTML,/Quest Updated:/);assert.equal(run('notices.length'),2);const updatedEnd=run('noticeUntil');assert.ok(updatedEnd-end>=5200);
run('openMenu();renderNotice('+(end+700)+')');assert.equal(notice.hidden,true);assert.equal(run('notices[0].title'),'Quest Updated: Psst… Parking Lot Surprise');
run('close();renderNotice('+(end+10000)+')');assert.match(notice.innerHTML,/Quest Updated:/);const resumedEnd=run('noticeUntil');assert.ok(resumedEnd-(end+10000)>=5200);
run('renderNotice('+resumedEnd+')');assert.match(notice.innerHTML,/Quest Completed: Cocoa Emergency/);assert.match(notice.innerHTML,/sundollar\.png/);assert.match(notice.innerHTML,/\+1/);const completionEnd=run('noticeUntil');assert.ok(completionEnd-resumedEnd>=5200);
run('renderNotice('+completionEnd+')');assert.match(notice.innerHTML,/\+2/);assert.match(notice.innerHTML,/coin\.png/);assert.equal(run('noticeUntil')-completionEnd,1680);run('renderNotice('+(completionEnd+1680)+')');assert.equal(notice.hidden,true);
assert.ok(run("noticeDuration({title:'Quest Completed: '+ 'x'.repeat(350),detail:''})")<=7500);
// Existing RJ overlay special handling is retained: the player explicitly
// resumes the run to dismiss the banner, but otherwise gets the longer timer.
run("queueNotice('New Quest: Dig RJ out','Avalanche kit','avalanche_pack_kit');downhillSession={paused:true};screen='choice';renderNotice(90000)");
assert.equal(notice.hidden,false);assert.equal(notice.classList.contains('rj-notice'),true);assert.ok(run('noticeUntil')>=95200);
run("renderNotice(94000)");assert.equal(notice.hidden,false);assert.match(notice.innerHTML,/Dig RJ out/);
run("screen='downhill';renderNotice(94500)");assert.equal(notice.hidden,true);assert.equal(run('notices.length'),0);
run("downhillSession=null;close();renderNotice(96000)");assert.equal(notice.hidden,true);assert.equal(notice.classList.contains('rj-notice'),false);
const html=fs.readFileSync('dist/index.html','utf8');assert.match(html,/\.pickup-toast\{[^}]*top:8px;left:8px;right:8px;[^}]*pointer-events:none/);assert.match(html,/\.pickup-toast>div\{min-width:0;overflow-wrap:anywhere\}/);
console.log('PASS readable 5.2–7.5s quest notices, unchanged pickup timer and icon, true movement during banner, ordered queue, menu pause/restart, RJ pause timing and edge wrapping.');
