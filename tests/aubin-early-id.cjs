const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
 const code=prefix+fs.readFileSync('dist/'+path,'utf8').split('<script>')[path==='finale-preview.html'?2:1].split('</script>')[0];
 let time=10;const noop=()=>{},g=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
 function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on}},getContext:()=>g,toDataURL:()=>'',append:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:120,height:120}),setPointerCapture:noop,hasPointerCapture:()=>true}}
 const nav=elem(),overlay=elem(),elements=new Map(),document={querySelector:k=>k==='nav'?nav:k==='.overlay'?overlay:(elements.has(k)?elements.get(k):(elements.set(k,elem()),elements.get(k))),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const loc={pathname:'/'+path,search,origin:'https://game.local',replace:v=>migrations.push(v),assign:v=>migrations.push(v)};
 const storage={getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail?.(k))throw Error('quota');cache.set(k,v)},removeItem:k=>cache.delete(k),get length(){return cache.size},key:i=>[...cache.keys()][i]};
 class IM {constructor(){this.complete=true;this.naturalWidth=48;this.naturalHeight=48;this.width=48;this.height=48;}set src(v){this.url=v;}get src(){return this.url;}};
 const drawCalls=[];g.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)});g.drawImage=(im,...args)=>drawCalls.push([im?.src,...args]);
 const ctx=vm.createContext({document,Image:IM,fitFont,localStorage:storage,requestAnimationFrame:noop,navigator:{},performance:{now:()=>time},location:loc,history:{replaceState:(a,b,path)=>{migrations.push(path);loc.pathname=path.split('?')[0];loc.search=path.includes('?')?'?'+path.split('?')[1]:''}},console});
 if(path==="finale-preview.html"){ctx.window=ctx;ctx.globalThis=ctx;ctx.addEventListener=noop;}vm.runInContext(code,ctx);
 return {run:s=>vm.runInContext(s,ctx),frame:()=>{time+=50;vm.runInContext('tick('+time+')',ctx)},overlay,document,drawCalls};
}


const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath('dist/assets/fonts/monogram-extended.ttf','MonogramExtended'));
const canvas=createCanvas(400,300),g2=canvas.getContext('2d');
function fitFont(text,width){
 const font=Math.max(17,Math.min(28,width*.092));g2.font=font+'px MonogramExtended';const max=width-41;
 let lines=0;for(const row of String(text).split('\n')){let line='';lines++;for(const word of row.split(/\s+/)){const candidate=line?line+' '+word:word;if(g2.measureText(candidate).width<=max){line=candidate;continue}if(line){lines++;line=''}for(const ch of Array.from(word)){if(g2.measureText(line+ch).width>max){lines++;line=''}line+=ch}}}return lines<=2;
}





const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
let fail=false;
function approach(r,type){
 const result=r(`(()=>{let goal=entities.find(e=>e.type==='${type}');if(!goal)return null;
 const st=[Math.round(player.x),Math.round(player.y)],q=[st],seen=new Map([[st.join(','),null]]);let end=null,face=null;
 function goalAt(x,y){const prior=[player.x,player.y,player.facing];for(const f of ['u','d','l','r']){player.x=x;player.y=y;player.facing=f;if(nearest()===goal){[player.x,player.y,player.facing]=prior;face=f;return true}}[player.x,player.y,player.facing]=prior;return false}
 for(let i=0;i<q.length;i++){const[x,y]=q[i];if(Math.hypot(x-goal.x,y-goal.y)<21&&goalAt(x,y)){end=[x,y];break}for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.set(k,[x,y]);q.push([a,b])}}}
 if(!end)return null;const route=[];while(seen.get(end.join(','))){route.push(end);end=seen.get(end.join(','))}for(const[a,b]of route.reverse())move(a-player.x,b-player.y,Math.hypot(a-player.x,b-player.y));player.facing=face;return {nearest:nearest()?.type,valid:valid(player.x,player.y),n:route.length,area}})()`);
 assert.ok(result,type+' reachable before conversation');assert.equal(result.nearest,type);assert.ok(result.valid);return result;
}
const idDraw=p=>p.drawCalls.some(x=>x[0]==='assets/items/aubin-id.png');
const hasId=r=>r("inventory().filter(x=>x.id==='aubin-id').length");
function choose(r,label){r('while(dialogueMore())nextDialoguePage();cursor=responses.findIndex(x=>x.label==='+JSON.stringify(label)+');if(cursor<0)throw Error("Missing choice");revealUntil=0;select()')}
for(const host of hosts){
 cache.clear();fail=false;const start=()=>boot(host,'',k=>fail&&k==='sundance-v10-progress');let p=start(),r=p.run;
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=10;enter('landmarks',327,189);move(0,-1,16)");
 assert.equal(r('area'),'giftInterior');assert.equal(r('bookState'),0);assert.ok(!r('foundItems.aubinIdQuest'));assert.equal(hasId(r),0);
 const pos=approach(r,'aubinIdPickup');assert.equal(pos.area,'giftInterior');
 p.drawCalls.length=0;r('village()');assert.ok(idDraw(p),host+' ID visible on floor before any Aubin conversation');
 fail=true;r('select()');fail=false;assert.match(r("dialogue.join(' ')"),/Could not save the pickup/);assert.equal(hasId(r),0);assert.ok(!r("foundItems['aubin-id']"));r('close()');
 p.drawCalls.length=0;r('village()');assert.ok(idDraw(p),'rollback leaves floor art visible');assert.equal(r('nearest().type'),'aubinIdPickup');
 r('select()');assert.equal(hasId(r),1);assert.ok(r("foundItems['aubin-id']"));assert.equal(r('bookState'),0);assert.ok(!r('foundItems.aubinIdQuest'));assert.equal(r('coins'),10);
 r('close();pickAubinId()');assert.equal(hasId(r),1);assert.ok(!r("aubinEntities(entities).some(e=>e.type==='aubinIdPickup')"));
 p.drawCalls.length=0;r('village()');assert.ok(!idDraw(p),'picked up ID disappears from world');
 r('saveLocation()');p=host==="new-game.html"?boot("index.html","",k=>fail&&k==="sundance-v10-progress"):start();r=p.run;assert.ok(r('restoreLocation()'));assert.equal(r('area'),'giftInterior');assert.equal(hasId(r),1);assert.equal(r('bookState'),0);assert.ok(!r('foundItems.aubinIdQuest'));
 r('close();enter("cafe",128,198);close()');approach(r,'aubin');r("aubinTalk('topics')");
 assert.ok(!r("responses.some(x=>/ID/.test(x.label))"),'early pickup does not bypass book requirement');r('close();returnAubinId()');assert.equal(hasId(r),1);assert.ok(!r('foundItems.aubinIdReturned'));
 // Stage only the independently discovered book; the handover uses the actual Bag and A-button input.
 r("foundItems.book=true;saveProgress();aubinTalk('topics')");choose(r,'Return her book');choose(r,r('responses[0].label'));r("if(screen==='bag')select()");
 if(r('screen')==='item'){r("cursor=itemMenuRows(inventory().find(x=>x.id==='book')).indexOf('Give to Aubin');select()")}
 assert.equal(r('bookState'),2);assert.equal(hasId(r),1);r('close();aubinTalk("topics")');choose(r,'Return her ID');
 if(r('screen')==='choice')choose(r,'Here you go!');
 r("if(screen==='bag')select();if(screen==='item'){cursor=itemMenuRows(inventory().find(x=>x.id==='aubin-id')).indexOf('Give to Aubin');select()}")
 assert.ok(r('foundItems.aubinIdReturned'),host+' actual return');assert.equal(hasId(r),0);assert.ok(r('foundItems.aubinIdQuest'));
 r('close();enter("giftInterior",128,178);close()');assert.ok(!r("aubinEntities(entities).some(e=>e.type==='aubinIdPickup')"));p.drawCalls.length=0;r('village()');assert.ok(!idDraw(p));
 p=host==="new-game.html"?boot("index.html","",k=>fail&&k==="sundance-v10-progress"):start();r=p.run;assert.ok(r('foundItems.aubinIdReturned'));assert.equal(hasId(r),0);assert.equal(r('bookState'),2);
 console.log('PASS '+host+': actual entry, '+pos.n+' movement steps to reachable floor ID, draw call, quota rollback, unique pickup, reload, later book-first return, no respawn');
}
