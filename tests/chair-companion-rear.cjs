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
 const draw=(companion,companions)=>{calls.length=0;C.options={phase:'approach',elapsed:4000,duration:10000,companion,companions};vm.runInContext('SundanceLiftRide.draw(ctx,options)',C);return calls.filter(c=>/(seated-rear|family-v2-rear-native)\.png/.test(c[0])&&!/blake/.test(c[0]))};
 const rear=draw({id:'ollie',png:'assets/characters/standing/Ollie-Standing-No-Skis.png'},['rj']);
 assert.equal(rear.length,2);assert.ok(rear[0][0].endsWith('ollie-family-v2-rear-native.png'));assert.ok(rear[1][0].endsWith('rj-family-v2-rear-native.png'));assert.ok(rear[0][4]<rear[1][4]);assert.ok(rear[0][1]+rear[0][3]<=rear[1][1]);assert.ok(!calls.some(c=>/Ollie-Standing-No-Skis/.test(c[0])));
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-kids.png',canvas.toBuffer('image/png'));
 const adults=draw({id:'cam'},['cam','brett','caleb','rob','tom','kasey','kenzie','kelsie']);
 assert.equal(adults.length,7);assert.equal(adults.filter(c=>c[0].endsWith('cam-seated-rear.png')).length,1);
 assert.equal(adults.filter(c=>c[0].endsWith('/men-seated-rear.png')).length,3);
 assert.equal(adults.filter(c=>c[0].endsWith('women-seated-rear.png')).length,2);
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-crew.png',canvas.toBuffer('image/png'));
 const k=draw({id:'kelsie',png:'assets/characters/standing/kelsie-seated.png'},[]);
 assert.equal(k.length,1);assert.ok(k[0][0].endsWith('women-seated-rear.png'));assert.ok(!calls.some(c=>c[0].endsWith('kelsie-seated.png')));
 // Active Ski Utah class: all four students sit together on the following chair,
 // even when Blake has three other friends on his chair.
 calls.length=0;C.options={phase:'approach',elapsed:4000,duration:10000,companions:['cam','rob','tom','kelsie'],studentPassengers:['student-1','student-2','student-3','student-4','student-1']};vm.runInContext('SundanceLiftRide.draw(ctx,options)',C);
 const classSeats=calls.filter(c=>c[0].endsWith('student-seated-rear-native.png'));
 assert.equal(classSeats.length,4);assert.deepEqual(classSeats.map(c=>c[1]),[0,40,80,120]);assert.ok(classSeats.every(c=>c[7]<=17&&c[8]===22&&c[6]===classSeats[0][6]));
 assert.ok(classSeats.slice(1).every((c,i)=>c[5]-classSeats[i][5]>=15),'no overlapping students');
 assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('student-seated-rear-native.png'));
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-class.png',canvas.toBuffer('image/png'));
 calls.length=0;C.options={phase:'approach',elapsed:4000,duration:10000,companions:['cam','rob','tom']};vm.runInContext('SundanceLiftRide.draw(ctx,options)',C);assert.equal(calls.filter(c=>c[0].endsWith('student-seated-rear-native.png')).length,0);
 calls.length=0;C.options={phase:'approach',elapsed:4000,duration:10000,companions:['aubin','rob','cam','aubin']};vm.runInContext('SundanceLiftRide.draw(ctx,options)',C);
 const aubin=calls.filter(c=>c[0].endsWith('aubin-family-v2-rear-native.png'));assert.equal(aubin.length,1);assert.deepEqual(aubin[0].slice(3,5),[20,31]);assert.ok(fs.readFileSync('dist/sw.js','utf8').includes('aubin-family-v2-rear-native.png'));
 if(process.env.CHAIR_QA)fs.writeFileSync(process.env.CHAIR_QA+'-aubin.png',canvas.toBuffer('image/png'));
 for(const f of ['children','men','women'])assert.ok(fs.readFileSync('dist/sw.js','utf8').includes(f+'-seated-rear.png'));
 console.log('PASS exact rear artwork for kids and all eight crew, old save descriptor ignores front art, deduplicated quad groups, child sizes, class seats, offline assets and native 2x scene.');
})().catch(e=>{console.error(e);process.exitCode=1})
