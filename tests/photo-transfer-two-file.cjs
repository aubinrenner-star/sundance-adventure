'use strict';
// Exercise actual save-host functions on all entry points, and real PNG byte transport;
// independent key/value stores model two browsers, not physical IndexedDB or file pickers.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas');
const A=require('../dist/assets/photo/album.js'),noop=()=>{};
const g=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);on?classes.add(k):classes.delete(k)}},dataset:{},children:[],append:noop,appendChild:noop,remove:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,querySelector:()=>elem(),querySelectorAll:()=>[],getContext:()=>g,focus:noop,click:noop,innerHTML:'',textContent:'',value:'',getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}}
function boot(file,cache,fail=()=>false){const elements=new Map(),document={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};const source=fs.readFileSync('dist/assets/photo/album.js','utf8')+'\n'+"const SundancePhoto={create(host){globalThis.testPhotoHost=host;return {signature:()=>0,stage:'',input(){},count:()=>0}}};"+'\n'+['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/'+file,'utf8').split('<script>').at(-1).split('</script>')[0];
 const c=vm.createContext({window:{addEventListener:noop},addEventListener:noop,document,localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail(k,String(v),'set'))throw Error('quota');cache.set(k,String(v))},removeItem:k=>{if(fail(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin:'https://game.local',search:'',pathname:'/'+file},console,setTimeout:noop,clearTimeout:noop,setInterval:noop});vm.runInContext(source,c);return s=>vm.runInContext(s,c)}
function image(color){const c=createCanvas(160,120),g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,160,120);g.fillStyle='#f4f7fb';g.fillRect(8,8,40,20);return c.toBuffer('image/png')}
const rows=A.sanitize([{id:'p-test-transfer-one',seq:1,area:'schoolApproach',place:'Village',mode:'selfie',who:['blake'],caption:'First snow'},{id:'p-test-transfer-two',seq:2,area:'midway',place:'Midway',mode:'landscape',caption:'Blue sky'}]);
const blobs=rows.map((_,i)=>image(i?'#126291':'#ba4536'));
const makeStore=()=>{const map=new Map();return {map,put:async(k,v)=>map.set(k,v),get:async k=>map.get(k)||null,remove:async k=>map.delete(k)}};
const P='sundance-v10-progress',N='sundance-named-saves-v1';
const json=x=>JSON.stringify(x),arg=x=>JSON.stringify(json(x));
const parse=(r,expr)=>JSON.parse(r('JSON.stringify('+expr+')'));
(async()=>{
 for(const file of ['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html']){
  const origin=new Map(),from=makeStore();
  let r=boot(file,origin);r("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=72;enter('ticketApproach',234,160);close();saveProgress();saveLocation()");
  assert(r('testPhotoHost.commit('+json(rows)+')'));
  await Promise.all(rows.map((row,i)=>from.put(row.id,new Blob([blobs[i]],{type:'image/png'}))));
  assert(r("saveNamedSlot('Winter photos')"));r('saveWritesPaused=true');const backup=JSON.parse(r('buildBackup()'));
  const album=await A.exportAlbum(rows,from);assert.equal(album.count,2);assert.equal(album.missing,0);
  // The save's metadata must be present but the pixel payload must not be silently embedded.
  assert.deepEqual(JSON.parse(backup.current.data[P]).photoAlbum,rows);
  assert(!json(backup).includes(blobs[0].toString('base64')));
  // Import a game into a different independent browser; unrelated active progress remains intact.
  const target=new Map(),to=makeStore();const reloadHost=file==='finale-preview.html'?file:'index.html';r=boot(file,target);r("gameFontsReady=true;gotReady=true;saveFlag('sundance-v10-ready');coins=5;saveProgress();saveLocation()");
  const active=parse(r,'activeData()');assert(r('restoreBackup('+arg(backup)+')'));assert.deepEqual(parse(r,'activeData()'),active);
  const slots=JSON.parse(target.get(N));const slot=slots.findIndex(s=>s.name==='Winter photos');assert(slot>=0);
  assert.deepEqual(JSON.parse(slots[slot].data[P]).photoAlbum,rows);assert.equal(to.map.size,0);
  assert(r('restoreNamedSlot('+slot+',false)'));r=boot(reloadHost,target);assert.deepEqual(parse(r,'photoAlbum'),rows);assert.equal(r('coins'),72);
  const noPixels=await A.exportAlbum(parse(r,'photoAlbum'),to);assert.deepEqual([noPixels.count,noPixels.missing],[0,2]);
  // Import album file after loading game. Duplicate metadata preserved; missing pixel bytes restored.
  const moved=await A.importAlbum(album.text,parse(r,'photoAlbum'),to);assert.deepEqual([moved.added,moved.restored,moved.bad,moved.full],[0,2,0,0]);assert.deepEqual(moved.rows,rows);assert(r('testPhotoHost.commit('+json(moved.rows)+')'));
  for(let i=0;i<rows.length;i++)assert.deepEqual(Buffer.from(await (await to.get(rows[i].id)).arrayBuffer()),blobs[i]);
  // Re-import remains idempotent; actual same-device reload retains exact captions/progress.
  const again=await A.importAlbum(album.text,parse(r,'photoAlbum'),to);assert.deepEqual([again.added,again.restored],[0,0]);r=boot(reloadHost,target);assert.equal(r('coins'),72);assert.deepEqual(parse(r,'photoAlbum'),rows);
  // Partial album restore is additive: already-present blob remains byte-identical.
  await to.remove(rows[1].id);const partial=await A.importAlbum(album.text,rows,to);assert.deepEqual([partial.added,partial.restored],[0,1]);assert.deepEqual(Buffer.from(await (await to.get(rows[0].id)).arrayBuffer()),blobs[0]);
  // A broken second picture does not delete or overwrite any good original image.
  const malformed=JSON.parse(album.text);malformed.photos[1].png='invalid';const rejected=await A.importAlbum(json(malformed),rows,to);assert.equal(rejected.bad,1);assert.equal(rejected.rows.length,2);assert.deepEqual(Buffer.from(await (await to.get(rows[1].id)).arrayBuffer()),blobs[1]);
  console.log('PASS',file,'named save + distinct album import; preserved coins/metadata, byte-identical PNGs, missing pixel warning count, reload, no duplicate or overwrite');
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
