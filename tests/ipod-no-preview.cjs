const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const catalog=require('../dist/assets/audio/manifest.js').playlist;
assert.equal(catalog.length,83);assert.ok(!catalog.some(t=>[t.title,t.artist,t.album].some(v=>/preview/i.test(v||''))));
const sandbox={module:{exports:{}},Math};vm.runInNewContext(fs.readFileSync(__dirname+'/../dist/assets/ipod.js','utf8'),sandbox);
const P=sandbox.module.exports;let tracks=catalog.map(t=>({...t,available:true})),st={paused:true,repeat:'off'},vol=.5;
tracks[0]={...tracks[0],title:tracks[0].title+' (preview)',artist:tracks[0].artist+' [PREVIEW]',album:'Load Preview'};tracks[1]={...tracks[1],title:tracks[1].title+' - Load preview'};
const api={library:()=>tracks,ipodState:()=>st,playIpod:id=>{st={...st,trackId:id,paused:false,playing:true,duration:180,position:0};return true},setPlaylist(){},tick(){},setShuffle(){},seekIpod(){},setClicker(){},setRepeat(){},restIpod(){}};
P.setup({api:()=>api,headphones:()=>true,complain(){},volume:v=>v===undefined?vol:vol=v,close(){}});
const check=()=>assert.ok(!/preview/i.test(P.html()),P.html());
check();P.input('a');check();assert.equal(P.rows().length,83);
for(let i=0;i<83;i++){P.scroll(-999);P.scroll(i);check();assert.equal(P.rows()[i].label,catalog[i].title);P.input('a');check();P.input('a');check();P.input('b');check();}
P.input('b');P.scroll(2);P.input('a');check();P.input('b');tracks=[];P.scroll(-999);P.input('a');check();P.input('b');P.scroll(1);P.input('a');check();tracks=[{...catalog[0],available:false}];P.scroll(-99);P.input('a');check();P.input('a');check();assert.match(P.html(),/recording isn’t available/);
console.log('PASS all 83 iPod title/Now Playing screens, settings, empty and unavailable states; legacy preview labels filtered');
