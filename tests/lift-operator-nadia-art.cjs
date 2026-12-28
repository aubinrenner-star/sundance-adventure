const test=require('node:test'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),vm=require('vm');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const R=require('../dist/lift-operator/js/roster.js');
test('Nadia front-facing asset fits unchanged lift seat and actual renderer',async()=>{
 const root=path.join(__dirname,'../dist/lift-operator');
 const image=await loadImage(path.join(root,'assets/riders/nadia.png'));
 assert.equal(image.width,30);assert.equal(image.height,60);
 assert.equal(image.width/image.height*R.RIDERS.nadia.height,R.RIDERS.nadia.seat);
 const c=createCanvas(320,288),g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 const src=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
 const draw=src.slice(src.indexOf('const INK ='),src.indexOf('function draw()'));
 // Use the actual sprite renderer at the approved gameplay scale, not a substitute drawing.
 const A={nadia:{actual:image,complete:true,naturalWidth:image.width,width:image.width,height:image.height},pine:{width:0}};
 const gg=new Proxy(g,{get(t,k){if(k==='drawImage')return(im,...a)=>t.drawImage(im.actual||im,...a);const v=t[k];return typeof v==='function'?v.bind(t):v},set(t,k,v){t[k]=v;return true}});
 vm.runInNewContext(draw+'\nscene(0);chair(84,15);sprite("nadia",84,122);seatBar(84,15);hud();',{g:gg,A,C:R.RIDERS,LINE:84,FLOOR:122,QUAD_HALF:R.QUAD_HALF,SHIFT_TARGET:12,hearts:3,score:0,n:0});
 const data=g.getImageData(152,182,32,62).data;
 assert.ok([...data].some((x,i)=>i%4===0&&x>200&&data[i+1]<70),'red pants rendered');
 for(let seed=1;seed<=1000;seed++){const s=R.makeShift(seed);assert.equal(s.length,24);assert.ok(s.some(chair=>chair[1].includes('nadia')));for(const [_,ids,tier] of s)assert.ok(R.canLoad(ids,tier))}
});
