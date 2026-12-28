// Roster and deterministic, replayable shift generation. Original package preserved.
(function(root){
const RIDERS={"blake":{"name":"BLAKE","height":34,"seat":19,"speed":34,"tier":0,"mass":1.1},"tom":{"name":"TOM","height":30,"seat":21,"speed":34,"tier":0,"mass":1.04},"kelly":{"name":"KELLY","height":30,"seat":21,"speed":32,"tier":0,"mass":1.05},"kenz":{"name":"KENZIE","height":30,"seat":21,"speed":36,"tier":0,"mass":1},"rob":{"name":"ROB","height":30,"seat":21,"speed":33,"tier":0,"mass":1.08},"brett":{"name":"BRETT","height":30,"seat":21,"speed":35,"tier":0,"mass":1},"ollie":{"name":"OLLIE","height":23,"seat":17,"speed":40,"tier":0,"mass":0.48},"aubin":{"name":"AUBIN","height":30,"seat":17,"speed":34,"tier":0,"mass":1},"cam":{"name":"CAM","height":30,"seat":20,"speed":33,"tier":0,"mass":1},"caleb":{"name":"CALEB","height":30,"seat":23,"speed":36,"tier":0,"mass":1},"kelsie":{"name":"KELSIE","height":30,"seat":21,"speed":34,"tier":0,"mass":1},"kasey":{"name":"KASEY","height":30,"seat":20,"speed":34,"tier":0,"mass":1},"rj":{"name":"RJ","height":26,"seat":17,"speed":39,"tier":0,"mass":0.65},"dani":{"name":"DANI","height":30,"seat":16,"speed":34,"tier":0,"mass":1},"nadia":{"name":"NADIA","height":30,"seat":15,"speed":35,"tier":0,"mass":1},"jt":{"name":"JT","height":32,"seat":18,"speed":32,"tier":0,"mass":1.3},"yurt-mom":{"name":"YURT MOM","height":30,"seat":19,"speed":29,"tier":0,"mass":1},"ray-liftie":{"name":"RAY LIFTIE","height":30,"seat":17,"speed":34,"tier":0,"mass":1},"jakes-liftie":{"name":"JAKE LIFTIE","height":30,"seat":17,"speed":33,"tier":0,"mass":1},"reds-liftie":{"name":"RED LIFTIE","height":30,"seat":19,"speed":33,"tier":0,"mass":1},"patrol":{"name":"SKI PATROL","height":30,"seat":20,"speed":34,"tier":0,"mass":1},"cafe-staff":{"name":"CAFE STAFF","height":30,"seat":17,"speed":32,"tier":0,"mass":1},"student-1":{"name":"SKI STUDENT","height":23,"seat":23,"speed":33,"tier":0,"mass":0.58},"student-2":{"name":"SKI STUDENT 2","height":23,"seat":23,"speed":35,"tier":0,"mass":0.58},"student-3":{"name":"SKI STUDENT 3","height":23,"seat":23,"speed":36,"tier":0,"mass":0.58},"grandma":{"name":"GRANDMA","height":30,"seat":20,"speed":23,"tier":1,"mass":0.9},"bikini":{"name":"BIKINI SKIER","height":30,"seat":17,"speed":40,"tier":1,"mass":1},"brazilian-1":{"name":"BRAZIL FLAG","height":31,"seat":21,"speed":38,"tier":1,"mass":1},"brazilian-2":{"name":"BRAZILIAN","height":31,"seat":18,"speed":35,"tier":1,"habit":"stops","mass":1},"nun":{"name":"NUN","height":31,"seat":21,"speed":30,"tier":1,"mass":1},"patrol-dog":{"name":"PATROL DOG","height":18,"seat":23,"speed":44,"tier":2,"mass":0.5},"deer":{"name":"DEER","height":28,"seat":33,"speed":46,"tier":2,"mass":1.75},"turkey":{"name":"TURKEY","height":22,"seat":29,"speed":30,"tier":2,"habit":"stops","mass":0.4},"ferret":{"name":"FERRET","height":12,"seat":26,"speed":43,"tier":2,"mass":0.12},"rossi":{"name":"ROSSI","height":22,"seat":21,"speed":43,"tier":2,"mass":0.48},"bear":{"name":"BEAR","height":25,"seat":33,"speed":27,"tier":2,"mass":3.6},"santa":{"name":"SANTA","height":31,"seat":20,"speed":25,"tier":3,"mass":2.4},"yeti":{"name":"YETI","height":33,"seat":25,"speed":27,"tier":3,"mass":3.5},"et":{"name":"E.T.","height":22,"seat":16,"speed":24,"tier":3,"mass":0.42},"grinch":{"name":"THE GRINCH","height":32,"seat":15,"speed":34,"tier":3,"mass":1.25},"octavia":{"name":"OCTAVIA SPENCER","height":31,"seat":25,"speed":33,"tier":3,"mass":1.25},"dottie":{"name":"DOTTIE","height":15,"seat":20,"speed":29,"tier":3,"habit":"stops","mass":0.23},"chickens":{"name":"TWO CHICKENS","height":14,"seat":30,"speed":36,"tier":3,"mass":0.32,"count":2},"aubin-bowl":{"name":"BOWL-CUT AUBIN","height":30,"seat":17,"speed":34,"tier":0,"mass":1},"shrek":{"name":"SHREK","height":33,"seat":29,"speed":28,"tier":3,"mass":3.2}};
RIDERS.hailey={name:'HAILEY',height:30,seat:17,speed:34,tier:0,mass:1};
// Late-shift visual joke, never paired with younger riders or another Aubin variant.
RIDERS['aubin-moon']={name:'AUBIN MOONING',height:30,seat:17,speed:34,tier:3,mass:1,crop:[272,132,543,1202]};
const MOON_SEPARATE=new Set(['ollie','rj','dottie','student-1','student-2','student-3','aubin','aubin-bowl']);
const TIERS=['THE CREW','VISITORS','CRITTERS','WAIT, WHAT?','EVERYBODY'];
const TIER_SPEEDS=[34,36,38,40,42],TIER_GRAB=[11,10.5,10,9,8],TIER_PERFECT=[4,3.8,3.4,3,2.6];
const ids=Object.keys(RIDERS),QUAD_HALF=46,MAX_SEATING=88;
const LAST_CHAIR=[1,6,11,17,23];
function chairSpeed(round){return 34+8*Math.max(0,Math.min(23,round))/23;}
function seatLayout(group){const raw=group.reduce((sum,id)=>sum+RIDERS[id].seat,0),fit=Math.min(1,MAX_SEATING/raw);return {raw,total:raw*fit,fit};}
function canLoad(group,tier=0){
 if(group.length<2||group.length>4||new Set(group).size!==group.length)return false;
 if(group.includes('aubin-moon')&&(tier<3||group.some(id=>MOON_SEPARATE.has(id))))return false;
 const {raw,total,fit}=seatLayout(group);if(raw>114)return false;
 // Exact walk distance from the prototype's start and slot placement; conservative stop allowance.
 const walk=Math.max(...group.map((id,i)=>(80+total/2-RIDERS[id].seat*fit/2+4*i-2)/RIDERS[id].speed*(RIDERS[id].habit?1.25:1)));
 return (walk-(84+total/2+10)/chairSpeed(LAST_CHAIR[tier]??1))/.65<=2.4;
}
function makeShift(seed=Math.floor(Math.random()*2147483646)+1){
 let state=(Math.abs(Math.floor(seed))%2147483646)+1;
 const rnd=()=>{state=state*16807%2147483647;return state/2147483647};
 const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const first=[['blake','tom'],['kelly','kenz']],shift=first.map(group=>[group.map(id=>RIDERS[id].name).join(' + '),group,0]),used=new Set(first.flat());
 const tiers=[...Array(5).fill(1),...Array(5).fill(2),...Array(6).fill(3),...Array(6).fill(4)];
 const targets=[];while(targets.length<tiers.length)targets.push(...shuffle([2,3,4]));
 for(let i=0;i<tiers.length;i++){
  const tier=tiers[i],target=targets[i],elig=ids.filter(id=>RIDERS[id].tier<=Math.min(3,tier)),primary=elig.filter(id=>RIDERS[id].tier===Math.min(3,tier)),group=[];
  const priorities=pool=>[...shuffle(pool.filter(id=>!used.has(id))),...shuffle(pool.filter(id=>used.has(id)))];
  const lead=priorities(primary)[0];group.push(lead);
  // Gradually increase weirdness, give all friends a turn, and keep a valid load window.
  const pool=[...priorities(elig.filter(id=>!used.has(id))),...priorities(elig)];
  for(const id of pool){if(group.length>=target)break;if(group.includes(id))continue;if(canLoad([...group,id],tier))group.push(id)}
  if(group.length<2)for(const id of shuffle(ids.filter(id=>RIDERS[id].tier===0)))if(canLoad([...group,id],tier)){group.push(id);break}
  // When a full group is too large (e.g. bear and deer), smaller chairs stay fair.
  if(!canLoad(group,tier))throw Error('No viable randomized chair '+tier+' '+group.join(','));
  group.forEach(id=>used.add(id));shift.push([group.map(id=>RIDERS[id].name).join(' + '),group,tier]);
 }
 // Coverage fallback: add any never-selected rider by replacing a repeated non-lead
 // rider in a sufficiently late chair, while preserving the tier and load constraints.
 const counts=Object.fromEntries(ids.map(id=>[id,0]));for(const c of shift)for(const id of c[1])counts[id]++;
 for(const id of shuffle(ids.filter(id=>!counts[id]))){
  let placed=false;
  for(let i=shift.length-1;i>=2&&!placed;i--){const c=shift[i];if(c[2]<RIDERS[id].tier||c[1].includes(id))continue;
   for(let j=c[1].length-1;j>=1;j--){const old=c[1][j];if(counts[old]<2)continue;const group=[...c[1]];group[j]=id;if(!canLoad(group,c[2]))continue;counts[old]--;counts[id]++;c[1]=group;c[0]=group.map(k=>RIDERS[k].name).join(' + ');placed=true;break}
  }
  if(!placed)throw Error('Rider coverage failed '+id)
 }
 return shift;
}
function chairSlope(riders,center=84){
 const total=riders.reduce((s,r)=>s+(RIDERS[r.id]?.mass||1),0);
 if(!total)return 0;const moment=riders.reduce((s,r)=>s+(RIDERS[r.id]?.mass||1)*(r.slot-center),0);
 return Math.max(-.16,Math.min(.16,moment/total*.015));
}
const SHIFT=makeShift(43);
const api={RIDERS,TIERS,SHIFT,makeShift,canLoad,chairSlope,TIER_SPEEDS,TIER_GRAB,TIER_PERFECT,QUAD_HALF,seatLayout,chairSpeed};if(typeof module==='object')module.exports=api;else root.LiftRoster=api;
})(this);
