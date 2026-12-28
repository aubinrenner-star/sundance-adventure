'use strict';
// Native-canvas render of original approved artwork, without writing any body-art assets.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Image,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist/terrain-park'),images=[];
function LocalImage(){
 const im=new Image();
 Object.defineProperty(im,'src',{set(v){const f=path.resolve(root,v.split('?')[0]);assert.ok(fs.existsSync(f),'missing '+v);Object.getOwnPropertyDescriptor(Image.prototype,'src').set.call(im,fs.readFileSync(f));images.push(im)},get(){return ''}});
 return im
}
const C=vm.createContext({console,Image:LocalImage,document:{createElement:n=>createCanvas(112,120)}});C.window=C;C.globalThis=C;
for(const f of ['../assets/bare-layers.js','baby-trick-art.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C);
const run=x=>vm.runInContext(x,C);
const base={jacket:true,gloves:true,boots:true,board:true,bindings:true};
const uid=['gift-boxers','gift-panties'];
const palette={ 'gift-boxers':[[26,38,65],[44,67,111],[78,103,154]],'gift-panties':[[103,31,54],[158,45,76],[211,78,109]] };
async function render(eq,view,t,actor='blake'){
 C.eq=eq;
 // Load just the art used by the requested move through actual renderer.
 run(`BabyTrickArt.preloadBlake(eq,"${view}")`);await Promise.all(images.map(im=>im.decode()));
 C.canvas=createCanvas(240,240);C.g=C.canvas.getContext('2d');
 let ok=run(`BabyTrickArt.drawFrame(g,"${actor}","fullmoon",${t},120,120,${view==='rear'?112:80},eq,"${view}")`);
 if(!ok||actor==='aubin'){await Promise.all(images.map(im=>im.decode()));ok=run(`BabyTrickArt.drawFrame(g,"${actor}","fullmoon",${t},120,120,${view==='rear'?112:80},eq,"${view}")`)}
 assert.ok(ok,'actual art failed '+view+' '+t+' '+JSON.stringify(eq));
 return Buffer.from(C.g.getImageData(0,0,240,240).data)
}
const pixels=(data,pal)=>{let n=0;for(let i=0;i<data.length;i+=4)if(data[i+3]&&pal.some(c=>data[i]===c[0]&&data[i+1]===c[1]&&data[i+2]===c[2]))n++;return n};
const cut=(data,y)=>data.subarray(y*240*4);
(async()=>{
 for(const view of ['rear','profile']){
  const phase=[.12,.34,.5,.66,.85],baseline=await render({...base,pants:true},view,.12);
  for(const outer of ['pants','blackpants','snow_pants']){
   const clothed={...base,[outer]:true};
   const neutral=await render(clothed,view,.12);
   for(const id of uid){
    let before=await render({...clothed,[id]:true},view,.12);assert.deepEqual(before,neutral,view+' concealed '+id+' under '+outer);
    for(const t of phase){
     let f=await render({...clothed,[id]:true},view,t);
     if(t>.29&&t<.71){
      const none=await render(clothed,view,t);assert.notDeepEqual(f,none,view+' '+outer+' '+id+' '+t+' equipped clothing not rendered');
      assert.ok(pixels(f,palette[id])>pixels(none,palette[id]),view+' actual selected palette '+id+' '+t)
     }else assert.deepEqual(f,before,'covered before and after trick');
     assert.deepEqual(cut(f,view==='rear'?145:136),cut(before,view==='rear'?145:136),'legs/boots/board preserved '+view+' '+outer+' '+id)
    }
   }
  }
  for(const id of uid){
   const without={...base,[id]:true},other={...base,[id===uid[0]?uid[1]:uid[0]]:true};
   for(const t of phase){
    const f=await render(without,view,t),alt=await render(other,view,t),sameOuter=await render({...without,pants:true},view,t);
    assert.notDeepEqual(f,sameOuter,'phantom pants remained');
    assert.notDeepEqual(f,alt,'distinct chosen underwear palette');
    assert.ok(pixels(f,palette[id])>pixels(alt,palette[id]),'underwear persists all phases without outer pants')
   }
  }
  for(const t of phase)assert.ok((await render(base,view,t)).some(v=>v>0),'no outer pants or owned underwear fallback');
  // Covered pants but missing underwear keeps original approved trick branch unchanged by the new selector.
  assert.deepEqual(await render({...base,pants:true},view,.12),baseline);
  assert.deepEqual(await render({},view,.12),baseline,'standalone default outfit retained when no snapshot');
  console.log('PASS actual '+view+' Moon: three outer pants choices, two equipped underwear palettes, concealed normal phase, revealed actual palette, no-pants and default-shorts fallback, preserved board/boot pixels.')
 }
 // Aubin’s separate approved Moon gag assets and renderer are unchanged.
 assert.deepEqual(await render(base,'rear',.5,'aubin'),await render({...base,pants:true,'gift-panties':true},'rear',.5,'aubin'));
 console.log('PASS Aubin original gag draw independent from Blake equipment.')
})().catch(e=>{console.error(e);process.exitCode=1});
