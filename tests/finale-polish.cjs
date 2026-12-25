'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let now=0,serial=0;const pending=new Map();
function schedule(fn,ms){const id=++serial;pending.set(id,{fn,at:now+ms});return id}
function cancel(id){pending.delete(id)}
function advance(ms){const end=now+ms;while(true){const next=[...pending].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;pending.delete(next[0]);now=next[1].at;next[1].fn()}now=end}
const g=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(120*120*4).fill(255)}),createLinearGradient:()=>({addColorStop(){}})}, {get:(x,k)=>x[k]||(()=>{}),set:(x,k,v)=>(x[k]=v,true)});
const canvas=()=>({width:1,height:1,getContext:()=>g,toDataURL:()=>'data:image/png;base64,AA'});
const ctx=vm.createContext({document:{createElement:canvas},Image:class{constructor(){this.complete=true;this.naturalWidth=34;this.naturalHeight=48}},performance:{now:()=>now},setTimeout:schedule,clearTimeout:cancel,dialogueBox:(who,line)=>'<div class="panel dialogue">'+line+'</div>',gearLook:()=>({}),equipped:{},SundanceSprites:{blake:()=>true}});
for(const file of ['finale-art','finale-scene'])vm.runInContext(fs.readFileSync('dist/assets/'+file+'.js','utf8'),ctx);
const scene=ctx.FinaleScene,photos=scene.PAGES.map((p,i)=>p.kind==='photo'?i:null).filter(i=>i!==null),heard=[],sound=id=>heard.push([now,id]),snap=photos[0];
assert.deepEqual(Array.from(photos,i=>scene.PAGES[i].caption),['Best friends forever','Together forever','Red pants crew forever','Sundance forever']);
for(const i of photos){
 const p=scene.PAGES[i];assert(fs.existsSync('dist/assets/characters/finale/captions/'+p.captionArt+'.png'));
 scene.turn(i,-1,sound);const h=scene.html(i);assert(!h.includes('class="fs-flash"'));assert(!h.includes('class="fs-huddle"'));assert.match(h,/style="animation:none"><img/);
}
// Everyone starts in on Kasey's line and gets closer with every line until the photo.
const closer=scene.PAGES.findIndex(p=>p.line==='Get in, everybody. Closer!');assert(closer>0&&closer<snap-1);
const camAt=i=>{scene.turn(i,1,()=>{});const h=scene.html(i);assert(h.includes('dialogue'),'the talking goes on while they move');return +/--x1:(-?[\d.]+)cqw/.exec(h)[1]};
assert(!scene.html(closer-1).includes('class="fs-person"'));let far=0;for(let i=closer;i<snap;i++){const x=camAt(i);assert(Math.abs(x)>Math.abs(far),'closer on page '+i);assert.match(scene.html(i),/animation:fs-scooch/);far=x}
scene.turn(closer,1,sound);advance(600);assert.deepEqual(heard.map(x=>x[1]),['split-stride','split-stride']);heard.length=0;scene.turn(closer,-1,sound);assert(!scene.html(closer).includes('animation:fs-scooch'));advance(600);assert.equal(heard.length,0);
assert.equal(scene.turn(snap,1,sound),1400);
assert.match(scene.html(snap),/class="fs-huddle"/);advance(400);assert.deepEqual(heard.map(x=>x[1]),['split-stride','outfit-cloth']);
assert.match(scene.html(snap),/class="fs-huddle"/);advance(310);assert(!scene.html(snap).includes('class="fs-huddle"'));assert.match(scene.html(snap),/class="fs-flash"/);
advance(220);assert.deepEqual(heard.map(x=>x[1]),['split-stride','outfit-cloth','camera-shutter','polaroid-print']);
advance(2000);assert(!scene.html(snap).includes('class="fs-flash"'),'late artwork refresh cannot replay flash');assert.match(scene.html(snap),/animation:none"><img/);
heard.length=0;scene.turn(snap,1,sound);advance(300);scene.turn(snap-1,-1,sound);advance(3000);assert.deepEqual(heard.map(x=>x[1]),['split-stride'],'back cancels pending shutter/print');
scene.turn(snap,-1,sound);advance(3000);assert.equal(heard.length,1,'back to first Polaroid is silent');
console.log('PASS all four approved keepsakes; huddle then swish/shutter/print; no repeat flash on redraw/back or leaked timers');
const A=require('../dist/assets/photo/album.js');
const shot={toDataURL:()=> 'data:image/png;base64,AA'};
let invalid=false,blockRead=false,releaseRead;const blobs=new Map();
const rows=[1,2,3].map(seq=>({id:'p-abcdef-'+seq,seq,place:'Sundance '+seq,who:['blake'],mode:'selfie'}));
for(const r of rows)blobs.set(r.id,new Blob(['test']));
const c=vm.createContext({SundancePhotoCompositor:{image:async()=>shot,print:(im,r)=>{if(invalid&&r.seq===2)throw Error('unreadable');return shot},subjectLine:()=>''},SundancePhotoAlbum:A,SundancePhotoScenes:{},URL,Blob,document:{fonts:{load:async()=>{}}},setTimeout:schedule,clearTimeout:cancel});
vm.runInContext(fs.readFileSync('dist/assets/photo/mode.js','utf8'),c);
let screen='world',done=0,before=0;const mode=c.SundancePhoto.create({store:{get:async id=>blockRead?new Promise(r=>releaseRead=()=>r(blobs.get(id))):blobs.get(id)},photos:()=>rows,enter(){screen='photo'},leave(){screen='world'},refresh(){}});
const finish=()=>done++,back=()=>{before++;screen='finale-credits'};
(async()=>{
 await mode.slideshow(finish,back);assert.equal(mode.stage,'show');assert.match(mode.html(),/1 \/ 3/);
 mode.input('a');assert.match(mode.html(),/2 \/ 3/);mode.input('b');assert.match(mode.html(),/1 \/ 3/);mode.input('b');assert.equal(screen,'finale-credits');assert.equal(before,1);assert.equal(done,0);advance(5000);assert.equal(done,0);
 await mode.slideshow(finish,back);for(let i=0;i<3;i++)mode.input('a');assert.equal(mode.stage,'showend');mode.input('b');assert.match(mode.html(),/3 \/ 3/);mode.input('m');assert.equal(done,1);
 invalid=true;await mode.slideshow(finish,back);assert.match(mode.html(),/1 \/ 2/);mode.input('a');assert.match(mode.html(),/Sundance 3/);mode.input('m');assert.equal(done,2);
 blockRead=true;const load=mode.slideshow(finish,back);await Promise.resolve();await Promise.resolve();assert.equal(mode.stage,'showload');mode.input('b');releaseRead?.();await load;assert.equal(screen,'finale-credits');assert.equal(before,2);assert.equal(done,2);assert.equal(mode.active,false);
 console.log('PASS player photo slideshow B from final/first/load, timer cancellation, skip and unreadable optional photo recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
