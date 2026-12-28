const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
(async()=>{
 const base=path.resolve('dist/shadow-tag');const files={};
 for(const file of ['../assets/characters/Blake-Snowboard-Pose.png','../assets/characters/Ollie-Ski-Glide.png','../carve-runner/assets/pine-medium.png','../carve-runner/assets/rock.png','../carve-runner/assets/log.png'])files[file]=await loadImage(path.resolve(base,file));
 for(const name of fs.readdirSync('dist/assets/characters/layers-crew-v27'))if(name.endsWith('.png')){const file='../assets/characters/layers-crew-v27/'+name;files[file]=await loadImage(path.resolve(base,file))}
 GlobalFonts.registerFromPath('dist/shadow-tag/assets/monogram.ttf','Mono');
 const canvas=createCanvas(320,288);let handlers={},events=[],raf=null,report=[];
 const noop=()=>{},node={querySelectorAll:()=>[],addEventListener:noop,classList:{add:noop,remove:noop}};
 const parent={postMessage:(m,o)=>events.push(JSON.parse(JSON.stringify(m)))};
 const win={parent,dispatchEvent:e=>report.push(e.detail)};
 class ImageMock{constructor(){return new Proxy({}, {set:(o,k,v)=>{if(k==='src'){Object.assign(o,{src:v,actual:files[v]});}return true},get:(o,k)=>['width','naturalWidth'].includes(k)?o.actual?.width:['height','naturalHeight'].includes(k)?o.actual?.height:k==='complete'?!!o.actual:o[k]})}}
 // Forward native drawImage through wrapper. Every approved sprite resolves to native image.
 const wrap=c=>new Proxy(c,{get(o,k){if(k==='getContext')return()=>{const g=o.getContext('2d');return new Proxy(g,{get(z,a){if(a==='drawImage')return(im,...args)=>z.drawImage(im.actual||im.__canvas||im,...args);const v=z[a];return typeof v==='function'?v.bind(z):v},set(z,a,v){z[a]=v;return true}})};if(k==='__canvas')return o;const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}});
 const doc={getElementById:id=>id==='screen'?wrap(canvas):node,querySelector:()=>node,querySelectorAll:()=>[],createElement:()=>wrap(createCanvas(1,1)),addEventListener:noop,fonts:{load:()=>Promise.resolve()}};
 const c=vm.createContext({window:win,document:doc,Image:ImageMock,SUNDANCE_SPRITE_ROOT:'../',URLSearchParams,location:{origin:'https://game.local',search:'?embedded=1'},addEventListener:(k,h)=>handlers[k]=h,CustomEvent:class{constructor(type,o){this.detail=o.detail}},performance:{now:()=>0},requestAnimationFrame:f=>raf=f,console});
 vm.runInContext(fs.readFileSync('dist/assets/sprites-v14.js','utf8'),c);vm.runInContext(fs.readFileSync('dist/shadow-tag/js/game.js','utf8'),c);const r=s=>vm.runInContext(s,c);
 assert.equal(events[0].type,'shadowtag:ready');
 handlers.message({source:parent,origin:'https://other.test',data:{type:'shadowtag:init',session:'bad',quest:true}});assert.equal(r('tagReady'),false);
 handlers.message({source:parent,origin:'https://game.local',data:{type:'shadowtag:init',session:'one',quest:true,equipment:{jacket:true,blackpants:true,board:true,bindings:true,boots:true,helmet:true,goggles:true,gloves:true},sport:'snowboard'}});
 r("updateTagOutfit();draw()");assert.equal(r('tagComposite'),true);assert.ok(r('A.blake.width')>8&&r('A.blake.height')>20&&r('A.blake.height')<=64);assert.ok(r("normalizedRiders.has('ollie')"));assert.equal(canvas.width,320);
 // The former gray rectangular shade patch is gone, including invisible immunity.
 r("for(round=0;round<3;round++){things=[];seed=41+round*97;for(let i=0;i<160;i++)addRow();if(things.some(o=>o.k==='shade'))throw Error('shade spawned')}round=0;things=[{k:'shade',x:56,y:40,w:40,h:22}];");
 assert.ok(r("shadow({x:56,y:52,air:0})"));r("things=[];begin()");
 assert.equal(r('CFG.rounds'),1);assert.equal(r('mode'),'card');r("press('a');step(1/60);draw()");fs.writeFileSync('/tmp/shadow-tag-riders227.png',canvas.toBuffer('image/png'));
 for(let i=0;i<2200&&r("mode==='play'");i++){r("keys={left:Math.sin(t*1.4)>0,right:Math.sin(t*1.4)<0};if(Math.floor(t*60)%60===0)wantJump=true;step(1/60)");if(i%120===0)r('draw()')}
 assert.equal(r('mode'),'end');r("press('a');draw()");assert.equal(events.length,1);r("press('a')");assert.equal(events.length,2);assert.equal(events[1].session,'one');assert.ok(['win','loss'].includes(events[1].status));assert.equal(events[1].rounds,1);r("report('win')");assert.equal(events.length,2);
 r("start();press('a');press('b');step(1/60)");assert.ok(r('me.air>0'),'B still jumps live');
 r("press('start')");const pausedState=r('JSON.stringify([time,round,wins,me,ol,things,dist,t])');
 r("press('b');draw()");assert.equal(r('mode'),'exit-confirm');assert.equal(events.length,2);
 r("for(let i=0;i<120;i++)step(1/60);press('b')");assert.equal(r('mode'),'pause');assert.equal(r('JSON.stringify([time,round,wins,me,ol,things,dist,t])'),pausedState);
 r("press('b');press('a')");assert.equal(r('mode'),'pause','default A stays');
 r("press('b');press('down');press('a');press('b')");assert.equal(events.at(-1).status,'quit');assert.equal(events.length,3);
 fs.writeFileSync('/tmp/shadow-tag-render.png',canvas.toBuffer('image/png'));
 console.log('PASS actual supplied Shadow Tag physics 35-second round, native canvas, outfit crop, authenticated one-round host, win/loss and quit results.');
})().catch(e=>{console.error(e);process.exitCode=1});
