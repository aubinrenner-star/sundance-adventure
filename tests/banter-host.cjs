const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87','rentals','caleb-quest','banter','kenzie-quest','tom-quest','kasey-quest'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
let failProgress=false;const cache=new Map(),origin='https://game.local',frames=[],events=[],noop=()=>{},ctxCanvas=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(tag){const classes=new Set();let el={style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>ctxCanvas,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true};if(tag==='iframe'){el.contentWindow={postMessage:(m,o)=>{assert.equal(o,origin);events.push({frame:el,m})}};el.remove=()=>el.removed=true;frames.push(el)}return el}
function boot(){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},document:doc,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>{if(failProgress&&k==='sundance-v10-progress')throw Error('Test storage full');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin,search:'',pathname:'/index.html'},console});vm.runInContext(source,c);if(process.env.PAGED)vm.runInContext("document.querySelector('.screen').clientWidth=300;gameFontsReady=true;dialogueMeasure=()=>text=>{let lines=1,n=0;for(const word of text.split(/\\s+/)){if(n+word.length+1>28){lines++;n=word.length}else n+=word.length+1}return lines<=2}",c);return {run:s=>vm.runInContext(s,c),msg:(fn,frame,data,o=origin)=>{c.evt={source:frame?.contentWindow,origin:o,data};vm.runInContext(fn+'(evt)',c)}}}



let p=boot(),r=p.run;
r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=true;equipped.blackpants=true;saveGear();coins=37;saveProgress();enter('flatheadLower',229,116);close()");
let balance=r('coins');
r("mountainLiftTalk('flathead',true)");
assert.match(r('dialogue[0]'),/jacket/);assert.equal(r('responses.length'),3);
r("responses[0].action()");
for(let i=0;i<20&&r("screen==='dialog'");i++)r("select()");
assert.equal(r("responses.some(x=>x.label==='Board lift')"),true);
assert.match(r("dialogue.join(' ')"),/Sunnyside/);
assert.equal(r('coins'),balance);
assert.ok(r("foundItems.banter.seen.jacket"));
r("close();mountainLiftTalk('flathead',true)");
assert.ok(r("responses.some(x=>x.label==='Board lift')"),'cooldown prevents repeated interruption');
r("close();playSeconds+=241;mountainLiftTalk('flathead',true)");
assert.notEqual(r("dialogue[0]"),'Liftie: That jacket still going, huh?');
assert.equal(r('coins'),balance);
r("close();foundItems.banter=true;banterMemory()");
assert.equal(r("typeof foundItems.banter.seen"),'object');
r("close();crewTalkLines('tom',['tom','brett'])");
assert.match(r("crewTalkLines('tom',['tom','brett']).join(' ')"),/Tom: Me/);
r("saveProgress()");
p=boot();r=p.run;assert.ok(r("foundItems.banter.n['crew:tom']===2"));
r("close();enter('smoInterior',96,96);coins=20");
assert.equal(r("rentalRent('cruiser','ski')"),'ok');
assert.equal(r("rental.package"),'cruiser');assert.equal(r("rentalReturn()"),true);
console.log('PASS actual Flathead banter then original lift menu; cooldown, persistence, corrupt save recovery, paired crew exchange, and rental still works');
// New summit attendants are visible and interactable without initiating a chair ride or a quest.
for(const hub of ['raySummit','redsSummit']){r("enter('"+hub+"',184,120);close()");assert.ok(r("!entities.some(e=>e.type==='summitLiftie')"),hub+' has no map terminal attendant')}
for(const [hub,expected] of [['jakesUpper','keep this spot clear'],['flatheadUpper','HOW GOOD']]){
 r("close();enter('"+hub+"',184,120);close();var attendant=entities.find(e=>e.type==='summitLiftie');player.x=attendant.x;player.y=attendant.y+15;player.facing='u'");
 assert.ok(r("attendant&&valid(attendant.x,attendant.y)"),hub+' valid position');
 assert.equal(r("nearest()?.type"),'summitLiftie',hub+' interaction');
 r("select()");
 assert.ok(r("dialogue.join(' ')").includes(expected),hub);
 assert.equal(r('area'),hub);
 assert.equal(r("responses.length"),0);
 assert.equal(r("foundItems.liftOps?.stage||0"),0);
}
console.log('PASS two walkable summit lifties talk without moving Blake or opening a boarding quest');
