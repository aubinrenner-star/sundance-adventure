const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{Image:NativeImage,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist'),images=[],out=process.env.SKI_MASK_OUTPUT; if(out)fs.mkdirSync(out,{recursive:true});
function LocalImage(){const im=new NativeImage();Object.defineProperty(im,'src',{set(v){Object.getOwnPropertyDescriptor(NativeImage.prototype,'src').set.call(im,fs.readFileSync(path.join(root,v)));images.push(im)}});return im;}
const mk=()=>createCanvas(112,120);
const C=vm.createContext({Image:LocalImage,document:{createElement:mk},console});C.globalThis=C;
vm.runInContext(fs.readFileSync(path.join(root,'assets/ski-tricks.js'),'utf8'),C);
const api=C.SundanceSkiTricks;
const poses=['rear-ski-glide','rear-ski-spread-eagle','rear-ski-mute-grab','rear-ski360-right','rear-ski360-front','rear-ski360-left'];
const base={jacket:true,pants:true,skis:true,ski_boots:true,ski_poles:true,gloves:true};
const shirts=['insulated_jacket','gift-hoodie','gift-hoodie-navy','gift-hoodie-olive'];
const pants=['blackpants','snow_pants'];
function frame(pose,eq){const c=mk();assert(api.drawPose(c.getContext('2d'),pose,56,110,112,{view:'park',eq}),'native cel');return c;}
function data(c){return c.getContext('2d').getImageData(0,0,112,120).data;}
function mask(pose,variant){const c=mk();c.getContext('2d').drawImage(api.art('bare-'+pose+'-'+variant),0,0);return data(c);}
function diff(a,b,masks){let inside=0,outside=0,alpha=0;for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])alpha++;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){if(masks.some(m=>m[i+3]>127))inside++;else outside++;}}return {inside,outside,alpha};}
(async()=>{await Promise.all(images.map(x=>x.decode()));let rows=[];
for(const pose of poses){
 const normal=frame(pose,base),a=data(normal),top=mask(pose,'shirtless'),bottom=mask(pose,'boxers');
 for(const [id,slot,eq,m] of [...shirts.map(id=>[id,'top',{...base,jacket:false,[id]:true},[top]]),...pants.map(id=>[id,'bottom',{...base,pants:false,[id]:true},[bottom]]),['both','both',{...base,jacket:false,pants:false,insulated_jacket:true,blackpants:true},[top,bottom]]]){
 const b=frame(pose,eq),d=diff(a,data(b),m);rows.push({pose,id,slot,...d});assert(d.inside>0,'garment actually changes');assert.equal(d.alpha,0,'silhouette unaffected');
 if(out){fs.writeFileSync(path.join(out,pose+'-'+id+'.png'),b.toBuffer('image/png'));fs.writeFileSync(path.join(out,pose+'-base.png'),normal.toBuffer('image/png'))}
 // A/B/A returns to the exact same baseline pixels.
 assert.deepEqual(data(frame(pose,base)),a);
 }
}
console.log(JSON.stringify(rows,null,2));const total=rows.reduce((s,d)=>s+d.outside,0);console.log('Cases:',rows.length,'pixels tinted outside garment:',total);if(!process.env.BASELINE)assert.equal(total,0,'clothing color must not spill onto ski or rider');
if(out)fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({rows,total},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
