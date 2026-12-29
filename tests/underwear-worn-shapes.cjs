const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const hosts=['index.html','new-game.html','sprite-repair-v14.html','finale-preview.html','assets/sprites-v14.js'];
const colors={'gift-panties':[[75,20,43],[161,34,76],[218,79,116],[245,133,161]],'gift-boxers':[[18,30,58],[39,63,114],[79,107,162],[145,188,221]]};
const assetRoot='dist/assets/characters/layers-crew-v27',names=['base','ski-swap-jacket','staff-issued-reds','lost-and-founds-gloves','rental-retirees','bike-helmet','fog-machines-goggles'];
function wrap(c){const raw=c.getContext.bind(c);c.getContext=(...args)=>{const g=raw(...args);return new Proxy(g,{get(t,k){if(k==='drawImage')return(im,...a)=>t.drawImage(im.actual||im,...a);const v=t[k];return typeof v==='function'?v.bind(t):v},set(t,k,v){t[k]=v;return true}})};return c}
async function runtime(host){const images={};for(const n of names)images[n+'.png']=await loadImage(path.join(assetRoot,n+'.png'));
 class Img{set src(v){this.actual=images[v.split('/').at(-1)];this.complete=!!this.actual;this.naturalWidth=this.actual?.width;this.naturalHeight=this.actual?.height;}}
 const src=fs.readFileSync('dist/'+host,'utf8'),start=src.indexOf('const SundanceSprites = (() => {'),end=src.indexOf('\n})();',start)+6,cx=vm.createContext({DRINK_KINDS:[],Image:Img,document:{createElement:()=>wrap(createCanvas(64,64))},console});vm.runInContext(src.slice(start,end),cx);
 const render=(key,eq)=>{const c=vm.runInContext('SundanceSprites.composite('+JSON.stringify(key)+','+JSON.stringify(eq)+')',cx);assert.ok(c,'actual composite '+host+' '+key);return Buffer.from(c.getContext('2d').getImageData(0,0,64,64).data)};
 return {render,poses:JSON.parse(vm.runInContext('JSON.stringify(Object.keys(SundanceSprites.poses))',cx))}
}
const count=(buf,pal,y0=0,y1=64)=>{let n=0;for(let y=y0;y<y1;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;if(buf[i+3]&&pal.some(p=>p.every((v,j)=>buf[i+j]===v)))n++}return n};
for(const host of hosts)test(host+' actual worn underwear across 20 poses, jacket and outer pants combinations',async()=>{
 const {render,poses}=await runtime(host);assert.equal(poses.length,20);
 for(const key of poses)for(const jacket of [false,true]){
  const eq={helmet:true,goggles:true,gloves:true,boots:true,...(jacket?{jacket:true}:{})},base=render(key,eq),covered=render(key,{...eq,pants:true});
  const panties=render(key,{...eq,'gift-panties':true}),boxers=render(key,{...eq,'gift-boxers':true});
  for(const [id,b] of [['gift-panties',panties],['gift-boxers',boxers]]){
   assert.notDeepEqual(b,base,'equipped shape visible '+host+' '+key+' '+id);assert.ok(count(b,colors[id])>0);
   assert.deepEqual(render(key,{...eq,pants:true,[id]:true}),covered,'outer pants completely conceal underwear');
   for(let i=0;i<b.length;i+=4){assert.equal(b[i+3],base[i+3],'unchanged silhouette alpha');const y=Math.floor(i/4/64);if(y<34||y>46)assert.deepEqual(b.subarray(i,i+4),base.subarray(i,i+4),'no change outside waist');
   }
  }
  assert.notDeepEqual(panties,boxers);
  if(key==='n-idle'&&!jacket){assert.ok(count(panties,colors['gift-panties'],37,40)>count(panties,colors['gift-panties'],43,46),'rear waistband wider than lower strip')}
 }
});
