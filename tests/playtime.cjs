const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=['dialogue-sheet','trail-routes-v35','mountain-hubs-v50','bearclaw-rooms-v85','bearclaw-market-v87'].map(x=>fs.readFileSync('dist/assets/'+x+'.js','utf8')).join('\n')+'\n'+fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{},ctxCanvas=new Proxy({},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
function elem(){const classes=new Set();return {style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>{if(on===undefined)on=!classes.has(k);on?classes.add(k):classes.delete(k)}},dataset:{},children:[],append:noop,appendChild:noop,remove:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,querySelector:()=>elem(),querySelectorAll:()=>[],getContext:()=>ctxCanvas,focus:noop,click:noop,innerHTML:'',textContent:'',value:''}}
function boot(cache,fail=()=>false){const elements=new Map(),doc={querySelector:k=>elements.get(k)||elements.set(k,elem()).get(k),querySelectorAll:()=>[],createElement:elem,getElementById:elem,addEventListener:noop};
 const c=vm.createContext({window:{addEventListener:noop},addEventListener:noop,document:doc,localStorage:{getItem:k=>cache.has(k)?cache.get(k):null,setItem:(k,v)=>{if(fail(k,String(v),'set'))throw Error('quota');cache.set(k,String(v))},removeItem:k=>{if(fail(k,null,'remove'))throw Error('quota');cache.delete(k)},get length(){return cache.size},key:i=>[...cache.keys()][i]},requestAnimationFrame:noop,navigator:{},performance:{now:()=>1000},location:{origin:'https://game.local',search:'',pathname:'/index.html'},console,setTimeout:noop,clearTimeout:noop,setInterval:noop});vm.runInContext(source,c);return s=>vm.runInContext(s,c)}
const cache=new Map([['sundance-v10-ready','yes'],['sundance-v10-progress',JSON.stringify({playSeconds:3661,coins:9})]]);
let r=boot(cache);
assert.equal(r('totalPlaySeconds'),3661,'existing saves migrate elapsed time');
assert.match(r('statsHTML()'),/TIME PLAYED<\/span><b data-playtime>1:01:01/);
r("gameFontsReady=true;gotReady=true;saveWritesPaused=false;screen='stats';trackPlayClock(16000,1.5)");
assert.equal(r('totalPlaySeconds'),3662.5);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).totalPlaySeconds,3662);
assert.equal(JSON.parse(cache.get('sundance-v10-progress')).coins,9);
r("screen='title';trackPlayClock(18000,2);screen='stats';document.hidden=true;trackPlayClock(20000,2);document.hidden=false;trackPlayClock(100000,80)");
assert.equal(r('totalPlaySeconds'),3662.5,'title, hidden and long suspension do not count');
r("screen='stats';trackPlayClock(101000,1);persistPlayClock()");
r=boot(cache);assert.equal(r('totalPlaySeconds'),3663,'saved clock restored');
assert.match(r('slotSummary({data:{"sundance-v10-progress":JSON.stringify({totalPlaySeconds:3663})},coins:9})'),/1:01:03 played/);
r=boot(new Map());assert.equal(r('totalPlaySeconds'),0,'new save starts at zero');
console.log('PASS per-save gameplay clock: legacy migration, live display, regular and explicit persistence, background/title suspension, independent new save');
