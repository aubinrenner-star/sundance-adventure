'use strict';
/* Camera module checks that need no browser: registry coverage, album rules, layout, hooks. */
const assert=require('assert'),fs=require('fs'),path=require('path');
const dist=path.join(__dirname,'..','dist'),read=f=>fs.readFileSync(path.join(dist,f),'utf8');
const C=require('../dist/assets/photo/compositor.js'),S=require('../dist/assets/photo/scenes.js'),A=require('../dist/assets/photo/album.js');

/* every backdrop and cast file exists and is precached */
const sw=read('sw.js'),files=new Set();
for(const c of Object.values(C.CAST)){files.add(c.src);if(c.smile)files.add(c.smile)}
const art=list=>(list||[]).forEach(r=>files.add('assets/world/'+r[0]+'.png'));
for(const s of Object.values(S.scenes)){art(s.art);Object.values(s.spots||{}).forEach(x=>art(x.art));if(s.image)files.add('assets/world/'+s.image+'.png')}
for(const f of ['scenes.js','compositor.js','album.js','mode.js','photo.css'])files.add('assets/photo/'+f);
files.add('assets/audio/sfx/PHOTO-SFX-01_Shutter.wav');
for(const f of files){assert(fs.existsSync(path.join(dist,f)),'missing '+f);assert(sw.includes('./'+f),'not precached '+f)}

/* scene resolution: spot, fallback */
assert.strictEqual(S.resolve('schoolApproach',{x:100,y:300,entities:[{type:'cafe',x:103,y:298}]}).id,'schoolApproach:creekside');
assert.strictEqual(S.resolve('flatheadLower').name,'Flathead Base');
assert.strictEqual(S.resolve('somewhereNew').kind,'outdoor');
assert.strictEqual(S.resolve('somewhereNew',{},true).kind,'plain');

/* Bearclaw stays at Bearclaw: its view is for the deck, its cabin for Blake standing beside it */
assert(/kind==='deck'\)\{const view=await image\(A\+'bearclaw-v85\/bearclaw-deck-view/.test(read('assets/photo/compositor.js')),'deck view is deck-only');
for(const [id,s] of Object.entries(S.scenes))if(!['bearclawDeck','bearclawInterior','redsSummit'].includes(id))assert(!/bearclaw/i.test(JSON.stringify(s)),id+' shows Bearclaw');
const summit=(x,y)=>S.resolve('redsSummit',{x,y,entities:[{type:'mountainCabin',x:93,y:90}]});
assert.strictEqual(summit(93,108).name,'Bearclaw Cabin');assert.strictEqual(summit(200,120).name,'Red’s Summit');assert(!/bearclaw/i.test(JSON.stringify(summit(330,190).art)));

/* layout: whole-number scale, nobody's head leaves the frame, shorter people stand in front */
const actor=(id,w=34,h=60)=>({id,art:{width:w,height:h}});
const [solo]=C.layout('portrait',[actor('brett')]);assert.strictEqual(solo.k,2);assert(solo.y>=0&&solo.x+solo.w<=C.W);
const [friend,blake]=C.layout('selfie',[actor('blake',29,56),actor('ollie',27,46)]);assert(friend.a.id==='ollie'&&friend.y>blake.y&&friend.x<blake.x+blake.w,'shoulders overlap');
for(const n of [4,9,15]){
 const group=C.layout('group',[actor('blake',29,56),...Array.from({length:n-1},(_,i)=>actor('f'+i,34,i<2?46:60))]);
 assert.strictEqual(group.length,n);assert(group.every(p=>p.k===1&&p.x>=0&&p.x+p.w<=C.W&&p.y>=0&&p.y+p.h<=C.H),'group of '+n+' stays in frame');
 const front=Math.max(...group.map(p=>p.y+p.h));assert(group.filter(p=>p.a.art.height<60).every(p=>p.y+p.h===front),'short people in front');
}
assert.deepStrictEqual(C.layout('landscape',[actor('blake')]),[]);
assert(C.hasSilly(['blake','kelsie'],'selfie')&&C.hasSilly(['rob'],'portrait')&&!C.hasSilly(['rob'],'group')&&!C.hasSilly(['blake','kasey'],'selfie'));
for(const c of Object.values(C.CAST))for(const src of [c.src,c.silly?.src])if(src)assert(fs.existsSync(path.join(__dirname,'../dist',src)),src);

/* album rows are sanitized, ordered, and small */
const row=(seq,id='p-abcdef-'+seq)=>({id,seq,who:['blake'],mode:'selfie',outfit:{pants:true,helmet:false},caption:'x'.repeat(99),image:'data:image/png;base64,AAAA'});
const clean=A.sanitize([row(2),row(1),row(2),{id:'../bad'},null]);
assert.deepStrictEqual(clean.map(r=>r.seq),[1,2]);assert.strictEqual(clean[0].caption.length,28);assert(!('image' in clean[0]));assert.deepStrictEqual(clean[0].outfit,{pants:true});
assert.deepStrictEqual(A.sanitize(undefined),[]);assert.strictEqual(A.nextSeq(clean),3);

/* a blob is kept while any save still mentions it */
const storage={data:{a:'{"photoAlbum":[{"id":"p-abcdef-1"}]}'},get length(){return Object.keys(this.data).length},key(i){return Object.keys(this.data)[i]},getItem(k){return this.data[k]}};
assert(A.referenced('p-abcdef-1',storage));assert(!A.referenced('p-abcdef-2',storage));

/* all three entry pages carry the same hooks, and the camera stays 8 coins */
for(const page of ['index.html','new-game.html','sprite-repair-v14.html']){const html=read(page);
 for(const need of ['assets/photo/mode.js','lastWorldPeople=npcs.slice()','lessonKnown,photoAlbum}))',"rows=['Take Photo','Photo Album']",'photoMode.slideshow(','{"id":"gift-camera","name":"Polaroid Camera","price":8'])assert(html.includes(need),page+' lacks '+need)}
/* the camera code never writes game state */
assert(!/\b(coins|health|equipped|purchased|foundItems)\b|saveProgress|localStorage\.setItem/.test(read('assets/photo/mode.js').replace(/\/\*[\s\S]*?\*\//g,'')),'mode.js reaches into game state');

(async()=>{
 const stored=new Map(),store={put:async(id,b)=>stored.set(id,b),get:async id=>stored.get(id)||null};
 const png=Buffer.alloc(40);Buffer.from([137,80,78,71,13,10,26,10]).copy(png);png.writeUInt32BE(160,16);png.writeUInt32BE(120,20);
 const album=photos=>JSON.stringify({game:'sundance-adventure',kind:'photo-album',format:1,photos});
 const out=await A.importAlbum(album([{meta:row(1),png:png.toString('base64')},{meta:row(2),png:'bm90IGEgcG5n'}]),[],store);
 assert.deepStrictEqual([out.added,out.bad,out.rows.length,stored.size],[1,1,1,1]);
 assert.strictEqual((await A.importAlbum(album([{meta:row(1),png:png.toString('base64')}]),out.rows,store)).added,0,'no duplicates');
 await assert.rejects(A.importAlbum('{"game":"other"}',[],store),/not a Sundance photo album/);
 console.log('PASS photo camera and album');
})().catch(e=>{console.error(e);process.exit(1)});
