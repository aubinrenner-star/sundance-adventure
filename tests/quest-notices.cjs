const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},cache=new Map(),nodes=new Map(),c2d=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function node(){const cls=new Set();return {style:{},classList:{toggle:(k,v)=>v?cls.add(k):cls.delete(k),contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)},hidden:true,innerHTML:'',getContext:()=>c2d,toDataURL:()=>'',querySelector:()=>null,querySelectorAll:()=>[],append:noop,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}}
const document={querySelector:k=>nodes.get(k)||nodes.set(k,node()).get(k),querySelectorAll:()=>[],createElement:node,getElementById:node,addEventListener:noop};
const ctx=vm.createContext({document,window:{addEventListener:noop},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},console});
vm.runInContext(source,ctx);const run=s=>vm.runInContext(s,ctx);
const notice=nodes.get('.pickup-toast');
run("gotReady=true;enter('schoolApproach',24,192);close();notices.length=0;activeNotice=null");
run("queueNotice('New Quest: Psst… Parking Lot Surprise','Get a bottle at Owl Bar · From Rob','rob_whiskey');queueNotice('Quest Updated: Psst… Parking Lot Surprise','Meet Rob in the parking lot','rob_whiskey');queueNotice('Quest Completed: Cocoa Emergency','+1 Sun Dollar','sundollar');queueNotice('+2 coins','','coin')");

const start=1000;run('renderNotice('+start+')');let end=run('noticeUntil');assert.ok(end-start>=4500);
assert.equal(notice.hidden,false);assert.match(notice.innerHTML,/Rob’s surprise/);assert.doesNotMatch(notice.innerHTML,/New Quest/);assert.match(run("noticeHTML(activeNotice,true)"),/New Quest/);assert.doesNotMatch(notice.innerHTML,/Get a bottle/);assert.match(run("noticeHTML(activeNotice,true)"),/Get a bottle/);assert.match(notice.innerHTML,/rob_whiskey/);
run('move(1,0,8)');assert.equal(run('player.x'),32);run('renderNotice('+(end-1)+')');assert.match(notice.innerHTML,/Rob’s surprise/);
run('renderNotice('+end+')');assert.match(notice.innerHTML,/Quest Updated/);assert.match(run("noticeHTML(activeNotice,true)"),/Meet Rob in the parking lot/);assert.equal(run('notices.length'),2);let updatedEnd=run('noticeUntil');assert.ok(updatedEnd-end>=4500);
run('openMenu();renderNotice('+(end+1)+')');assert.equal(notice.hidden,true);assert.equal(run('notices[0].title'),'Quest Updated: Psst… Parking Lot Surprise');
run('close();renderNotice(26000)');assert.match(notice.innerHTML,/Quest Updated/);assert.match(run("noticeHTML(activeNotice,true)"),/Meet Rob in the parking lot/);assert.equal(run('noticeUntil')-26000,updatedEnd-end);
run('renderNotice(noticeUntil)');assert.match(notice.innerHTML,/Quest Completed!/);assert.match(notice.innerHTML,/Cocoa Emergency/);assert.match(run("noticeHTML(activeNotice,true)"),/\+1/);
run('renderNotice(noticeUntil)');assert.match(notice.innerHTML,/\+2/);assert.equal(run('noticeDuration(activeNotice)'),2700);run('renderNotice(noticeUntil)');assert.equal(notice.hidden,true);
run("queueNotice('New Quest: Dig RJ out','Avalanche kit','avalanche_pack_kit');downhillSession={paused:true};screen='choice';renderNotice(90000)");assert.equal(notice.hidden,false);assert.equal(notice.classList.contains('rj-notice'),true);assert.ok(run('noticeUntil')-90000>=4500);run('renderNotice(92000)');assert.match(notice.innerHTML,/Dig RJ out/);run("screen='downhill';renderNotice(92500)");assert.equal(notice.hidden,true);assert.equal(run('notices.length'),0);run("downhillSession=null;close();renderNotice(96000)");assert.equal(notice.classList.contains('rj-notice'),false);
console.log('PASS compact quest status, full history detail/reward, readable timing, pickup timer, movement, ordered queue, menu interruption, RJ overlay');
