const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const cache=new Map(), migrations=[];
function boot(path='index.html',search='',fail=null){
 const prefix=fs.readFileSync('dist/assets/gear-catalog.js','utf8')+'\n'+fs.readFileSync('dist/assets/banter.js','utf8')+'\n'+fs.readFileSync('dist/assets/dialogue-sheet.js','utf8')+'\n'+fs.readFileSync('dist/assets/trail-routes-v35.js','utf8')+'\n'+fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8')+'\n'+fs.readFileSync('dist/assets/bearclaw-market-v87.js','utf8')+'\n';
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

const {loadImage,createCanvas}=require('@napi-rs/canvas');
const decoded=new Set();
async function verifyIcon(path){
 if(decoded.has(path))return;
 const img=await loadImage('dist/'+path);assert.ok(img.width&&img.height,path+' nonzero image size');
 const canvas=createCanvas(img.width,img.height),ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
 const rgba=ctx.getImageData(0,0,img.width,img.height).data;
 let opaque=0,colors=new Set();for(let i=0;i<rgba.length;i+=4){if(rgba[i+3]){opaque++;if(colors.size<3)colors.add(rgba[i]+','+rgba[i+1]+','+rgba[i+2])}}
 assert.ok(opaque>0&&colors.size>1,path+' has visible artwork');decoded.add(path);
}
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html'];
(async()=>{for(const host of hosts){
 cache.clear();let fail=false,p=boot(host,'',k=>fail&&k==='sundance-v10-progress'),r=p.run;
 const press=k=>r("revealUntil=0;setHeld('sell-test',"+JSON.stringify(k)+");release('sell-test')");
 const advance=()=>{for(let i=0;i<50&&['dialog','choice'].includes(r('screen'));i++){if(r("screen==='choice'&&!dialogueMore()"))break;press('a')}};
 const choice=label=>{advance();assert.equal(r('screen'),'choice');r('cursor=responses.findIndex(o=>o.label==='+JSON.stringify(label)+')');assert.ok(r('cursor>=0'),host+' missing '+label);press('a')};
 // A fully stocked test inventory exercises every eligible original and approved
 // shop icon, not a claim that all these items were earned in a playthrough.
 r("gotReady=true;saveFlag('sundance-v10-ready');coins=50;pantsOwned=true;skisOwned=true;for(const it of [...allGear,...giftGoods,...shopItems]){if(!starterItems.includes(it)){purchased[it.id]=true;basis[it.id]=it.price||10}}for(const it of finds)if(!sunIds.includes(it.id))foundItems[it.id]=lostFindById[it.id]?2:true;saveProgress();enter('rentals',128,120);close();dialogueMeasure=()=>()=>true");
 const approach=()=>r(`(()=>{close();const e=entities.find(e=>e.type==='rentalStaff');if(!e)return false;
  for(let y=e.y-25;y<=e.y+35;y++)for(let x=e.x-35;x<=e.x+35;x++){if(!valid(x,y))continue;player.x=x;player.y=y;for(const f of ['u','d','l','r']){player.facing=f;if(nearest()?.type==='rentalStaff')return true}}return false})()`);
 const openSell=()=>{assert.ok(approach(),host+' rental counter');press('a');advance();choice(r("dialogueText('shopTalk.reply.2')"));assert.equal(r('screen'),'browse');assert.equal(r('browseMode'),'sell')};
 openSell();
 const list=JSON.parse(r("JSON.stringify(browseList().map(it=>({id:it.id,name:it.name,icon:itemIcon(it.id),large:itemIcon(it.id,true),offer:sellOffer(it)})))"));
 assert.ok(list.length>50,host+' test fixture populated');
 assert.ok(!list.some(it=>['found-car-keys','jakes-found-flask','jakes-coffee-voucher','blackhawk-flight-helmet'].includes(it.id)));
 let iconPaths=new Set();
 for(let i=0;i<list.length;i++){
  const it=list[i];assert.equal(r('cursor'),i,host+' D-pad row '+i);r('renderOverlay()');
  const html=r('overlay.innerHTML');const row=html.match(new RegExp('<div data-browse="'+i+'".*?<\/div>'))?.[0]||'';
  assert.ok(row.includes(' selected')&&row.includes(it.icon),host+' '+it.id+' selected icon');
  for(const markup of [it.icon,it.large]){
   assert.match(markup,/item-icon/,host+' '+it.id+' icon markup');for(const m of markup.matchAll(/src="([^"]+)"/g)){iconPaths.add(m[1]);assert.ok(fs.existsSync('dist/'+m[1]),host+' '+it.id+' missing '+m[1]);await verifyIcon(m[1])}
  }
  press('a');assert.equal(r('screen'),'browseDetail');r('renderOverlay()');assert.ok(r('overlay.innerHTML').includes(it.large),host+' '+it.id+' detail icon');
  press('b');assert.equal(r('screen'),'browse');assert.equal(r('cursor'),i);
  if(i<list.length-1)press('d');
 }
 press('d');assert.ok(r('cursor')>=0&&r('cursor')<list.length);
 const saleId='found-goggles';
 // Verify a stacked found item with actual A confirmation, cancellation, failed
 // save rollback, single successful sale, then a second sale via the actual row tap handler.
 const go=()=>{if(r('screen')!=='browse')openSell();r("cursor=browseList().findIndex(x=>x.id==='found-goggles')");assert.ok(r('cursor>=0'));press('a');press('a');advance();assert.equal(r('screen'),'choice')};
 const before=r('coins'),offer=r("sellOffer(inventory().find(x=>x.id==='found-goggles'))");
 go();press('b');assert.equal(r('coins'),before);assert.equal(r("lostFindCount('found-goggles')"),2);
 go();fail=true;choice(r("dialogueText('confirmBrowse.reply.1')"));fail=false;assert.equal(r('coins'),before);assert.equal(r("lostFindCount('found-goggles')"),2);
 go();choice(r("dialogueText('confirmBrowse.reply.1')"));assert.equal(r('coins'),before+offer);assert.equal(r("lostFindCount('found-goggles')"),1);assert.equal(r('screen'),'browse');
 const tapIndex=r("browseList().findIndex(x=>x.id==='found-goggles')");assert.ok(tapIndex>=0);
 r(`overlay.onclick({target:{closest:s=>s.includes('data-browse')?{dataset:{browse:'${tapIndex}',browseKey:browseKey(browseList()[${tapIndex}])}}:null}})`);
 assert.equal(r('screen'),'browseDetail');assert.equal(r("browseList()[browseIndex].id"),saleId);press('a');choice(r("dialogueText('confirmBrowse.reply.1')"));assert.equal(r('coins'),before+2*offer);assert.equal(r("lostFindCount('found-goggles')"),0);assert.ok(!r("sellList().some(x=>x.id==='found-goggles')"));
 r('saveProgress();saveLocation()');p=boot(host==='new-game.html'?'index.html':host);r=p.run;
 assert.equal(r('coins'),before+2*offer);assert.equal(r("lostFindCount('found-goggles')"),0);
 console.log('PASS',host,list.length+' selected sell rows and detail icons; '+iconPaths.size+' decoded visible icon assets; B cancel, failed-write rollback, two stacked sales, reload');
}
})().catch(e=>{console.error(e);process.exitCode=1});
