/* Photo album persistence. Pixels live in IndexedDB; each save keeps only small metadata rows. */
(function(root){'use strict';
const DB='sundance-photos-v1',STORE='images',MAX_PHOTOS=120,MAX_BYTES=200000;
const MODES=['landscape','object','portrait','selfie','group'];
const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function cleanRow(r){
 if(!r||typeof r!=='object'||!/^p-[a-z0-9-]{6,60}$/.test(r.id))return null;
 const outfit={};for(const [k,v] of Object.entries(r.outfit||{}))if(v===true&&/^[\w-]{1,40}$/.test(k))outfit[k]=true;
 return {id:r.id,seq:Number.isInteger(r.seq)&&r.seq>0?r.seq:1,at:Number.isFinite(r.at)?r.at:0,played:Number.isFinite(r.played)?Math.round(r.played):0,
  area:text(r.area,40),scene:text(r.scene,60),place:text(r.place,40),mode:MODES.includes(r.mode)?r.mode:'landscape',pose:text(r.pose,20)||'classic',
  who:Array.isArray(r.who)?r.who.filter(x=>typeof x==='string').map(x=>x.slice(0,24)).slice(0,16):[],outfit,caption:text(r.caption,28)}
}
function sanitize(list){
 const seen=new Set(),out=[];
 for(const raw of Array.isArray(list)?list:[]){const r=cleanRow(raw);if(r&&!seen.has(r.id)){seen.add(r.id);out.push(r)}}
 return out.sort((a,b)=>a.seq-b.seq||a.at-b.at).slice(0,MAX_PHOTOS)
}
const newId=()=>'p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
const nextSeq=list=>list.reduce((n,r)=>Math.max(n,r.seq),0)+1;
/* Is this image still used by any save on this device (named, autosave, recovery, active)? */
function referenced(id,storage){
 for(let i=0;i<storage.length;i++)if(String(storage.getItem(storage.key(i))||'').includes(id))return true;
 return false
}
function createStore(idb=root.indexedDB){
 let opening=null;
 function db(){
  if(!idb)return Promise.reject(Error('Photo storage is not available in this browser.'));
  if(!opening)opening=new Promise((ok,no)=>{const q=idb.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE);q.onsuccess=()=>{q.result.onversionchange=()=>{q.result.close();opening=null};ok(q.result)};q.onerror=()=>{opening=null;no(q.error)};q.onblocked=()=>{opening=null;no(Error('Photo storage is busy.'))}});
  return opening
 }
 async function run(mode,work){
  const d=await db();
  return new Promise((ok,no)=>{const t=d.transaction(STORE,mode);let req;t.oncomplete=()=>ok(req?.result);t.onerror=t.onabort=()=>no(t.error||Error('Photo storage failed.'));try{req=work(t.objectStore(STORE))}catch(e){no(e)}})
 }
 return {
  async put(id,blob){
   const bytes=await blob.arrayBuffer();await run('readwrite',s=>s.put(bytes,id));
   const back=await run('readonly',s=>s.get(id));if(!back||back.byteLength!==bytes.byteLength)throw Error('Photo was not stored.')
  },
  async get(id){const bytes=await run('readonly',s=>s.get(id));return bytes?new Blob([bytes],{type:'image/png'}):null},
  remove:id=>run('readwrite',s=>s.delete(id))
 }
}
const b64=async blob=>{const a=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode(...a.subarray(i,i+0x8000));return btoa(s)};
function pngBytes(data){
 const s=atob(data),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
 const sig=[137,80,78,71,13,10,26,10];const v=new DataView(a.buffer);
 if(a.length<33||a.length>MAX_BYTES||sig.some((n,i)=>a[i]!==n)||v.getUint32(16)!==160||v.getUint32(20)!==120)throw Error('Not a Sundance photo');
 return a
}
async function exportAlbum(rows,store){
 const photos=[];let missing=0;
 for(const meta of rows){const blob=await store.get(meta.id);if(blob)photos.push({meta,png:await b64(blob)});else missing++}
 return {text:JSON.stringify({game:'sundance-adventure',kind:'photo-album',format:1,photos}),count:photos.length,missing}
}
/* Adds only. Returns the new metadata list; the caller commits it to the save. */
async function importAlbum(json,rows,store){
 let file;try{if(json.length>4e7)throw 0;file=JSON.parse(json)}catch{throw Error('That file is not a readable album.')}
 if(file?.game!=='sundance-adventure'||file.kind!=='photo-album'||file.format!==1||!Array.isArray(file.photos))throw Error('That file is not a Sundance photo album.');
 const next=[...rows],have=new Set(rows.map(r=>r.id));let added=0,restored=0,bad=0,full=0;
 for(const item of file.photos){
  const meta=cleanRow(item?.meta);let bytes;try{bytes=pngBytes(item.png)}catch{bad++;continue}
  if(!meta){bad++;continue}
  const listed=have.has(meta.id),stored=await store.get(meta.id);
  if(listed&&stored)continue;
  if(!listed&&next.length>=MAX_PHOTOS){full++;continue}
  if(!stored)await store.put(meta.id,new Blob([bytes],{type:'image/png'}));
  if(listed){restored++;continue}
  next.push(meta);have.add(meta.id);added++
 }
 return {rows:sanitize(next),added,restored,bad,full}
}
root.SundancePhotoAlbum={MAX_PHOTOS,sanitize,cleanRow,newId,nextSeq,referenced,createStore,exportAlbum,importAlbum};
if(typeof module==='object'&&module.exports)module.exports=root.SundancePhotoAlbum;
})(typeof globalThis==='object'?globalThis:this);
