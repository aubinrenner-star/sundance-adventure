'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,Image}=require('@napi-rs/canvas');
// Build 349 (92a94a2) approved Blake's brown hair update; retain exact current asset.
assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('dist/downhill/assets/tripod.png')).digest('hex'),'37d367ab690e3b610cece3cefbe3f92cae0503ef9c0db1c27520e0a45e4aaa57');
const canvas=createCanvas(320,288),g=canvas.getContext('2d'),els=new Map(),events=[];let t=1000;
const el=id=>els.get(id)||els.set(id,{style:{},getContext:()=>g,querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){},remove(){},toggle(){}}}).get(id);
class LocalImage extends Image{set src(v){try{super.src=fs.readFileSync('dist/'+v)}catch{}}}
const parent={postMessage:m=>events.push(m)},c=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>createCanvas(80,80)},SundanceSprites:{blake(){}},Image:LocalImage,parent,window:{},location:{origin:'https://game.local'},addEventListener(){},requestAnimationFrame(){},performance:{now:()=>t},console});
vm.runInContext(fs.readFileSync('dist/downhill/game.js','utf8'),c);const r=s=>vm.runInContext(s,c);
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,500));
 for(let i=0;i<20&&!r('tripodArt.complete&&tripodArt.naturalWidth===80');i++)await new Promise(resolve=>setTimeout(resolve,50));
 assert.ok(r('tripodArt.complete&&tripodArt.naturalWidth===80&&tripodArt.naturalHeight===80'));
 const base=r('eq={};dressedTripod()'),a=createCanvas(80,80),ctx=a.getContext('2d');ctx.drawImage(base,0,0);
 const reference=ctx.getImageData(0,0,80,80).data;assert.ok(reference.some((v,i)=>i%4===3&&v===255));g.clearRect(0,0,160,144);r('drawRider("tripod",80,58)');
 assert.deepEqual(g.getImageData(120,52,80,80).data,reference,'approved 80px art must render pixel-for-pixel at the grounded anchor');
 for(let i=0;i<20&&!r('tameDogReady(tameDogArt.invert.options["ski-helmet"])');i++)await new Promise(resolve=>setTimeout(resolve,50));
 const outfit=r('eq={ski_helmet:true,ski_goggles:true,blackpants:true,insulated_jacket:true,all_mountain_snowboard:true};dressedTripod()');
 assert.notEqual(outfit,base);assert.notDeepEqual(outfit.getContext('2d').getImageData(0,0,80,80).data,reference);
 const outfit2=r('eq={"gift-hoodie-olive":true,snow_pants:true,snowboard_boots:true,riding_gloves:true,splitboard:true};dressedTripod()'),v=outfit2.getContext('2d').getImageData(0,0,80,80).data;
 for(let y=46;y<=60;y++)for(let x=16;x<=30;x++)assert.deepEqual(v.slice((y*80+x)*4,(y*80+x+1)*4),reference.slice((y*80+x)*4,(y*80+x+1)*4),'clothing cannot recolor original face');
 r('initialize({runId:"tripod",route:{id:"tripod",name:"Tripod Test",difficulty:"green",segments:[{id:"test",name:"Test",length:300,features:[{id:"b",kind:"bump",y:100,width:12,offset:0}]}]},health:5,progress:{version:8,learned:["tripod"],slots:["tripod"]}});start();run.x=center(100);run.y=90;checkFeature(90,96,1000);commit(1000)');
 assert.equal(r('jump.clean'),false);assert.equal(r('riderPose()'),'tripod');t=1600;r('loop(1600)');fs.writeFileSync('/tmp/tripod-native-render.png',canvas.toBuffer('image/png'));
 t=r('jump.at+performDuration()*.79');assert.equal(r('landTrick()'),true);t=r('jump.at+performDuration()');r('updateChoice('+t+')');assert.equal(r('run.trickScore'),75);assert.equal(r('run.peakAir'),0);assert.equal(r('health'),5);
 console.log('PASS exact approved Tripod asset at native ground anchor, visually registered gear variants, original face unchanged by palettes, real grounded B landing');
})().catch(e=>{console.error(e);process.exitCode=1});
