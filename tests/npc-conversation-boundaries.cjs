const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+['gear-catalog','rentals','caleb-quest','tom-quest','kenzie-quest','kasey-quest','banter','baby-park'].map(n=>fs.readFileSync('dist/assets/'+n+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},setAttribute:noop,remove(){this.removed=true},contentWindow:{location:{pathname:'/rental-sort/index.html'}, postMessage:noop},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={body:{append:noop},querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay};
}


// Isolated state fixtures. Interact through real world nearest() and physical A/B key handlers,
// never call a quest reward or branch callback to prove the assertion.
let failures=0;
for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 let r;
 function fresh(extra=''){
  cache.clear();r=boot(host).run;
  r("gameFontsReady=true;close();gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;reportDone=true;lessonDone=true;lessonKnown=true;lessonCleared=true;k2Noticed=true;coins=37;equipped.jacket=equipped.blackpants=true;saveGear();"+extra);
 }
 function key(k='z'){r("onkeydown({key:"+JSON.stringify(k)+",preventDefault(){}});onkeyup({key:"+JSON.stringify(k)+"})")}
 const labels=()=>JSON.parse(r('JSON.stringify(responses.map(q=>q.label))'));
 function pick(label){const i=labels().indexOf(label);assert.ok(i>=0,label+' absent; '+labels());r('cursor='+i);key()}
 function open(a,type,who){
  r("enter("+JSON.stringify(a)+",150,137);close();var target=kenzieAvailable(rjWorldEntities(kelsieFollowerEntities(kelsieQuestEntities(robWorldEntities(brettWorldEntities(ollieWorldEntities(camWorldEntities(calebEntities(aubinEntities(entities)))))))))).find(e=>e.type==="+JSON.stringify(type)+(who?"&&e.who==="+JSON.stringify(who):"")+");");
  assert.ok(r('target'),a+' '+type);
  r("var approached=false;for(const [dx,dy,face] of [[0,10,'u'],[0,-10,'d'],[10,0,'l'],[-10,0,'r'],[0,8,'u'],[0,15,'u'],[0,-15,'d'],[15,0,'l'],[-15,0,'r']]){if(!valid(target.x+dx,target.y+dy))continue;player.x=target.x+dx;player.y=target.y+dy;player.facing=face;let e=nearest();if(e?.type===target.type&&e?.who===target.who){approached=true;break}}");
  assert.ok(r('approached'),a+' '+type+' could not select actor; '+r('JSON.stringify([target,player,nearest()])'));
  key();
 }
 function check(name,fn){try{fn();console.log('PASS',host,name)}catch(e){failures++;console.error('FAIL',host,name,e.stack)}}
 for(const [a,t,who] of [['giftInterior','giftStaff','Clerk'],['deliInterior','deliStaff','Deli employee'],['cafe','cafeStaff','Cafe employee'],['bearclawInterior','bearclawCounter','Bearclaw staff']]){
  check(t+' undressed warning uses actual NPC name, one greeting, one reaction and resumes menu',()=>{
   fresh("equipped.jacket=equipped.blackpants=equipped.pants=false;baileysUntil=Number.MAX_SAFE_INTEGER;outfitWarnings=[];");
   open(a,t);const history=[];let count=0;
   for(;count<12;count++){history.push(...JSON.parse(r('JSON.stringify(dialogue)')));if(r("screen==='choice'"))break;key()}
   console.log('EVIDENCE',t,JSON.stringify(history),labels());
   assert.equal(history.filter(x=>/\b(?:Hello|Hey, Blake)[!.]/.test(x)).length,1);
   assert.ok(!history.some(x=>/counter: Hey, Blake/.test(x)));
   assert.ok(history.includes(who+': You look a little underdressed.'));
   assert.equal(history.filter(x=>x===who+': Are you feeling okay?').length,1);
   assert.ok(labels().length>0);
   key('x');assert.equal(r('screen'),'world');
  });
 }
 check('General Store dressed greeting belongs to the actual speaker, not a second invented Clerk',()=>{
  fresh();open('giftInterior','giftStaff');
  console.log('EVIDENCE gift normal',r('JSON.stringify(dialogue)'));
  assert.equal(r("dialogue.filter(s=>/Hello!|Hi! Welcome/.test(s)).length"),1);
  assert.match(r('dialogue[0]'),/^Shopkeeper: Hi!/);
 });
 check('Ollie at the post-practice burn prompt, dressed and sober, starts with existing greeting',()=>{
  fresh("ollieWormStage=3;foundItems.ollieWaits=true;kidsCheck=1;");
  open('handleTow','ollie-kid');
  console.log('EVIDENCE Ollie',r('JSON.stringify(dialogue)'),labels());
  assert.equal(r('dialogue[0]'),'Ollie: Hi, Dad!');
  assert.ok(labels().includes('Let’s go'));assert.ok(labels().includes('Maybe later'));
 });
 check('Tom off-home recruited actor has the existing loan topic, return/borrow and persisted state',()=>{
  fresh("tomQuest.stage=3;foundItems.tomIndyTaught=true;foundItems[ipodID]=true;foundItems.crewIds=['tom'];saveProgress();");
  open('landmarks','crew','tom');pick('Talk');
  console.log('EVIDENCE Tom with iPod',labels(),r('nearTomLoan()'));
  assert.ok(r('nearTomLoan()'));pick('Return iPod');assert.equal(r('ownsIpod()'),false);
  r('close();saveProgress()');r=boot(host==='new-game.html'?'index.html':host).run;r('gameFontsReady=true');
  open('landmarks','crew','tom');pick('Talk');pick('Borrow iPod');assert.equal(r('ownsIpod()'),true);
  assert.ok(r("crewRoster().includes('tom')"));
 });
 for(const [a,t,id] of [['cafe','rj-mom','rj'],['rayBase','lift','liftie']]){
  check(t+' existing Polaroid reply belongs to the actual actor',()=>{
   fresh("rjState=2;rjDeparted=true;foundItems['aubin-polaroid']=true;");
   open(a,t);r("close();selected='aubin-polaroid';screen='item';cursor=itemMenuRows(inventory().find(i=>i.id===selected)).indexOf('Show photo')");
   console.log('EVIDENCE photo menu',t,r('JSON.stringify(itemMenuRows(inventory().find(i=>i.id===selected)))'));
   assert.ok(r('cursor>=0'),t+' missing existing Show photo');
   key();console.log('EVIDENCE photo response',t,r('JSON.stringify(dialogue)'));
   assert.ok(r('dialogue.includes(PHOTO_LINES['+JSON.stringify(id)+'])'));
  });
 }
 check('Kelly loaner reminder continues to the same simultaneous post-lesson menu',()=>{
  fresh("skisOwned=true;oldRentals=1;loanerReminded=false;saveProgress();");
  open('schoolApproach','kelly');console.log('EVIDENCE Kelly reminder',r('JSON.stringify(dialogue)'));
  assert.match(r("dialogue.join(' ')"),/Loaner skis/);key();
  console.log('EVIDENCE Kelly continuation',r('JSON.stringify(dialogue)'),labels());
  assert.ok(labels().includes('Talk'));assert.ok(labels().includes('I’ll teach another'));
 });
 check('Recruited RJ obeys the same actual missing-clothes policy as RJ at home, no fine for missing protective gear',()=>{
  fresh("rjState=2;rjDeparted=true;foundItems.crewIds=['rj'];equipped.jacket=equipped.blackpants=true;equipped.boots=equipped.gloves=equipped.helmet=equipped.goggles=false;");
  open('landmarks','crew','rj');assert.equal(r('area'),'landmarks');assert.equal(r('coins'),37);
  r("close();equipped.blackpants=equipped.pants=false;outfitWarnings=[]");
  open('landmarks','crew','rj');
  console.log('EVIDENCE RJ underdressed',r('JSON.stringify([area,coins,dialogue,crewRoster()])'));
  assert.equal(r('area'),'lockerYurt');assert.ok(r("crewRoster().includes('rj')"));assert.match(r('dialogue[0]'),/Dress properly around the kids/);
 });
}
if(failures){console.error(failures+' failures');process.exitCode=1}
