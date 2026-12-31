const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>')[1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}

// Batch 8: Rollers, hike companions in the middle of their own outings, Snow Stake, Jake's slush, rider sizes and Baileys.
const r=boot().run,J=x=>JSON.parse(r('JSON.stringify('+x+')')),pick=l=>{const all=J('responses.map(q=>q.label)');assert.ok(all.includes(l),l+' in '+all);r('responses.find(q=>q.label==='+JSON.stringify(l)+').action()')};
const gear="gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;wornPass='pass';for(const k of ['board','bindings','boots','jacket','blackpants'])equipped[k]=true;";
r(gear+"enter('raySummit',212,152);close()");

// Rollers always comes out in the village: Rollers, Stampede, Lower Stampede, Ray's Run.
{const routes=J('SUNDANCE_TRAIL_ROUTES_V35');let n=0;
 for(const route of Object.values(routes)){const by=Object.fromEntries(route.segments.map(s=>[s.id,s]));if(!by.rollers)continue;n++;
  const seen=[];let s=by.rollers;while(s.next){assert.equal(s.fork,undefined,'no fork below Rollers');s=by[s.next];seen.push(s.id)}
  assert.deepEqual(seen,['stampede-low-link','lower-stampede','rays-run']);assert.equal(s.destination.area,'schoolApproach')}
 assert.ok(n>=4);
 r("enter('jakesUpper',200,120);close();launchDownhill('','maverick');downhillSession.started=true;downhillSession.segmentAt='rollers'");
 assert.equal(r('runExit(downhillSession).spot.area'),'schoolApproach','skipping from Rollers');
 const visited=['maverick-upper','rollers-approach','rollers','stampede-low-link','lower-stampede','rays-run'];
 assert.ok(r("bankDownhill({routeId:'maverick',score:0,coins:0,sunEligible:false,stats:{terminalId:'rays-run',visited:"+JSON.stringify(visited)+"}})"));r('leaveDownhill()');assert.equal(r('area'),'schoolApproach')}

// Quest companions wait at the bottom with their outing intact, through a reload and a cancelled hike.
const cases={
 brett:["brettQuest.phase='celebrate'",'brettIsFollowing()',()=>assert.equal(r('brettQuest.phase'),'celebrate')],
 kelsie:['kelsieQuest={...kelsieQuest,stage:4};kelsieOuting=2','kelsieIsFollowing()',()=>assert.equal(r('kelsieOuting'),2)],
 caleb:["calebShift=3;calebRide={trail:'jamies',phase:'following',finish:null}","calebRide.phase==='following'",()=>assert.equal(r('calebRide.trail'),'jamies')],
 ollie:['ollieWormStage=4;ollieChecked=true;ollieCompanion=true;foundItems.ollieShadowStage=2','ollieCompanion',()=>{assert.equal(r('foundItems.ollieShadowStage'),2);assert.equal(r('!!foundItems.ollieAtMom'),false)}]
};
const reset="delete foundItems.hikeMeet;foundItems.crewIds=[];brettQuest.phase='unoffered';kelsieOuting=0;calebRide=null;ollieCompanion=false;ollieWormStage=0;delete foundItems.ollieShadowStage;hikeSession=null;screen='world';close();enter('raySummit',212,152);close();";
for(const [id,[setup,following,kept]] of Object.entries(cases)){
 r(reset+setup);assert.equal(r(following),true,id+' follows');
 r('mandanHikeMenu()');assert.match(r('dialogue.join(" ")'),/meet you at the bottom/);pick('Stay together');assert.equal(r(following),true,id+' stays');
 r('mandanHikeMenu()');pick('Hike alone');assert.equal(r(following),false,id+' waits');assert.deepEqual(J('hikeWaiting()'),[id]);
 pick('Carry board');assert.equal(r('screen'),'hike',id);
 r("hikeSession.frame.contentWindow={postMessage(){}};handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-ready'}});hikeSession.started=true;handleHikeMessage({source:hikeSession.frame.contentWindow,origin:location.origin,data:{type:'sundance-hike-quit'}})");
 assert.equal(r('area'),'raySummit');assert.equal(r('valid(player.x,player.y)'),true);assert.equal(r(following),false,id+' still waits after a cancelled hike');
 const again=boot().run;assert.deepEqual(JSON.parse(again('JSON.stringify(hikeWaiting())')),[id],id+' survives reload');
 again("enter('redsBase',184,164);close()");assert.equal(again(following),true,id+' rejoins after reload');
 r("close();mandanHikeMenu()");assert.doesNotMatch(r('dialogue.join(" ")'),/meet you/,'asked once');
 r("close();enter('schoolApproach',344,105);close()");assert.equal(r(following),true,id+' rejoins');assert.equal(r('hikeWaiting().length'),0);kept();
 r("enter('ticketApproach',200,200);close()");assert.equal(r(following),true,id+' keeps following');
}
// Mixed group, an outing plus crew plus Cam. Dismissing one friend does not lose another.
r(reset+"camTripCompleted=true;camTrickTaught=true;tomQuest={...tomQuest,stage:3};foundItems.crewIds=['cam','tom'];brettQuest.phase='celebrate'");
r('mandanHikeMenu()');pick('Hike with Cam');assert.deepEqual(J('crewIds()'),['cam']);assert.deepEqual(J('hikeWaiting()').sort(),['brett','tom']);assert.equal(r("crewLeave('tom')"),true);assert.deepEqual(J('hikeWaiting()'),['brett']);
r("close();enter('midway',280,77);close()");assert.equal(r('brettIsFollowing()'),true);
// Ollie on the way to burn the worm.
r(reset+'ollieWormStage=3');assert.equal(r('ollieWalking()'),true);r('mandanHikeMenu()');pick('Hike alone');assert.equal(r('ollieWalking()'),false);r("close();enter('schoolApproach',344,105);close()");assert.equal(r('ollieWalking()'),true);
// A save that fails loses nobody.
{let full=false;const f=boot('index.html','',()=>full).run;f(reset+cases.caleb[0]);f('mandanHikeMenu()');full=true;f("responses.find(q=>q.label==='Hike alone').action()");full=false;assert.equal(f('calebRide.phase'),'following');assert.equal(f('hikeWaiting().length'),0)}

// Every hike stop is open ground with a way out.
r(reset);for(const [a,x,y] of [['mandan',120,128],['mandan',298,152],['mandanHikeBase',96,88],['raySummit',350,88]]){r("enter('"+a+"',"+x+","+y+");close()");assert.equal(r('valid('+x+','+y+')'),true);assert.equal(r('valid('+(x-24)+','+y+')'),true,a);assert.ok(r('valid('+x+','+(y-12)+')||valid('+x+','+(y+12)+')'),a)}

r("enter('mandan',298,152);close();player.facing='u'");assert.equal(r('nearest()?.name'),'Boot Hill','Blake lands facing the sign');

// A Cam trip saved at the old Boot Hill spot still finds its trail.
r(reset+"enter('mandan',298,152);close();camTourUnlocked=true;camGearQuestStarted=true;camPackClaimed=true;camTripState='descending';camDescentLocation={area:'mandan',x:280,y:121};saveProgress()");{const old=boot().run;assert.deepEqual(JSON.parse(old('JSON.stringify(camDescentLocation)')),{area:'mandan',x:298,y:152})}r("camTripState='none';camDescentLocation=null;saveProgress()");

// Snow Stake keeps its stump on every route.
for(const route of Object.values(J('SUNDANCE_TRAIL_ROUTES_V35')))for(const s of route.segments)if(s.id==='snow-stake')assert.ok(s.features.some(f=>f.art==='snow-stump'),route.id);

// Slush slows Blake, never blocks him, and keeps clear of the lane and lift.
r(reset+"enter('jakesLower',178,119);close()");const step=(x,y)=>{r('player.x='+x+';player.y='+y+';move(1,0,6)');return r('player.x')-x};
const slow=step(178,119),clear=step(178,132);assert.ok(slow>0&&slow<clear*.75,slow+' vs '+clear);
for(const [x,y] of [[352,24],[218,181],[224,85]])assert.equal(r("hubSlush('jakesLower',"+x+','+y+')'),false);assert.equal(r("hubSlush('raySummit',178,119)"),false);
for(let y=126;y>=84;y-=2)assert.equal(r('valid(208,'+y+')'),true,'crossing is open');

// Riding art: Cam and Brett use the trimmed riding pictures, at Blake's height.
{const d=fs.readFileSync('dist/downhill/game.js','utf8'),paths=vm.runInNewContext('('+d.match(/crewRiderPaths=(\{[^}]*\})/)[1]+')');
 for(const id of ['cam','brett','aubin'])assert.equal(paths[id],'assets/characters/finale/'+id+'-ride.png');assert.match(d,/const RIDER_H=26;/);
 assert.match(fs.readFileSync('dist/boot-hill/game.js','utf8'),/finale\/cam-ride\.png/)}
console.log('PASS Rollers exit, hike companions, hike stops, Snow Stake stump, Jake’s slush, rider art');process.exit(0);
