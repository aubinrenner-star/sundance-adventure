const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const names=['index.html','new-game.html','sprite-repair-v14.html'];
const sha = p=>crypto.createHash('sha256').update(fs.readFileSync('dist/assets/title/'+p)).digest('hex');
assert.equal(sha('one-more-run-rider.png'),'2238f64cf328946313b37fbe0509353f01821395a4d555c5a4ced62b39cf67a9','approved spiky-hair rider unchanged');
assert.equal(sha('one-more-run-timp-reference-background.png'),'13072e5b932aabf6aa6d980f9009c382f850f14a9e79ab0fb3a3ab3602b35633','approved candidate background unchanged');
for(const name of names){
 const html=fs.readFileSync('dist/'+name,'utf8');
 assert.match(html,/\.title-plate\{background-image:url\('assets\/title\/one-more-run-timp-reference-background.webp'\)\}/);
 assert.match(html,/\.title-rider\{background-image:url\('assets\/title\/one-more-run-rider-optimized.png'\);[^}]*animation:titleBounce 1.35s steps\(2,end\) infinite/);
 assert.match(html,/\.title-moving-chair\{animation:titleChair 8s linear infinite\}\.title-moving-chair.second\{animation-delay:-4s\}/);
 assert.match(html,/<svg class="title-lift" viewBox="0 0 1322 1190" aria-hidden="true"><g class="title-moving-chair">/);
 assert.match(html,/<g class="title-moving-chair second">/);
 assert.match(html,/M0 0v38M-26 38h52v30h-52z/);
 const css=html.match(/@keyframes titleChair\{(.+?)\n\.title-start/)[1];
 const actual=[...css.matchAll(/(\d+)%\{transform:translate\((\d+)px,(\d+)px\)\}/g)].map(m=>m.slice(1).map(Number));
 assert.deepEqual(actual,[[0,965,688],[10,995,685],[20,1025,678],[30,1055,668],[40,1085,660],[50,1114,653],[60,1144,640],[70,1174,634],[80,1204,626],[90,1234,618],[100,1264,604]]);
 assert.match(html,/prefers-reduced-motion:reduce[^\n]*title-moving-chair\{animation:none\}[^\n]*translate\(1040px,673px\)[^\n]*translate\(1160px,637px\)/);
}
const sw=fs.readFileSync('dist/sw.js','utf8');
for(const asset of ['one-more-run-rider.png','one-more-run-timp-reference-background.png','one-more-run-rider-optimized.png','one-more-run-timp-reference-background.webp'])assert.ok(sw.includes('./assets/title/'+asset),asset+' offline');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{for(const name of ['one-more-run-rider','one-more-run-timp-reference-background']){const [a,b]=await Promise.all([name+'.png',name==='one-more-run-rider'?name+'-optimized.png':name+'.webp'].map(file=>loadImage('dist/assets/title/'+file)));assert.equal(a.width,b.width);assert.equal(a.height,b.height);const extract=im=>{const c=createCanvas(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);return Buffer.from(g.getImageData(0,0,im.width,im.height).data)};const pa=extract(a),pb=extract(b);let diff=0;for(let i=0;i<pa.length;i++)if(pa[i]!==pb[i])diff++;assert.equal(diff,0,name+' exact decoded canvas pixels');}console.log('PASS exact optimized title canvas pixel parity');})().catch(e=>{console.error(e);process.exitCode=1});
console.log('PASS Timpanogos terrain art, exact approved rider, animated lift path in all 3 title hosts, reduced-motion chairs and both assets in offline manifest');
