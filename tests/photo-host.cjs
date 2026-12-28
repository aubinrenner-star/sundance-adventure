const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const A=require('../dist/assets/photo/album.js');
const path='dist/assets/photo/mode.js';
const tick=()=>new Promise(r=>setImmediate(r));
const shot={toDataURL:()=> 'data:image/png;base64,AA'};
const c={SundancePhotoCompositor:{hasSilly:()=>false,hasWave:()=>false,hasHug:()=>false,compose:async()=>shot,raiseArt:async()=>null,toBlob:async()=>new Blob(['png']),print:()=>shot,displayName:s=>s,subjectLine:()=>'',image:async()=>shot,EXPORT_SCALE:6},SundancePhotoAlbum:A,SundancePhotoScenes:{resolve:()=>({id:'x',name:'Sundance'})},URL,Blob,File,document:{fonts:{load:async()=>{}},createElement:()=>({})},setTimeout:f=>{queueMicrotask(f);return 1},clearTimeout(){},matchMedia:()=>({matches:true})};
vm.createContext(c);vm.runInContext(fs.readFileSync(path,'utf8'),c);
let rows=[],owner='slot-a',fail=false,screen='',stored=new Map(),sfx=0,changed=false;
const store={put:async(id,b)=>{stored.set(id,b);if(changed)owner='slot-b'},get:async id=>stored.get(id),remove:async id=>stored.delete(id)};
const mode=c.SundancePhoto.create({store,enter(){screen='photo'},leave(){screen='world'},refresh(){},token:()=>owner,photos:()=>rows,commit:r=>{if(fail)return false;rows=r;return true},referenced:id=>rows.some(r=>r.id===id),snapshot:()=>({area:'flatheadLower',people:['brett'],objects:[{id:'object-0',name:'Lift',art:shot}],outfit:{},played:3}),sound(){sfx++}});
const tap=id=>mode.click({closest:q=>q==='[data-photo]'?{dataset:{photo:id}}:null});
async function wait(stage){for(let i=0;i<100;i++){await tick();if(mode.stage===stage)return}throw Error('expected '+stage+', got '+mode.stage)}
async function shoot(type='landscape'){mode.take();tap(type);if(type==='object')tap('object-0');await wait('aim');mode.input('a');await wait('print')}
(async()=>{
 await shoot('object');assert.equal(rows.length,1);assert.equal(rows[0].mode,'object');assert.equal(rows[0].caption,'Lift');assert.equal(sfx,1);assert.equal(stored.size,1);
 mode.input('b');assert.equal(screen,'world');fail=true;await shoot();assert.equal(rows.length,1);assert.equal(stored.size,1);assert(!mode.html().includes('>Album</button>'));
 mode.input('b');assert.equal(mode.stage,'discard');mode.input('b');assert.equal(mode.stage,'print');fail=false;tap('retry');await wait('print');assert.equal(rows.length,2);mode.input('b');
 changed=true;await shoot();assert.equal(rows.length,2);assert.equal(stored.size,2);assert.match(mode.html(),/save changed/);mode.input('b');tap('leave');assert.equal(screen,'world');
 let finished=0;mode.slideshow(()=>finished++);await wait('showend');tap('finish');assert.equal(finished,1);assert.equal(screen,'world');
 let shown=null;mode.slideshow(n=>shown=n,()=>{},[rows[0]]);await wait('show');assert.match(mode.html(),/Aubin:/);await tick();assert.equal(mode.stage,'show');mode.input('a');await wait('showend');assert.match(mode.html(),/OUR KIDS/);assert.match(mode.html(),/1 of your own photos/);tap('finish');assert.equal(shown,1);assert.equal(rows.length,2);shown=null;stored.delete(rows[0].id);mode.slideshow(n=>shown=n,()=>{},[rows[0]]);for(let i=0;i<20&&shown===null;i++)await tick();assert.equal(shown,0);assert.equal(screen,'world');assert.equal(rows.length,2);
 console.log('PASS photo touch selection/shutter, detail caption/mode, failed-save retry and discard, cross-save blocker, montage')
})().catch(e=>{console.error(e);process.exitCode=1});
