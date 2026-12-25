const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/assets/photo/album.js','utf8')+'\n'+"const SundancePhoto={create(host){globalThis.testPhotoHost=host;return {signature:()=>0,stage:'',input(){},count:()=>0}}};"+'\n'+['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},ctxCanvas=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);on?classes.add(k):classes.delete(k)}},dataset:{},children:[],append:noop,appendChild:noop,remove:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,querySelector:()=>elem(),querySelectorAll:()=>[],getContext:()=>ctxCanvas,focus:noop,click:noop,innerHTML:'',textContent:'',value:''}}
function boot(cache,fail=()=>false){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},addEventListener:noop,document:doc,localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail(k,String(v),'set'))throw Error('quota');cache.set(k,String(v))},removeItem:k=>{if(fail(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console,setTimeout:noop,clearTimeout:noop,setInterval:noop});vm.runInContext(source,c);return s=>vm.runInContext(s,c)}

const row={id:'p-review-1234',seq:1,who:['blake'],mode:'selfie'};
const cache=new Map([['sundance-v10-ready','yes'],['sundance-v10-progress',JSON.stringify({playSeconds:3661,totalPlaySeconds:4000,coins:9})]]);
let r=boot(cache);r('saveWritesPaused=false');
assert(r('testPhotoHost.commit('+JSON.stringify([row])+')'));
const p=JSON.parse(cache.get('sundance-v10-progress'));assert.equal(p.totalPlaySeconds,4000);assert.equal(p.coins,9);assert.equal(p.photoAlbum[0].id,row.id);
r=boot(cache);assert.equal(r('photoAlbum.length'),1);assert.equal(r('totalPlaySeconds'),4000);
r('saveWritesPaused=false');const orig=r('testPhotoHost.token()');r('replaceActive({},"photo test")');assert.notEqual(r('testPhotoHost.token()'),orig);
r=boot(cache);assert.equal(r('photoAlbum.length'),0);assert(r('testPhotoHost.referenced("p-review-1234")'),'archived save still references image');
const bad=new Map([['sundance-v10-ready','yes'],['sundance-v10-progress',JSON.stringify({photoAlbum:[row]})]]);
r=boot(bad,k=>k==='sundance-v10-progress');r('saveWritesPaused=false');assert.equal(r('testPhotoHost.commit([])'),false);assert.equal(r('photoAlbum.length'),1);
console.log('PASS actual save host per-save metadata, archive reference, rollback and preserved Build287 time');
