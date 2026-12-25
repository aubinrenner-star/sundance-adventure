// One failed download must not discard the rest, and a later visit only fetches what is missing.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
(async()=>{
 const store=new Map(),on={};let broken=true,calls=[],active=0,peak=0;
 const cache={match:async k=>store.get(k),put:async(k,v)=>{store.set(k,v)}};
 const c=vm.createContext({self:{addEventListener:(k,f)=>on[k]=f,skipWaiting(){},location:{origin:'x'},clients:{claim(){}}},caches:{open:async()=>cache},Promise,Error,Set,Array,setTimeout:f=>setImmediate(f),
  fetch:async f=>{calls.push(f);peak=Math.max(peak,++active);await new Promise(r=>setImmediate(r));active--;return {ok:!(broken&&f.endsWith('pose-3.png'))}}});
 vm.runInContext(fs.readFileSync('dist/sw.js','utf8'),c);const total=vm.runInContext('FILES.length',c);
 const install=()=>{let p;on.install({waitUntil:x=>p=x});return p};
 await assert.rejects(install(),/incomplete: 1 files/);assert.equal(store.size,total-1);assert(peak<=6);assert.equal(calls.length,total+2);
 broken=false;calls=[];await install();assert.equal(store.size,total);assert.equal(calls.length,1);
 console.log('PASS '+total+' offline files, at most 6 at once, resumes after a failure.');
})().catch(e=>{console.error(e);process.exit(1)});
