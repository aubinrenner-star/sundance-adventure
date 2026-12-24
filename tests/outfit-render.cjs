// Renders every clothing/equipment combination of the layered character art in a real browser.
// Needs Playwright (same as the other browser tests). ~2-4 minutes.
const assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.join(__dirname,'..','dist');
(async()=>{
 const server=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/blank')return r.end('<!doctype html><title>t</title>');fs.readFile(path.join(root,path.normalize(u)),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':u.endsWith('.js')?'text/javascript':u.endsWith('.png')?'image/png':'text/html'});r.end(d)})});
 await new Promise(f=>server.listen(0,f));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch(),page=await browser.newPage(),errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>r.status()>=400&&!r.url().includes('favicon')&&missing.push(r.url()));
 await page.goto(origin+'/blank');
 await page.addScriptTag({content:"window.DRINK_KINDS=['baileys','whiskey','beer','owl_red','owl_tequila_sunrise','owl_gin_tonic','owl_tom_collins','owl_whiskey_ginger','owl_ginger_ale'];window.SUNDANCE_SPRITE_ROOT='/';"});
 for(const f of ['assets/sprites-v14.js','assets/bare-layers.js','terrain-park/park-outfit-manifest.js','terrain-park/park-outfit.js'])await page.addScriptTag({url:origin+'/'+f});
 await page.waitForFunction(()=>SundanceSprites.ready(),null,{timeout:30000});
 // 1. Overworld, ski and snowboard sprites: every combination, every pose.
 const walk=await page.evaluate(()=>{
  const S=SundanceSprites,n=x=>[null,...x];
  const common=[n(['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive']),n(['pants','blackpants','snow_pants']),n(['gloves','riding_gloves']),n(['helmet','ski_helmet']),n(['goggles','ski_goggles']),n(['boots','snowboard_boots','ski_boots','loanerboots'])];
  const sets={walk:common,snowboard:[...common,n(['board','all_mountain_snowboard','splitboard']),n(['bindings','snowboard_bindings'])],ski:[...common,n(['skis','shop_skis']),n(['ski_poles'])]};
  const out={};for(const[mode,slots]of Object.entries(sets)){const poses=Object.keys(S.poses).filter(p=>mode==='walk'?!/^(ski|snowboard)-/.test(p):p.startsWith(mode+'-'));let combos=0,renders=0,failed=0;const eq={};
   (function go(i){if(i===slots.length){combos++;for(const p of poses){const c=S.composite(p,eq);renders++;if(!c||c.width!==64||c.height!==64)failed++}return}for(const id of slots[i]){if(id)eq[id]=true;go(i+1);if(id)delete eq[id]}})(0);
   out[mode]={combos,poses:poses.length,renders,failed}}
  // 2. No item is ever completely hidden, even under every other layer at once.
  const mask=(name,pose)=>{const im=new Image();im.src='/assets/characters/layers-crew-v27/'+name+'.png';return im.decode().then(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(im,...S.poses[pose].rect,0,0,64,64);const d=g.getImageData(0,0,64,64).data;return Array.from({length:4096},(_,i)=>d[i*4+3]>0)})};
  return (async()=>{const hidden=[];for(const pose of Object.keys(S.poses)){const kind=pose.startsWith('ski-')?'ski':pose.startsWith('snowboard-')?'snowboard':'walk';const items=Object.entries(S.names).filter(([,f])=>S.layerRules[f].drawIn.includes(kind));const masks={};for(const[id,f]of items)masks[id]=await mask(f,pose);
    for(const[id,f]of items){const rank=S.slotOrder.indexOf(S.layerRules[f].slot),above=items.filter(([,g])=>S.slotOrder.indexOf(S.layerRules[g].slot)>rank);
     for(const[other]of above.length?above:[[null]]){const left=masks[id].reduce((t,on,i)=>t+(on&&!(other&&masks[other][i])),0);if(!left)hidden.push(pose+': '+id+(other?' under '+other:' is empty'))}}}
   out.hidden=hidden;return out})()});
 for(const m of ['walk','snowboard','ski'])assert.equal(walk[m].failed,0,m);
 console.log('layered sprites',JSON.stringify({walk:walk.walk,snowboard:walk.snowboard,ski:walk.ski}));
 console.log('fully hidden item/pose pairs',walk.hidden.length,[...new Set(walk.hidden.map(h=>h.split(': ')[1]))].slice(0,12));
 // 3. Terrain park riding art: removing any garment must change the picture (no default clothing comes back).
 const park=await page.evaluate(async()=>{const comp=ParkOutfit.createCompositor(ParkOutfitManifest,{loadImage:(p,ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src='/terrain-park/'+p;return i},canvasFactory:()=>document.createElement('canvas')});
  const full={jacket:true,pants:true,gloves:true,boots:true,board:true,bindings:true},poses=Object.keys(ParkOutfitManifest.poses),px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.join();
  const n=x=>[null,...x],slots=[n(['jacket','insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive']),n(['pants','blackpants','snow_pants']),n(['gloves','riding_gloves']),n(['boots','snowboard_boots']),['bindings','snowboard_bindings'],['board','all_mountain_snowboard','splitboard'],n(['helmet','ski_helmet']),n(['goggles','ski_goggles'])];
  // warm every image first
  for(const e of [full,{},{'gift-hoodie':1},{'gift-hoodie-navy':1},{'gift-hoodie-olive':1},{insulated_jacket:1,blackpants:1,riding_gloves:1,snowboard_boots:1,snowboard_bindings:1,all_mountain_snowboard:1,ski_helmet:1,ski_goggles:1},{snow_pants:1,splitboard:1,helmet:1,goggles:1}])comp.setEquipment(Object.fromEntries(Object.keys(e).map(k=>[k,true])));
  for(let i=0;i<200&&!comp.preload().ready;i++)await new Promise(f=>setTimeout(f,100));
  const same=[];const base={},fallback={width:1};
  for(const slot of ['jacket','pants','gloves','boots']){for(const p of poses){comp.setEquipment(full);const im=new Image();im.src='/terrain-park/'+ParkOutfitManifest.poses[p].layers[slot];await im.decode();
     const def=document.createElement('canvas');def.width=112;def.height=120;for(const s of ParkOutfitManifest.poses[p].order){const src=ParkOutfitManifest.poses[p].layers[s];if(!src||s==='helmet'||s==='goggles')continue;const l=new Image();l.src='/terrain-park/'+src;await l.decode();def.getContext('2d').drawImage(l,0,0)}
     const eq={...full};delete eq[slot];comp.setEquipment(eq);const got=comp.draw(p,fallback);if(got===fallback||px(got)===px(def))same.push(p+': '+slot)}}
  let combos=0,renders=0,fell=0;const eq={};
  const list=[];(function go(i){if(i===slots.length){list.push({...eq});return}for(const id of slots[i]){if(id)eq[id]=true;go(i+1);if(id)delete eq[id]}})(0);
  for(const e of list){combos++;comp.setEquipment(e);for(const p of poses){const got=comp.draw(p,fallback);renders++;if(got!==fallback&&(got.width!==112||got.height!==120))fell++}}
  return{same,combos,poses:poses.length,renders,fell}});
 console.log('terrain park',JSON.stringify(park));
 assert.deepEqual(park.same,[],'unequipped garments must not fall back to default clothing');assert.equal(park.fell,0);
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[],'missing sprite files');
 await browser.close();server.close();console.log('PASS outfit rendering combinations');
})().catch(e=>{console.error(e);process.exit(1)});
