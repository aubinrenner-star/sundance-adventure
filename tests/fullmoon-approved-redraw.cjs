const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),{Image,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve('dist/terrain-park'),images=[];
function LocalImage(){const im=new Image();let done=false;Object.defineProperty(im,'complete',{get:()=>done});im.loadReady=async()=>{await im.decode();done=true};Object.defineProperty(im,'src',{set(v){const f=path.resolve(root,v.split('?')[0]);assert.ok(fs.existsSync(f),'missing '+f);Object.getOwnPropertyDescriptor(Image.prototype,'src').set.call(im,fs.readFileSync(f));images.push(im)},get(){return ''}});return im;}
const C=vm.createContext({console,Image:LocalImage,document:{createElement:()=>createCanvas(112,120)}});C.window=C;C.globalThis=C;for(const f of ['../assets/bare-layers.js','baby-trick-art.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),C);
const r=s=>vm.runInContext(s,C),base={jacket:true,pants:true,gloves:true,boots:true,board:true,bindings:true,'gift-panties':true};
async function render(eq,view,t,flag){C.eq=eq;C.cv=createCanvas(240,240);C.g=C.cv.getContext('2d');const expr='BabyTrickArt.drawFrame(g,"blake","fullmoon",'+t+',120,120,'+(view==='rear'?112:80)+',eq,"'+view+'",'+flag+')';let ok=r(expr);if(!ok){await Promise.all(images.map(im=>im.loadReady()));ok=r(expr)}assert.equal(ok,true);return Buffer.from(C.g.getImageData(0,0,240,240).data)}
async function expected(view,asset){const im=new LocalImage();im.src='assets/baby-tricks/moon/redraw/'+asset+'.png';await im.loadReady();const c=createCanvas(240,240),g=c.getContext('2d');g.imageSmoothingEnabled=false;if(view==='rear'){const w=112,width=w*.9,scale=width/112;g.drawImage(im,Math.round(120-width/2),Math.round(120+w*.35-110*scale),Math.round(width),Math.round(120*scale))}else g.drawImage(im,80,80,80,80);return Buffer.from(g.getImageData(0,0,240,240).data)}
test('new artwork uses actual learned plus picker assignment; default frames are pixel exact and alternate states preserved',async()=>{
 for(const [learned,slots,ok] of [[['fullmoon'],['fullmoon'],true],[['fullmoon'],['ollie'],false],[['ollie'],['fullmoon'],false],[[],[],false],[[{id:'fullmoon'}],['fullmoon',null],true]]){C.learned=learned;C.slots=slots;assert.equal(r('BabyTrickArt.moonEquipped(learned,slots)'),ok)}
 for(const view of ['rear','profile']){
  for(const [t,n] of [[.12,0],[.34,1],[.50,2],[.71,1],[.9,3]])assert.deepEqual(await render(base,view,t,true),await expected(view,view+'-'+n),view+' approved pose '+n);
  assert.notDeepEqual(await render(base,view,.5,false),await render(base,view,.5,true),'unassigned/lesson preview remains old visual');
  const boxers={...base,'gift-panties':false,'gift-boxers':true};assert.deepEqual(await render(boxers,view,.5,true),await render(boxers,view,.5,false),'boxers under pants uses old covered gag');
  const none={...base,'gift-panties':false};assert.deepEqual(await render(none,view,.5,true),await render(none,view,.5,false),'no underwear keeps existing gag');
  for(const [garment,eq] of [['panties',{...base,pants:false}],['boxers',{...boxers,pants:false}]]){const first=await render(eq,view,.12,true);assert.deepEqual(first,await expected(view,view+'-'+garment+'-only'));assert.deepEqual(first,await render(eq,view,.5,true));assert.deepEqual(first,await render(eq,view,.9,true),'no invented outer pants');}
  const variant={insulated_jacket:true,blackpants:true,all_mountain_snowboard:true,snowboard_boots:true,snowboard_bindings:true,riding_gloves:true,'gift-panties':true,ski_helmet:true,ski_goggles:true};const vr=await render(variant,view,.5,true);assert.notDeepEqual(vr,await render(base,view,.5,true),'alternate gear actually rendered');assert.ok(vr.some(v=>v>0));
 }
});
test('each actual game caller supplies learned and assigned trick state; tutorial does not opt in',()=>{
 for(const p of ['dist/downhill/game.js','dist/pipeline/game.js','dist/terrain-park/park.js','dist/terrain-park/baby-park.js']){const s=fs.readFileSync(p,'utf8');assert.match(s,/moonEquipped\?\.\((?:state.learned,state.slots|s.available,s.slots)\)/,p)}
 assert.match(fs.readFileSync('dist/terrain-park/baby-park.js','utf8'),/!s.lesson&&!s.moonLesson&&!s.demoActor&&BabyTrickArt.moonEquipped/);
 const sw=fs.readFileSync('dist/sw.js','utf8');for(const view of ['rear','profile'])for(const n of ['0','1','2','3','panties-only','boxers-only'])assert.equal(sw.split('moon/redraw/'+view+'-'+n+'.png').length,2);
});
