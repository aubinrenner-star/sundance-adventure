const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..','dist'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
for(const f of ['downhill/game.js','pipeline/game.js','terrain-park/park.js']){
 const s=read(f),block=s.slice(s.indexOf('const crewRiderPaths='),s.indexOf('};',s.indexOf('const crewRiderPaths=')));
 for(const id of ['rob','tom','kasey','kenzie','caleb','kelsie'])assert.ok(block.includes(id+":'assets/characters/finale/"+id+"-ride.png'"),f+': '+id+' rides with gear');
 for(const [,art] of block.matchAll(/:'([^']+)'/g))assert.ok(fs.existsSync(path.join(root,art)),art);
 assert.ok(!/caleb-standing/.test(s),f+': Caleb never rides without skis');
}
const page=read('index.html');
assert.ok(!/Navajo normally/.test(page),'no "Ride Navajo normally" choice');
const part=n=>page.slice(page.indexOf('function '+n+'('),page.indexOf('\n}',page.indexOf('function '+n+'('))+2),sign=part('showSummitTrail'),trail=part('mountainTrail');
const ran=(ready,crew)=>{const out=[];new Function('t','clear','finaleReady','FINALE_RIDERS','crewIds','finaleOffer','mountainWalk','mountainTrail',sign+';showSummitTrail(t)')({id:'navajo-green'},()=>{},()=>ready,['a','b'],()=>crew,()=>out.push('finale'),()=>out.push('walk'),()=>out.push('trail'));return out.join()};
assert.equal(ran(false,['a','b']),'trail');assert.equal(ran(true,['a','b']),'trail','Navajo is always an ordinary trail');
const bear=(ready,crew,area='redsSummit',route='bear-claw')=>{const out=[];new Function('e','area','finaleReady','FINALE_RIDERS','crewIds','finaleOffer','SUNDANCE_TRAIL_ROUTES_V35','localTrailReplayOptions','close','say','runLabel','launchDownhill',trail+';mountainTrail(e)')({route},area,()=>ready,['a','b'],()=>crew,()=>out.push('finale'),{'bear-claw':{},'amys-ridge':{}},()=>[],()=>{},()=>out.push('trail'),()=>'',()=>{});return out.join()};
assert.equal(bear(false,['a','b']),'trail');assert.equal(bear(true,['a']),'trail');assert.equal(bear(true,['a','b']),'finale');assert.equal(bear(true,['a','b'],'redsSummit','amys-ridge'),'trail');
assert.match(part('drawSummitRider'),/followerNativeArt\(\)/,'the gathering loads its own gear art');
const kenzie=read('assets/kenzie-quest.js'),intercept=kenzie.slice(kenzie.indexOf('function kenzieIntercept(e){'),kenzie.indexOf('\n}',kenzie.indexOf('function kenzieIntercept(e){'))+2);
const trip=ready=>{const said=[];const r=new Function('foundItems','finaleReady','kenzieQuest','said',"let kenziePassThrough=false,kenziePending=null;const KENZIE_FRIENDS={aubin:{name:'Aubin',after:'Great.'}},kenzieFriendOf=()=>'aubin',kenzieSave=()=>true,kenziePages=l=>said.push(...l),kenzieNormalTalk=()=>{};"+intercept+";return kenzieIntercept({type:'aubin'})")({},()=>ready,{stage:2,heard:[],asked:[]},said);return [r,said.length]};
assert.deepEqual(trip(false),[true,1]);assert.deepEqual(trip(true),[false,0]);
assert.ok(/ollie:\(\)=>ollieWormStage===4&&ollieOutingDone\(\)/.test(page),'finishing the outing is enough to invite Ollie');
console.log('PASS crew gear on every run and a plain Navajo sign');
