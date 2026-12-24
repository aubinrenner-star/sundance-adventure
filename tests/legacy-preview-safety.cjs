const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const aliases=['opening-v10.html','ski-school-v11.html','ride-v12.html','creekside-v13.html'];
for(const alias of aliases){
 const html=fs.readFileSync('dist/'+alias,'utf8');let nav=[];
 const script=html.split('<script>')[1].split('</script>')[0];
 const keys=new Map([['sundance-v10-progress','{"coins":37}'],['sundance-v10-pass','yes'],['sundance-named-saves-v1','preserve'],['sundance-v10-backup','preserve']]);
 const snapshot=JSON.stringify([...keys]);
 vm.runInNewContext(script,{location:{pathname:'/'+alias,search:'?fresh=1',replace:x=>nav.push(x)},localStorage:{getItem:k=>keys.get(k),setItem:(k,v)=>keys.set(k,v),removeItem:k=>keys.delete(k),clear:()=>keys.clear()}});
 assert.deepEqual(nav,['./index.html?build=251']);assert.equal(JSON.stringify([...keys]),snapshot);
 assert.match(html,/http-equiv="refresh" content="0; url=\.\/index\.html\?build=251"/);
 assert.ok(!html.includes('freshStart')&&!html.includes('localStorage'));
}
const handlers={},scope='https://game.test/';let fetched=0;
const fake={self:{location:{origin:'https://game.test'},registration:{scope},addEventListener:(n,h)=>handlers[n]=h},Response:{redirect:(url,status)=>({url,status})},URL,fetch:()=>{fetched++;return Promise.reject(Error('offline'))},caches:{match:()=>Promise.resolve({cached:true})},Promise};
vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),fake);
(async()=>{for(const alias of aliases){let resp;handlers.fetch({request:{method:'GET',url:scope+alias+'?fresh=1',mode:'navigate'},respondWith:p=>resp=p});assert.deepEqual(await resp,{url:scope+'index.html?build=251',status:302});}assert.equal(fetched,0);let resp;handlers.fetch({request:{method:'GET',url:scope+'index.html?build=251',mode:'navigate'},respondWith:p=>resp=p});assert.equal((await resp).cached,true);console.log('PASS four legacy aliases preserve seeded saves, drop reset flags and bypass stale cached destructive previews even offline; canonical offline fallback intact')})().catch(e=>{console.error(e);process.exitCode=1});
