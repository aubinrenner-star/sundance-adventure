/* Private, device-local file import. No upload, remote URL, or song source is requested. */
(function(root){
'use strict';
const MAX_FILE=40*1024*1024,MAX_ZIP=1200*1024*1024,MAX_TOTAL=1024*1024*1024;
const MIME={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg'};
const tracks=()=>root.SundanceAudioManifest?.playlist||[];
function identify(name,manifest=tracks()){
 const leaf=name.split('/').pop()||'',m=/^(.*)\.(mp3|m4a|aac|wav|ogg)$/i.exec(leaf);if(!m)return null;
 const stem=m[1],ext=m[2].toLowerCase();
 // Accept exact registered IDs and the private catalogue's Artist — Title filenames.
 // Normalize punctuation/accents only, and reject ambiguous names, never guess a track.
 const norm=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const key=norm(stem),exact=manifest.find(t=>stem===t.id||stem.startsWith(t.id+'_')||stem.startsWith(t.id+' '));
 const matches=exact?[exact]:key?manifest.filter(t=>t.artist&&t.title&&(key===norm(t.artist+' '+t.title)||key===norm(t.title+' '+t.artist))):[];
 return matches.length===1?{id:matches[0].id,type:MIME[ext]}:null;
}
const read=async(blob,offset,len)=>new Uint8Array(await blob.slice(offset,offset+len).arrayBuffer()),view=u=>new DataView(u.buffer,u.byteOffset,u.byteLength);
const CRC_TABLE=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?(n>>>1)^0xedb88320:n>>>1;return n>>>0});
function crc32(a){let c=0xffffffff;for(let i=0;i<a.length;i++)c=CRC_TABLE[(c^a[i])&255]^(c>>>8);return (c^0xffffffff)>>>0}
function validAudio(a,type){
 if(a.length<12)return false;
 if(type==='audio/mpeg')return (a[0]===73&&a[1]===68&&a[2]===51)||(a[0]===255&&(a[1]&224)===224);
 if(type==='audio/wav')return String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WAVE';
 if(type==='audio/mp4')return String.fromCharCode(...a.slice(4,8))==='ftyp';
 if(type==='audio/ogg')return String.fromCharCode(...a.slice(0,4))==='OggS';
 if(type==='audio/aac')return a[0]===255&&(a[1]&240)===240;
 return false;
}
async function readZip(blob,manifest=tracks()){
 if(blob.size>MAX_ZIP||blob.size<22)throw Error('ZIP size is not supported.');
 const tail=await read(blob,Math.max(0,blob.size-65557),Math.min(blob.size,65557)),v=view(tail);let end=-1;
 for(let i=tail.length-22;i>=0;i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===tail.length){end=i;break}
 if(end<0)throw Error('This is not a complete ZIP file.');
 const count=v.getUint16(end+10,true),length=v.getUint32(end+12,true),offset=v.getUint32(end+16,true);
 if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||v.getUint16(end+8,true)!==count||count===65535||count>2000||length>4*1024*1024||offset+length>blob.size)throw Error('Unsupported ZIP format.');
 const dir=await read(blob,offset,length),d=view(dir);const result=[];let p=0,total=0;const ids=new Set();
 for(let i=0;i<count;i++){
  if(p+46>dir.length||d.getUint32(p,true)!==0x02014b50)throw Error('Damaged ZIP directory.');
  const flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),crc=d.getUint32(p+16,true),compressed=d.getUint32(p+20,true),size=d.getUint32(p+24,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),start=d.getUint32(p+42,true);
  if(p+46+nl+xl+cl>dir.length)throw Error('Damaged ZIP filename.');
  const name=new TextDecoder().decode(dir.slice(p+46,p+46+nl));p+=46+nl+xl+cl;
  if(name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||name.startsWith('__MACOSX/'))continue;
  const match=identify(name,manifest);if(!match)continue;
  if(ids.has(match.id))throw Error('Duplicate track '+match.id+'.');
  if(flags&1||![0,8].includes(method)||size===0||size>MAX_FILE||compressed>MAX_FILE||start+30+compressed>offset)throw Error('Unsupported or oversized track '+match.id+'.');
  total+=size;if(total>MAX_TOTAL)throw Error('Too much audio for a single import.');
  ids.add(match.id);result.push({...match,size,compressed,method,crc,start,offset});
 }
 if(!result.length)throw Error('No matching track IDs found in the ZIP.');
 return result;
}
async function extract(blob,item){
 const h=await read(blob,item.start,30),v=view(h);if(h.length!==30||v.getUint32(0,true)!==0x04034b50||v.getUint16(8,true)!==item.method)throw Error('Damaged track header.');
 const start=item.start+30+v.getUint16(26,true)+v.getUint16(28,true);if(start+item.compressed>item.offset)throw Error('Damaged track data.');
 let data=blob.slice(start,start+item.compressed),bytes;
 if(item.method===8){
  let dec;try{dec=new DecompressionStream('deflate-raw')}catch{throw Error('This browser cannot unpack compressed ZIPs. Unzip in Files, then select the audio files.')}
  const reader=data.stream().pipeThrough(dec).getReader();const output=new Uint8Array(item.size);let used=0;
  try{while(true){const chunk=await reader.read();if(chunk.done)break;if(used+chunk.value.length>output.length)throw Error('Track expands beyond declared size.');output.set(chunk.value,used);used+=chunk.value.length}}finally{reader.cancel().catch(()=>{})}
  if(used!==output.length)throw Error('Incomplete track.');bytes=output;
 }else bytes=new Uint8Array(await data.arrayBuffer());
 if(bytes.length!==item.size||crc32(bytes)!==item.crc||!validAudio(bytes,item.type))throw Error('Damaged or unsupported audio: '+item.id+'.');
 return new Blob([bytes],{type:item.type});
}
function database(){
 return new Promise((resolve,reject)=>{if(!root.indexedDB){reject(Error('Private audio storage is unavailable.'));return}
  const suffix=root.location?.pathname?.includes('audio-import-review')?'-review':'';
  const req=root.indexedDB.open('sundance-private-audio-v1'+suffix,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'});
  req.onerror=()=>reject(req.error||Error('Could not open private audio storage.'));
  req.onsuccess=()=>resolve(req.result);req.onblocked=()=>reject(Error('Close other game tabs and try again.'));
 });
}
async function transaction(mode,action){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('tracks',mode);let result;tx.oncomplete=()=>resolve(result?.result);tx.onerror=()=>reject(tx.error||Error('Could not save recordings.'));tx.onabort=()=>reject(tx.error||Error('Audio storage was interrupted.'));try{result=action(tx.objectStore('tracks'))}catch(e){try{tx.abort()}catch{}reject(e)}})}finally{db.close()}}
const urls=new Map();
async function refresh(){
 const list=await transaction('readonly',s=>s.getAll()),allowed=new Set(tracks().map(t=>t.id));
 const entries=[];for(const item of list||[]){if(!allowed.has(item.id)||!(item.audio instanceof Blob)||item.audio.size>MAX_FILE)continue;let u=urls.get(item.id);if(!u){u=root.URL.createObjectURL(item.audio);urls.set(item.id,u)}entries.push([item.id,u])}
 root.SundanceAudio?.setLocalSongs?.(entries);return entries.length;
}
async function put(id,audio){await transaction('readwrite',s=>s.put({id,audio}));const prior=urls.get(id);if(prior){urls.delete(id);setTimeout(()=>root.URL.revokeObjectURL(prior),1500)}}
async function importFiles(files,onProgress=()=>{}){
 const manifest=tracks(),inputs=Array.from(files||[]),results={saved:0,skipped:0,errors:[],available:0};if(!inputs.length)return results;
 const zip=inputs.length===1&&/\.zip$/i.test(inputs[0].name);
 let work=[];
 if(zip){const f=inputs[0],entries=await readZip(f,manifest);work=entries.map(e=>({id:e.id,type:e.type,get:()=>extract(f,e)}))}
 else for(const f of inputs){const meta=identify(f.name,manifest);if(!meta){results.skipped++;continue}if(f.size>MAX_FILE||f.size<12){results.errors.push(meta.id+': file size not supported');continue}
  work.push({...meta,get:async()=>{const bytes=await read(f,0,Math.min(32,f.size));if(!validAudio(bytes,meta.type))throw Error('Not a supported audio file.');return f.slice(0,f.size,meta.type)}})}
 if(!work.length)throw Error('No matching track IDs selected.');
 const done=new Set();for(const [i,item] of work.entries()){
  onProgress(i+1,work.length);if(done.has(item.id)){results.skipped++;continue}
  try{const audio=await item.get();await put(item.id,audio);done.add(item.id);results.saved++}catch(e){results.errors.push(item.id+': '+e.message)}
 }
 try{await root.navigator?.storage?.persist?.()}catch{}
 results.available=await refresh();return results;
}
async function clear(){root.SundanceAudio?.stopIpod?.();await transaction('readwrite',s=>s.clear());root.SundanceAudio?.setLocalSongs?.([]);for(const u of urls.values())root.URL.revokeObjectURL(u);urls.clear()}
root.SundanceLocalAudio=Object.freeze({identify,readZip,extract,crc32,importFiles,refresh,clear});
if(typeof module==='object'&&module.exports)module.exports=root.SundanceLocalAudio;
if(root.document)refresh().catch(()=>{});
})(globalThis);
