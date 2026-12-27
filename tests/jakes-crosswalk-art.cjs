const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const src=fs.readFileSync('dist/assets/mountain-hubs-v50.js','utf8');
const start=src.indexOf('    // Original road and center markings remain unchanged outside the skier crossing.');
const end=src.indexOf('    block(s,0,96,192,16);block(s,224,96,h.w-224,16);',start);
assert(start>=0&&end>start);const actual=createCanvas(384,240),g=actual.getContext('2d'),h={w:384};vm.runInNewContext(src.slice(start,end),{ctx:g,h,Math});
const art='assets/world/mountain-v50/jakes-crosswalk-dirty-snow.png';
assert(src.includes("h.art.unshift({file:'mountain-v50/jakes-crosswalk-dirty-snow.png',x:192,y:93,w:32,h:22})"));
assert(fs.readFileSync('dist/sw.js','utf8').includes('./'+art));
const snow=await loadImage('dist/'+art);assert.equal(snow.width,32);assert.equal(snow.height,22);g.imageSmoothingEnabled=false;g.drawImage(snow,192,93,32,22);
const original=createCanvas(384,240),o=original.getContext('2d');o.fillStyle='#aaa79e';o.fillRect(0,96,h.w,16);o.fillStyle='#e9dfc5';for(let x=2;x<h.w;x+=14)o.fillRect(x,103,7,1);
const a=g.getImageData(0,96,384,16).data,b=o.getImageData(0,96,384,16).data;let changed=0;for(let y=0;y<16;y++)for(let x=0;x<384;x++){let at=(y*384+x)*4;let same=a.slice(at,at+4).every((v,i)=>v===b[at+i]);if(x<192||x>=224)assert(same,'original asphalt and road markings preserved');else if(!same)changed++}assert(changed>400,'crosswalk visibly becomes dirty packed snow');
assert(src.includes('block(s,0,96,192,16);block(s,224,96,h.w-224,16);'),'outside crossing remains impassable');console.log('PASS pixel-exact original road beyond 32px dirty-snow crosswalk; original collision edges');

})().catch(e=>{console.error(e);process.exitCode=1});
