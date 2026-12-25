const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('dist/sw.js','utf8'),entries=JSON.parse(src.match(/const FILES=(\[.*?\]);/)[1]);
const origin='https://game.test',handlers={};
const cached=new Set(entries.map(p=>new URL(p,origin+'/').pathname));
const ctx={self:{location:{origin},registration:{scope:origin+'/'},addEventListener:(k,f)=>handlers[k]=f},URL,Response:{error:()=>({error:true}),redirect:(url,status)=>({url,status})},fetch:()=>Promise.reject(Error('offline')),caches:{match:async q=>{const path=new URL(typeof q==='string'?q:q.url).pathname;return cached.has(path)?{path}:undefined}},Promise};
vm.runInNewContext(src,ctx);
(async()=>{for(const p of entries)assert.ok(fs.existsSync('dist/'+p),'missing precached asset: '+p);
 for(const d of ['mandan-rhythm','ollie-simon','rj-rescue','nacho','snow-cannon','snowcat-territory','pipeline','gin-rummy','rob-race-lab','boot-hill','avalanche-lab','tom-goes-first']){
 let response;handlers.fetch({request:{method:'GET',mode:'navigate',url:origin+'/'+d+'/?embedded=1'},respondWith:p=>response=p});let r=await response;assert.ok(!r.error,d);assert.ok(r.path.endsWith('/'+d+'/index.html')||r.path.endsWith('/'+d+'/'));
 }
 console.log('PASS twelve minigame directory requests resolve cached index files; every precache path exists')
})().catch(e=>{console.error(e);process.exitCode=1});
