const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>').at(-1).split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 const ctx=vm.createContext({document,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document};
}


for(const host of ['index.html','new-game.html','sprite-repair-v14.html']){
 cache.clear();let fail=false;let p=boot(host,'',k=>fail&&k==='sundance-v10-progress'),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=20;equipped.jacket=equipped.blackpants=true;saveGear();enter('ticketApproach',200,160);close();saveProgress()");
 assert.equal(r('nearest().type'),'shuttle');r("select();cursor=responses.findIndex(q=>q.label==='Jake’s');select()");
 assert.equal(r('pendingTravel.shuttle'),true);r("setHeld('bTest','b');release('bTest')");assert.ok(r('pendingTravel'));
 const old=r('JSON.stringify([player.x,player.y])');r("setHeld('rTest','r');release('rTest')");assert.equal(r('JSON.stringify([player.x,player.y])'),old);
 r("setHeld('skipTest','a');setHeld('skipTest','a');release('skipTest')");assert.equal(r('pendingTravel'),null);assert.equal(r('area'),'jakesLower');assert.equal(r('screen'),'world');assert.deepEqual(JSON.parse(r('JSON.stringify([player.x,player.y])')),[142,125]);assert.equal(r('coins'),20);assert.equal(r('validPass()'),false);assert.equal(r('valid(player.x,player.y)'),true);
 assert.equal(r('skipShuttleRide()'),false);r('saveLocation()');
 p=boot(host==='new-game.html'?'index.html':host);r=p.run;assert.equal(r('restoreLocation()'),true);assert.equal(r('area'),'jakesLower');assert.equal(r('coins'),20);
 console.log('PASS',host,'A skips uphill shuttle, B/direction ignored, exact arrival/reload, no charge or pass requirement');
 cache.clear();p=boot(host,'',k=>fail&&k==='sundance-v10-progress');r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');hasPass=true;saveFlag('sundance-v10-pass');wornPass='pass';reportDone=true;equipped.board=equipped.bindings=equipped.boots=equipped.jacket=equipped.blackpants=true;saveGear();saveProgress();enter('schoolApproach',344,80);close();liftiePassCheck()");
 assert.ok(r("responses.some(q=>q.label==='Show pass')"));
 fail=true;r("responses.find(q=>q.label==='Show pass').action()");fail=false;assert.equal(r('!!foundItems.rayPassShown'),false);
 r("close();liftiePassCheck();responses.find(q=>q.label==='Show pass').action()");assert.equal(r('foundItems.rayPassShown'),true);assert.match(r('dialogue[0]'),/good/i);
 r('close();saveProgress()');p=boot(host==='new-game.html'?'index.html':host);r=p.run;
 r("enter('schoolApproach',344,80);close();liftiePassCheck()");assert.equal(r('foundItems.rayPassShown'),true);assert.equal(r("responses.some(q=>q.label==='Show pass')"),false);
 r("close();wornPass='';liftiePassCheck()");assert.ok(r("responses.some(q=>q.label===dialogueText('lifty.pass.equip'))"));r("close();hasPass=false;dayPassDay=day-1;wornPass='pass';liftiePassCheck()");assert.ok(r("responses.some(q=>q.label===dialogueText('lifty.pass.none'))"));
 r("close();startRun('ray')");assert.notEqual(r('area'),'chair','remembered flag does not bypass boarding pass');
 console.log('PASS',host,'first genuine pass shown, failure rollback, reload, skip repetition, unequipped/missing pass denied');
 cache.clear();p=boot(host);r=p.run;r("gotReady=true;saveFlag('sundance-v10-ready');equipped.jacket=equipped.blackpants=true;saveGear();close()");
 const cases=JSON.parse(r('JSON.stringify(('+String(()=>{
 let all=[];for(const where of ['ticketApproach','jakesLower']){enter(where,24,90);close();for(const e of entities.filter(e=>e.type==='car'||/^boneyard-/.test(e.exploreId||''))){let rect;if(where==='ticketApproach'){const o=parkingObjects.find(x=>x.id===e.id);rect=[o.x,o.y,o.w,o.h]}else{const m=/^boneyard-(east|west)-([1-4])$/.exec(e.exploreId);rect=[14+(Number(m[2])-1)*29,m[1]==='east'?26:138,21,28]}const id=e.exploreId||e.id,[x,y,w,h]=rect;for(const [side,face] of [['left','r'],['right','l'],['top','d'],['bottom','u']]){let found=null,approachable=false;for(let d=2;d<=14&&!found;d++)for(let j=4;j<=(side==='left'||side==='right'?h:w)-4&&!found;j++){let a=side==='left'?x-d:side==='right'?x+w+d:x+j,b=side==='top'?y-d+3:side==='bottom'?y+h+d+3:y+j+3;if(!valid(a,b))continue;approachable=true;player.x=a;player.y=b;player.facing=face;const q=nearest();if((q?.exploreId||q?.id)===id)found=[a,b,face]}all.push({where,id,side,approachable,found})}}}return all
 })+')())'));
 let count=0;for(const q of cases){if(!q.approachable)continue;assert.ok(q.found,JSON.stringify(q));count++}
 assert.ok(count>=40,JSON.stringify(cases));
 const q=cases.find(x=>x.id==='boneyard-west-4'&&x.side==='top'&&x.found)||cases.find(x=>x.id==='boneyard-west-4'&&x.found);
 r("enter('jakesLower',"+q.found[0]+","+q.found[1]+");close();player.facing='"+q.found[2]+"';select()");
 assert.ok(r("!!foundItems['found-car-keys']"));r("close();select()");assert.equal(r("inventory().filter(i=>i.id==='found-car-keys').length"),1);
 console.log('PASS',host,count,'accessible sides of real parking and boneyard cars, same loot and no duplicates');
}
