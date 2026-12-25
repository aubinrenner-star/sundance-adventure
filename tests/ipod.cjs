// iPod: find order, headphones, menus, and the unchanged audio engine underneath.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname+'/../',html=fs.readFileSync(root+'dist/index.html','utf8');
/* ---- find order ---- */
const block=html.slice(html.indexOf('const headphonesID='),html.indexOf('function collectLostFind('));
const ids=['pole','mitten','found-goggles','found-headphones','found-ipod-classic','found-bra'];
const c=vm.createContext({ipodID:'found-ipod-classic',lostFindCatalog:ids.map(id=>({id,weight:1})),underLiftFindSegments:new Set(['rays-run']),foundItems:{},sold:{},lostFindCooldown:0,lastLostFindId:null,headphoneTries:0,uniqueLostFinds:new Set(["found-ipod-classic","found-headphones"])});
vm.runInContext(block,c);
const plan=r=>c.planLostFind({segments:[{id:'rays-run'}]},typeof r==='function'?r:()=>r)?.itemId??null;
for(const r of [0,.2,.34]){assert.ok(!['found-ipod-classic','found-headphones'].includes(plan(r)),'neither is ever the first find')}
c.foundItems={pole:true};for(const r of [0,.1,.9])assert.notEqual(plan(r),'found-ipod-classic','Tom’s iPod is no longer a lift find');
c.foundItems={pole:true,mitten:true};for(const r of [0,.5,.99])assert.notEqual(plan(r),'found-ipod-classic');
c.lostFindCooldown=1;assert.ok(plan(0));c.lostFindCooldown=0;
c.lastLostFindId='found-ipod-classic';assert.notEqual(plan(.99),'found-ipod-classic');c.lastLostFindId='mitten';
c.foundItems={pole:true,mitten:true,'found-ipod-classic':true};c.headphoneTries=0;
assert.notEqual(plan(0),'found-headphones','not on the first following descent');assert.equal(c.headphoneTries,0,'planning/cancelling does not consume a chance');c.headphoneTries=1;assert.equal(plan(0),'found-headphones');assert.ok(plan(.99));c.headphoneTries=3;assert.equal(plan(.99),'found-headphones','due by fourth eligible ride');
c.lastLostFindId='found-headphones';assert.notEqual(plan(.99),'found-headphones');c.lastLostFindId='mitten';assert.equal(plan(.99),'found-headphones');
c.foundItems['found-headphones']=true;assert.ok(!['found-ipod-classic','found-headphones'].includes(plan(0)),'no duplicates');
c.sold={'found-ipod-classic':true};c.foundItems={pole:true,mitten:true};assert.notEqual(plan(.5),'found-ipod-classic','sold in old save: recover on Tom’s run instead');
/* ---- menus ---- */
const P=require(root+'dist/assets/ipod.js');
const tracks=[{id:'a',title:'A',artist:'One',album:'First',playlists:['Chill'],friends:['RJ'],available:true},{id:'b',title:'B',artist:'Two',playlists:[],friends:[],available:false}];
let st={trackId:null,paused:true,favorites:[],repeat:'off'},phones=false,complaints=0,vol=.5,closed=0,calls=[];
const audio={library:()=>tracks,ipodState:()=>st,playIpod:id=>{calls.push('play '+id);st={...st,trackId:id||'a',paused:false,playing:true,duration:100,position:10};return true},pauseIpod:()=>{st={...st,paused:true,playing:false}},setPlaylist:id=>calls.push('list '+id),setShuffle:()=>{},nextIpod:()=>true,previousIpod:()=>true,seekIpod:n=>calls.push('seek '+n),toggleFavorite:id=>{st.favorites=st.favorites.includes(id)?[]:[id]},tick:()=>{}};
P.setup({api:()=>audio,headphones:()=>phones,complain:()=>complaints++,volume:v=>v===undefined?vol:(vol=v),close:()=>closed++});
const pick=label=>{const i=P.rows().findIndex(r=>r.label.startsWith(label));assert.ok(i>=0,label);P.scroll(-99);P.scroll(i);P.input('a')};
assert.deepEqual(P.rows().map(r=>r.label),['Music','Shuffle Songs','Settings']);
pick('Music');assert.deepEqual(P.rows().map(r=>r.label),['Playlists','Artists','Albums','All Songs','Friends’ Favorites','My Favorites']);
pick('All Songs');assert.deepEqual(P.rows().map(r=>r.label),['A','B (preview)'],'whole library shows without headphones');
pick('A');assert.equal(complaints,1);assert.deepEqual(calls,[],'nothing plays without headphones');
P.input('play');assert.equal(complaints,2);assert.deepEqual(calls,[]);
pick('B');assert.equal(complaints,3);phones=true;pick('B');assert.equal(P.state().menu,'store');assert.match(P.html(),/Open song preview/);assert.match(P.html(),/https:\/\/music.apple.com\/us\/search\?term=B%20Two/);assert.deepEqual(calls,[]);const opened=[];globalThis.open=(...args)=>opened.push(args);P.input('a');delete globalThis.open;assert.deepEqual(opened,[['https://music.apple.com/us/search?term=B%20Two','_blank','noopener,noreferrer']]);assert.deepEqual(calls,[]);const hits=[{kind:'song',trackName:'B',artistName:'Not Two',trackViewUrl:'https://music.apple.com/us/song/123'},{kind:'song',trackName:'B',artistName:'Two',trackViewUrl:'https://music.apple.com/us/song/456'}];assert.equal(P.matchStoreTrack(tracks[1],hits),hits[1]);assert.equal(P.matchStoreTrack(tracks[1],[{...hits[1],trackViewUrl:'https://evil.example/song'}]),null);P.input('b');
phones=true;pick('A');assert.deepEqual(calls,['list all','play a']);assert.equal(P.state().menu,'now');
P.scroll(1);assert.equal(vol,.55);P.input('a');P.scroll(2);assert.equal(calls.at(-1),'seek 20');P.input('a');P.scroll(1);assert.deepEqual(st.favorites,['a']);P.scroll(1);assert.deepEqual(st.favorites,['a']);P.scroll(-1);assert.deepEqual(st.favorites,[]);
P.input('play');assert.equal(st.paused,true);
P.input('b');assert.equal(P.state().menu,'songs');P.input('b');P.input('b');P.input('b');assert.equal(closed,1);
for(const [menu,name] of [['Playlists','Chill'],['Artists','One'],['Albums','First'],['Friends','RJ']]){P.reset();pick('Music');pick(menu);pick(name);assert.deepEqual(P.rows().map(r=>r.id),['a'],menu)}
/* ---- audio engine: unsupplied files are listed, never playable ---- */
globalThis.SundanceAudioManifest={scenes:{},effects:{},playlist:[{id:'one',title:'One',artist:'X',album:'Y',friends:['RJ'],src:'tracks/one.mp3'},{id:'two',title:'Two'}]};
const win={location:{origin:'https://g',href:'https://g/index.html'},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},setInterval(){},clearInterval(){}};win.parent=win;
const a=vm.createContext({window:win,URL,URLSearchParams,module:{exports:{}},SundanceAudioManifest:globalThis.SundanceAudioManifest});vm.runInContext(fs.readFileSync(root+'dist/assets/audio/audio.js','utf8'),a);
const api=win.SundanceAudio;assert.deepEqual([...api.library().map(t=>[t.id,t.available].join())],['one,true','two,false']);assert.equal(api.playlist().length,1);assert.equal(api.playIpod('two'),false);
assert.ok(api.playlists().some(l=>l.id==='friend:RJ')&&api.playlists().some(l=>l.id==='album:Y'));
/* ---- headphones for sale ---- */
for(const f of ['index','new-game','sprite-repair-v14']){const s=fs.readFileSync(root+'dist/'+f+'.html','utf8');assert.ok(s.includes('ownsIpod()&&!ownsHeadphones()?[headphonesStoreItem]'),f)}
console.log('PASS iPod find order and pity, headphone gate, full library menus, click-wheel actions, unsupplied songs never play');
// A long selected title wraps to two lines, so one fewer row is drawn and none is clipped.
{const assert=require('node:assert/strict'),pod=require('../dist/assets/ipod.js');const make=title=>Array.from({length:12},(_,i)=>({id:'t'+i,title:title+i,available:false}));
for(const [title,rows] of [['Short ',6],['A Rather Long Song Title ',5]]){pod.setup({api:()=>({library:()=>make(title),ipodState:()=>({})}),headphones:()=>true,volume:()=>1});pod.reset();for(const k of ['a','d','d','a'])pod.input(k);assert.equal(pod.html().match(/class="ipod-row/g).length,rows,title)}}
