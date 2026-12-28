const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const {createCanvas,Image}=require('@napi-rs/canvas');
const code=fs.readFileSync('dist/downhill/game.js','utf8'),part=code.slice(code.indexOf('function drawCrewSprite('),code.indexOf('// Each friend keeps a lane'));
const img=new Image();img.src=fs.readFileSync('dist/assets/characters/family-v2/aubin-downhill-native.png');
(async()=>{await img.decode();const c=createCanvas(320,288),g=c.getContext('2d'),scope={g,crewRiderArt:{aubin:img,rob:img},aubinNormalRide:img,finaleRide:false};g.setTransform(2,0,0,2,0,0);
const shadow=code.slice(code.indexOf('function groundShadow('),code.indexOf('function withRiderLayers('));
const draw=vm.runInNewContext('let riderGroundContext=null;'+shadow+part+';drawCrewSprite',scope);
const raw=createCanvas(img.width,img.height),ctx=raw.getContext('2d');ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,img.width,img.height).data;
for(const [x,y,h] of [[56,53,25],[33.25,78.75,24],[97,105,25]]){g.clearRect(0,0,160,144);draw('aubin',x,y,h);const actual=g.getImageData(Math.round(x*2-img.width/2),Math.round(y*2-img.height),img.width,img.height).data;let checked=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){assert.deepEqual(actual.slice(i,i+4),pixels.slice(i,i+4));checked++}assert.ok(checked>650);assert.equal(g.getTransform().a,2);assert.equal(g.getTransform().d,2);}
g.clearRect(0,0,160,144);draw('rob',56,53,25);let count=0;const buf=g.getImageData(0,0,320,288).data;for(let i=3;i<buf.length;i+=4){if(buf[i]){count++;break}}assert.ok(count);
assert.equal(img.height,48);assert.equal(img.width,46);console.log('PASS exact opaque proportionate native pixels at integer and fractional foot positions; transform restored; ordinary other crew draw unaffected');
})().catch(e=>{console.error(e);process.exit(1)});
