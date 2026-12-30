const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

// Staged prerequisite fixtures, not a new earned playthrough. All audited decisions use
// the actual keyboard handlers, normal world actors, and dialogue selection.
let p,r;
function key(k){r('onkeydown({key:'+JSON.stringify(k)+',preventDefault(){}});onkeyup({key:'+JSON.stringify(k)+'})')}
function finish(){for(let i=0;i<50&&r("['dialog','choice'].includes(screen)");i++)key('Escape');assert.equal(r('screen'),'world')}
function labels(){return Array.from(r('responses.map(q=>q.label)'))}
function choose(label){for(let i=0;i<50&&(!r("screen==='choice'")||r('dialogueMore()'));i++){assert.ok(r("['dialog','choice'].includes(screen)"),'Unexpected screen: '+r('screen'));key('Enter')}
 assert.equal(r('screen'),'choice');if(r('performance.now()<revealUntil'))key('Enter');
 assert.ok(labels().includes(label),'missing '+label+' in '+labels().join(' | '));const i=labels().indexOf(label);
 for(let n=0;n<50&&r('cursor')!==i;n++)key(r('cursor')>i?'ArrowUp':'ArrowDown');
 assert.equal(r('cursor'),i);key('Enter')}
function openFixture(host,area,x,y,setup){cache.clear();p=boot(host);r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;equipped.jacket=equipped.blackpants=equipped.boots=true;k2Noticed=true;saveGear();coins=17;"+setup+";enter("+JSON.stringify(area)+","+x+","+y+");saveProgress();saveLocation()");
}
function reload(host){p=boot(host==='new-game.html'?'index.html':host);r=p.run;r("gameFontsReady=true;document.querySelector('.screen').clientWidth=300;dialogueMeasure=()=>()=>true;restoreLocation();close()")}
for(const host of (process.argv[2]?[process.argv[2]]:['index.html','new-game.html','sprite-repair-v14.html'])){
 // The saved state is the legitimate state emitted by the older celebratory outing.
 openFixture(host,'schoolApproach',150,180,"kelsieQuest={stage:4,snow:['no-excuse','snow-stake'],groom:['no-excuse','snow-stake']};kelsieOuting=1");
 if(host!=='new-game.html')reload(host);assert.equal(r('kelsieOuting'),1);
 assert.equal(r('area'),'schoolApproach');console.log(host,'legacy spawn',r('JSON.stringify([player,valid(player.x,player.y),kelsieFollowerEntities([]),nearest()?.type])'));
 // Walk two steps then turn towards the companion (not calling talk/nearest for dispatch).
 key('ArrowUp');key('ArrowUp');key('ArrowDown');
 console.log(host,'facing follower',r('JSON.stringify([player,kelsieFollower,nearest()?.type])'));
 key('Enter');console.log(host,'after A',r('screen'),labels());
 assert.ok(r("['dialog','choice'].includes(screen)"),host+' visible legacy follower not interactable');
 choose('Keep riding');assert.equal(r('kelsieOuting'),1);assert.equal(r('screen'),'world');key('Enter');
 choose('Stop riding together');finish();assert.equal(r('kelsieOuting'),4);assert.equal(r('coins'),17);
 reload(host);assert.equal(r('kelsieOuting'),4);assert.equal(r('coins'),17);assert.equal(r('kelsieIsFollowing()'),false);assert.equal(r('crewGates.kelsie()'),true);
 console.log('PASS',host,'legacy Kelsie keep/cancel/reload with original rewards and recruitment gate preserved');
}

if(process.argv[2])process.exit(0);

// Current outing flow: sorted rentals are an explicit prerequisite fixture.
// Decline the route, choose Jamie's, stop, and choose Junior's on revisiting Jake's.
// Reopening and all changes to the quest are normal inputs.
openFixture('index.html','jakesUpper',166,168,"calebShift=3");
console.log('Caleb actor',r('JSON.stringify([player, nearest()?.type,entities.filter(e=>e.type==="caleb")])'));
key('ArrowLeft');key('Enter');choose('Ride together');choose('Maybe later.');finish();
assert.equal(r('calebRide'),null);assert.equal(r('coins'),17);
key('Enter');choose('Ride together');choose('Jamie’s');finish();
assert.equal(r('calebRide.trail'),'jamies');assert.equal(r('calebRide.phase'),'following');
reload('index.html');assert.equal(r('calebRide.trail'),'jamies');assert.equal(r('calebRide.phase'),'following');
key('ArrowRight');key('ArrowLeft');key('Enter');choose('Stop riding together');finish();
assert.equal(r('calebRide'),null);assert.equal(r('foundItems.calebRideStopped'),true);
assert.equal(r('foundItems.calebHelicopterTaught'),undefined);
reload('index.html');assert.equal(r('calebRide'),null);
key('ArrowLeft');key('Enter');choose('Ride together');choose('Junior’s');finish();
assert.equal(r('calebRide.trail'),'juniors');assert.equal(r('calebRide.phase'),'following');
assert.equal(r('foundItems.calebRideStopped'),undefined);assert.equal(r('coins'),17);assert.equal(r("downhillProgress.learned.includes('helicopter')"),false);
console.log('PASS index actual Caleb choices: decline, accept Jamie’s, reload, dismiss, reload, choose Junior’s; no early Helicopter or new coins.');
// Current Kelsie: completed grooming, optional Loose Boot not yet won.
// She must be recruitable without awarding Tripod or moving her to the locker.
openFixture('index.html','jakesLower',254,202,"kelsieQuest={stage:4,snow:['no-excuse','snow-stake'],groom:['no-excuse','snow-stake']}");
console.log('Current Kelsie',r('JSON.stringify([player,nearest()?.type,kelsieQuestEntities([])])'));
key('ArrowRight');key('Enter');choose('Ride together');finish();
assert.ok(r("crewIds().includes('kelsie')"));assert.equal(r('foundItems.looseBootWon'),undefined);
assert.equal(r("downhillProgress.learned.includes('tripod')"),false);
reload('index.html');assert.ok(r("crewIds().includes('kelsie')"));
key('ArrowRight');console.log('Rejoined target',r('JSON.stringify([player,nearest()])'));
key('Enter');choose('Stop riding together');finish();
assert.ok(!r("crewIds().includes('kelsie')"));assert.equal(r('coins'),17);assert.equal(r('kelsieQuest.stage'),4);
key('Enter');choose('Ride together');finish();assert.ok(r("crewIds().includes('kelsie')"));
assert.equal(r('coins'),17);assert.equal(r("downhillProgress.learned.includes('tripod')"),false);
console.log('PASS current Kelsie optional recruitment/dismissal/re-invitation through NPC choices preserves grooming and does not unlock Tripod');

// The follower must not take A away from the Van when standing in its reach.
openFixture('index.html','ticketApproach',234,160,"kelsieOuting=1");
key('ArrowRight');key('Enter');
assert.ok(labels().includes('Search')&&labels().includes('Get Ready'));
finish();assert.equal(r('kelsieOuting'),1);assert.equal(r('coins'),17);
console.log('PASS nearby Van interaction retains priority over scripted follower');
