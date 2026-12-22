'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const canvas=createCanvas(100,100),ctx=canvas.getContext('2d'),im=await loadImage('dist/assets/characters/standing/brett.png');
const nativeDraw=ctx.drawImage.bind(ctx);ctx.drawImage=(i,...args)=>nativeDraw(i.native,...args);const context=vm.createContext({ctx,Image:function(){return {native:im,complete:true,naturalWidth:im.width,naturalHeight:im.height}}});
const code=fs.readFileSync('dist/assets/bearclaw-rooms-v85.js','utf8');
vm.runInContext(code,context);
assert.equal(vm.runInContext('drawBearclawBrett(50,70)',context),true);
const pixels=ctx.getImageData(0,0,100,100).data;let xs=[],ys=[];for(let y=0;y<100;y++)for(let x=0;x<100;x++)if(pixels[(y*100+x)*4+3]>80){xs.push(x);ys.push(y)}
const height=Math.max(...ys)-Math.min(...ys)+1,width=Math.max(...xs)-Math.min(...xs)+1;assert.ok(height>=25&&height<=27,'actual width '+width+' height '+height);assert.ok(width<=17);assert.ok(Math.max(...ys)>=68&&Math.max(...ys)<=69);console.log('PASS actual Brett alpha bounds '+width+' × '+height+' at ~Blake height, unchanged foot anchor');
})().catch(e=>{console.error(e);process.exitCode=1});
