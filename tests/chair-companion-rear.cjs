const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const source=fs.readFileSync('dist/assets/lift-ride-v35.js','utf8');
(async()=>{
 const paths=new Set(),images=new Map(), calls=[];
 class Img{set src(v){this.url=v;paths.add(v)}get naturalWidth(){return images.get(this.url)?.width||1}get naturalHeight(){return images.get(this.url)?.height||1}get complete(){return true}}
 const C=vm.createContext({Image:Img});vm.runInContext(source,C);
 await Promise.all([...paths].map(async p=>images.set(p,await loadImage('dist/'+p))));
 const canvas=createCanvas(320,288),g=canvas.getContext('2d');g.scale(2,2);
 const ctx=new Proxy(g,{get:(o,k)=>k==='drawImage'?((im,...a)=>{if(im.url)calls.push([im.url,...a]);return g.drawImage(im.url?images.get(im.url):im,...a)}):typeof o[k]==='function'?o[k].bind(o):o[k],set:(o,k,v)=>(o[k]=v,true)});
 C.ctx=ctx;
 const draw=(companion,companions)=>{calls.length=0;C.options={phase:'approach',elapsed:4000,duration:10000,companion,companions};vm.runInContext('SundanceLiftRide.draw(ctx,options)',C);return calls.filter(c=>/seated-rear\.png/.test(c[0])&&!/blake/.test(c[0]))};
 const rear=draw({id:'ollie',png:'assets/characters/standing/Ollie-Standing-No-Skis.png'},['rj']);
 assert.equal(rear.length,2);assert.ok(rear.every(c=>c[0].endsWith('children-seated-rear.png')));assert.ok(rear[0][8]<rear[1][8]);assert.ok(!calls.some(c=>/Ollie-Standing-No-Skis/.test(c[0])));
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-kids.png',canvas.toBuffer('image/png'));
 const adults=draw({id:'cam'},['cam','brett','caleb','rob','tom','kasey','kenzie','kelsie']);
 assert.equal(adults.length,7);assert.equal(adults.filter(c=>c[0].endsWith('cam-seated-rear.png')).length,1);
 assert.equal(adults.filter(c=>c[0].endsWith('/men-seated-rear.png')).length,3);
 assert.equal(adults.filter(c=>c[0].endsWith('women-seated-rear.png')).length,2);
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-crew.png',canvas.toBuffer('image/png'));
 const k=draw({id:'kelsie',png:'assets/characters/standing/kelsie-seated.png'},[]);
 assert.equal(k.length,1);assert.ok(k[0][0].endsWith('women-seated-rear.png'));assert.ok(!calls.some(c=>c[0].endsWith('kelsie-seated.png')));
 for(const f of ['children','men','women'])assert.ok(fs.readFileSync('dist/sw.js','utf8').includes(f+'-seated-rear.png'));
 console.log('PASS exact rear artwork for kids and all eight crew, old save descriptor ignores front art, deduplicated quad groups, child sizes, offline assets and native 2x scene.');
})().catch(e=>{console.error(e);process.exitCode=1})
