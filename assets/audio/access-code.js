/* Private household invitation authenticates network playback; the earned Staff Season Pass is a separate game gate. */
(function(root){'use strict';
const MAX=32*1024*1024,TTL=12*3600_000,KEY='sundance-extras-session-v2';
function createCodeSource({endpoint,audio,fetcher=root.fetch,storage=root.sessionStorage,clock=Date.now}){
 const url=new URL(endpoint);if(url.protocol!=='https:'||url.pathname!=='/'||url.username||url.password||url.search||url.hash)throw Error('Invalid extras service');
 let session=null,files=new Map(),epoch=0,authEpoch=0,pending=null;
 const valid=s=>s&&typeof s.token==='string'&&/^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/.test(s.token)&&s.token.length<1500&&Number.isFinite(s.expires)&&s.expires>clock()&&s.expires<=clock()+TTL+60000;
 try{const v=JSON.parse(storage?.getItem(KEY)||'null');if(valid(v))session=v;else storage?.removeItem(KEY)}catch{}
 function save(){try{if(valid(session))storage?.setItem(KEY,JSON.stringify(session));else storage?.removeItem(KEY)}catch{}}
 async function request(payload,signal){const response=await fetcher(url.href,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});if(!response.ok)throw Error('Private music unavailable.');const result=await response.json();if(!result?.ok)throw Error('Private music unavailable.');return result}
 function suspend(){epoch++;pending?.abort();pending=null;files.clear();audio.setRemoteSongs(null)}
 function disconnect(){authEpoch++;suspend();session=null;save()}
 async function unlock(code){disconnect();const v=authEpoch;if(typeof code!=='string'||!/^[-_A-Za-z0-9]{32,100}$/.test(code))return false;try{const r=await request({action:'unlock',code});if(v!==authEpoch||!valid(r))return false;session={token:r.token,expires:r.expires};save();return true}catch{return false}}
 async function restore(){if(!valid(session)){disconnect();return false}const v=epoch,controller=new AbortController();pending?.abort();pending=controller;try{const r=await request({action:'catalogue',token:session.token},controller.signal);if(v!==epoch||controller.signal.aborted)return false;
 const next=new Map(),duplicate=new Set();for(const x of Array.isArray(r.tracks)?r.tracks.slice(0,100):[]){if(!x||typeof x.id!=='string'||!/^[-_A-Za-z0-9]{1,120}$/.test(x.id)||x.name!==x.id+'.mp3'||!Number.isSafeInteger(x.size)||x.size<12||x.size>MAX||typeof x.title!=='string'||!x.title||x.title.length>180||typeof x.artist!=='string'||x.artist.length>180||!Number.isFinite(x.volume)||x.volume<0||x.volume>1)continue;if(next.has(x.id)||duplicate.has(x.id)){next.delete(x.id);duplicate.add(x.id);continue}next.set(x.id,{id:x.id,name:x.name,size:x.size,title:x.title,artist:x.artist,volume:x.volume})}
 if(!next.size)return false;files=next;audio.setRemoteSongs({origin:url.origin,tracks:[...files.values()].map(({id,title,artist,volume})=>({id,title,artist,volume})),load});return true
 }catch{if(v===epoch)suspend();return false}finally{if(pending===controller)pending=null}}
 async function load(id,signal){const row=files.get(id);if(!valid(session)||!row)throw Error('Private music unavailable.');const v=epoch,r=await request({action:'track',token:session.token,name:row.name},signal);if(v!==epoch||signal?.aborted||r.mime!=='audio/mpeg'||r.size!==row.size||!Number.isFinite(r.expires)||r.expires<clock()+10000||r.expires>clock()+16*60000)throw Error('Private music unavailable.');const u=new URL(r.url);if(u.origin!==url.origin||u.pathname!=='/stream'||u.searchParams.size!==1||u.hash||u.username||u.password||!/^[-_A-Za-z0-9]+\.[a-f0-9]{64}$/.test(u.searchParams.get('cap')||''))throw Error('Private music unavailable.');return {url:u.href,expires:r.expires}}
 return {unlock,restore,suspend,disconnect,authorized:()=>valid(session)&&files.size>0,hasSession:()=>!!valid(session)};
}
function createStaffGate(service,clock=Date.now){let earned=false,generation=0,work=Promise.resolve(),attempted=false,last=0;function activate(){const v=generation;return work.then(()=>{if(!earned||v!==generation||attempted||!service.hasSession())return false;attempted=true;last=clock();return service.restore()}).catch(()=>false)}
 function setStaffPass(value){const next=value===true;if(next===earned)return;earned=next;generation++;attempted=false;if(!earned){service.suspend();return}activate()}
 function invite(code){generation++;attempted=false;work=service.unlock(code).catch(()=>false);if(earned)activate();return work}
 function retry(){if(!earned)return;if(!service.hasSession()){if(attempted){attempted=false;service.disconnect()}return}if(!service.authorized()&&clock()-last>30000){attempted=false;activate()}}
 return {setStaffPass,invite,retry,authorized:()=>earned&&service.authorized(),settled:()=>work};
}
function consumeInvite(location,history){try{const u=new URL(location.href),hash=new URLSearchParams(u.hash.slice(1));if(!hash.has('invite'))return null;const value=hash.get('invite');hash.delete('invite');u.hash=hash.toString();history.replaceState(history.state,'',u.href);return /^[-_A-Za-z0-9]{32,100}$/.test(value||'')?value:null}catch{return null}}
root.createSundanceCodeSource=createCodeSource;root.createSundanceStaffGate=createStaffGate;
if(typeof module==='object'&&module.exports)module.exports={createCodeSource,createStaffGate,consumeInvite};
const config=root.SundanceExtrasConfig;if(!config?.endpoint||!root.document||!root.SundanceAudio||root.SundanceAudio.callMode?.())return;
let service;try{service=createCodeSource({endpoint:config.endpoint,audio:root.SundanceAudio})}catch{return}
const gate=createStaffGate(service);root.SundanceExtras={setStaffPass:gate.setStaffPass,retry:gate.retry,authorized:gate.authorized};const invite=consumeInvite(root.location,root.history);if(invite)gate.invite(invite);
})(globalThis);
