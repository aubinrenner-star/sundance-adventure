'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const A=require('../dist/assets/photo/album.js');
const tick=()=>new Promise(r=>setImmediate(r)),shot={toDataURL:()=> 'data:image/png;base64,AA'};
const subjects=['aubin','ollie','rj','rob','tom','kasey','kelsie','kenzie','cam','brett','caleb','dottie','dani','nadia','kelly','patrol'];
let people=[...subjects,'aubin','blake'],capture=null,rows=[],stored=new Map(),screen='';
const c={SundancePhotoCompositor:{hasSilly:()=>false,hasWave:()=>false,hasHug:()=>false,compose:async config=>{capture=config;return shot},raiseArt:async()=>null,toBlob:async()=>new Blob(['png']),print:()=>shot,displayName:s=>s,subjectLine:()=>'',EXPORT_SCALE:6},SundancePhotoAlbum:A,SundancePhotoScenes:{resolve:()=>({id:'x',name:'Sundance'})},URL,Blob,File,document:{fonts:{load:async()=>{}},createElement:()=>({})},setTimeout:f=>{queueMicrotask(f);return 1},clearTimeout(){},matchMedia:()=>({matches:true})};
vm.createContext(c);vm.runInContext(fs.readFileSync('dist/assets/photo/mode.js','utf8'),c);
const store={put:async(id,b)=>{stored.set(id,b)},get:async id=>stored.get(id),remove:async id=>stored.delete(id)};
const mode=c.SundancePhoto.create({store,enter(){screen='photo'},leave(){screen='world'},refresh(){},token:()=>'slot-a',photos:()=>rows,commit:r=>{rows=r;return true},referenced:id=>rows.some(r=>r.id===id),snapshot:()=>({area:'flatheadLower',people,objects:[],outfit:{helmet:true},played:3}),sound(){}});
const tap=id=>mode.click({closest:q=>q==='[data-photo]'?{dataset:{photo:id}}:null});
async function wait(stage){for(let i=0;i<100;i++){await tick();if(mode.stage===stage)return}throw Error('expected '+stage+', got '+mode.stage)}
async function take(id){mode.take();tap('selfie');tap(id);await wait('aim');mode.input('a');await wait('print');mode.input('b');assert.equal(screen,'world')}
(async()=>{
 mode.take();tap('selfie');assert.match(mode.html(),/Everyone nearby \(15\)/);assert.match(mode.html(),/Choose people/);tap('everyone');await wait('aim');assert.equal(capture.mode,'selfie');assert.equal(capture.who.length,15);assert.equal(new Set(capture.who).size,15);assert.equal(capture.who[0],'blake');mode.input('a');await wait('print');assert.equal(rows[0].who.length,15);mode.input('b');
 mode.take();tap('selfie');tap('subset');assert.match(mode.html(),/Frame it \(15\)/);tap('aubin');tap('ollie');assert.match(mode.html(),/Frame it \(13\)/);tap('go');await wait('aim');assert.equal(capture.who.length,13);assert(!capture.who.includes('aubin'));assert(!capture.who.includes('ollie'));mode.input('a');await wait('print');assert.deepEqual(Array.from(rows[1].who),Array.from(capture.who));mode.input('b');
 mode.take();tap('selfie');tap('subset');mode.input('b');assert.match(mode.html(),/Everyone nearby/);mode.input('b');mode.input('b');
 await take('rj');assert.deepEqual(Array.from(rows[2].who),['blake','rj']);await take('solo');assert.deepEqual(Array.from(rows[3].who),['blake']);people=[];mode.take();tap('selfie');await wait('aim');assert.deepEqual(Array.from(capture.who),['blake']);mode.input('b');mode.input('b');
 console.log('PASS everyone selfie host, cap 14 companions, de-duplication, checked subset, back navigation, individual/solo, and saved photo metadata');
})().catch(e=>{console.error(e);process.exitCode=1});
