// Actual native-image compositor: never mistake Red's Summit for the cabin,
// and only load the deck panorama in the actual deck photo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,Image}=require('@napi-rs/canvas');
const loaded=[];
global.document={createElement:()=>createCanvas(1,1)};
// Napi drawImage expects a native image instance: return a native Image from
// the factory and use an instance property to translate the browser URL.
global.Image=class {constructor(){const im=new Image();Object.defineProperty(im,'src',{set(src){loaded.push(src);const data=fs.readFileSync(path.join('dist',src));Object.getOwnPropertyDescriptor(Image.prototype,'src').set.call(im,data)},configurable:true});return im}};
const S=require('../dist/assets/photo/scenes.js'),C=require('../dist/assets/photo/compositor.js');
const hash=c=>crypto.createHash('sha256').update(Buffer.from(c.getContext('2d').getImageData(0,0,160,120).data)).digest('hex');
const seen=new Map();const shot=async(scene,mode='landscape',who=[])=>{const c=await C.compose({scene,mode,who});assert.equal(c.width,160);assert.equal(c.height,120);return hash(c)};
(async()=>{
 for(const area of ['ticketApproach','schoolApproach','handleTow','rayBase','chair','midway','raySummit','redsBase','jakesUpper','jakesLower','flatheadLower','flatheadUpper','mandan','mandanHikeBase','terrainParkBase','redsSummit']){
  const h=await shot(S.resolve(area));seen.set(area,h);
 }
 assert.ok(new Set(seen.values()).size>=14,'distinct outdoor locations');
 assert.ok(!loaded.some(s=>s.includes('bearclaw-deck-view.png')),'default locations never load deck panorama');
 const near=S.resolve('redsSummit',{x:90,y:90,entities:[{type:'mountainCabin',x:94,y:90}]});
 assert.equal(near.name,'Bearclaw Cabin');assert.notEqual(await shot(near),seen.get('redsSummit'));
 const dk=await shot(S.resolve('bearclawDeck'));assert.ok(loaded.some(s=>s.includes('bearclaw-deck-view.png')));assert.notEqual(dk,seen.get('redsSummit'));
 const loc=S.resolve('flatheadLower');const noPeople=await shot(loc),portrait=await shot(loc,'portrait',['flatheadLiftie']),group=await shot(loc,'group',['kasey','brett','rob']);assert.notEqual(noPeople,portrait);assert.notEqual(noPeople,group);
 console.log('PASS real photo raster composition across 16 locations, actual Bearclaw proximity/deck restriction, scenery/portrait/group');
})().catch(e=>{console.error(e);process.exitCode=1});
