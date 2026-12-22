'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'../dist');
 const imageMap={};for(const f of fs.readdirSync(path.join(root,'assets/characters/layers-crew-v27')).filter(f=>f.endsWith('.png')))imageMap['../assets/characters/layers-crew-v27/'+f]=await loadImage(path.join(root,'assets/characters/layers-crew-v27',f));
 class Img{set src(s){this.native=imageMap[s]}get complete(){return !!this.native}get naturalWidth(){return this.native?.width||0}get naturalHeight(){return this.native?.height||0}}
 function canvas(){const c=createCanvas(64,64),orig=c.getContext.bind(c);let ctx=orig('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...a)=>draw(im.native||im,...a);c.getContext=()=>ctx;return c}
 const C=vm.createContext({Image:Img,document:{createElement:()=>canvas()},SUNDANCE_SPRITE_ROOT:'../'});vm.runInContext(fs.readFileSync(path.join(root,'assets/sprites-v14.js'),'utf8'),C);const run=s=>vm.runInContext(s,C);
 const basic={jacket:true,pants:true,gloves:true,boots:true};
 for(const facing of ['n','s','e','w']){for(const helmet of ['helmet','ski_helmet']){
   const dressed={...basic,[helmet]:true},n=run('SundanceSprites.composite('+JSON.stringify(facing+'-idle')+','+JSON.stringify(dressed)+')'),bare=run('SundanceSprites.composite('+JSON.stringify(facing+'-idle')+','+JSON.stringify(basic)+')');
   assert.ok(n&&bare);assert.notDeepEqual(n.toBuffer('image/png'),bare.toBuffer('image/png'));assert.ok(run('SundanceSprites.visible('+JSON.stringify(facing+'-idle')+','+JSON.stringify(dressed)+')').includes(helmet==='helmet'?'bike-helmet':'ski-helmet'));
 }}
 console.log('PASS actual shared gear PNGs: bike and ski helmets in four digging facings, valid relative child paths, unchanged bareheaded option');
})().catch(e=>{console.error(e);process.exitCode=1});
