/* Blake's iPod: menus, click wheel and device art. Playback stays in assets/audio/audio.js.
   The menu logic has no DOM, so tests can drive it; the view is built only in a browser. */
(function(root){
'use strict';
const WHEEL_STEP=24; // degrees of thumb travel per menu step
const NO_FILE='That song file isn’t added yet.';
const time=n=>{n=Math.max(0,Math.floor(n||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
let hooks=null,stack=[{id:'main',cursor:0}],nowMode='volume',message='';

/* Optional vibration on supported devices. iPhone Safari may not vibrate; audible click remains. */
const BUZZ_KEY='sundance-ipod-haptics';
let buzzOn=true;try{buzzOn=root.localStorage?.getItem(BUZZ_KEY)!=='off'}catch{}
const setBuzz=on=>{buzzOn=on;try{root.localStorage.setItem(BUZZ_KEY,on?'on':'off')}catch{}box?.classList.toggle('nobuzz',!on)};
const buzz=()=>{if(buzzOn)try{root.navigator?.vibrate?.(8)}catch{}};
const api=()=>hooks?.api?.()||{};
const status=()=>api().ipodState?.()||{};
const library=()=>(api().library?.()||(api().playlist?.()||[]).map(t=>({...t,available:true}))).filter(t=>t&&typeof t.id==='string');
const top=()=>stack[stack.length-1];
const push=(id,title,arg)=>{stack.push({id,title,arg,cursor:0})};
function ready(){if(hooks?.headphones?.())return true;hooks?.complain?.();return false}

/* Which songs belong to a list ID such as 'artist:Name' or 'friend:RJ'. */
function songsIn(list){
 const all=library(),cut=list.indexOf(':'),kind=cut<0?list:list.slice(0,cut),name=list.slice(cut+1);
 if(kind==='all')return all;
 if(kind==='favorites')return all.filter(t=>(status().favorites||[]).includes(t.id));
 if(kind==='artist')return all.filter(t=>t.artist===name);
 if(kind==='album')return all.filter(t=>t.album===name);
 if(kind==='friend')return all.filter(t=>(t.friends||[]).includes(name));
 return all.filter(t=>(t.playlists||[]).includes(name));
}
const names=pick=>[...new Set(library().flatMap(pick).filter(Boolean))].sort();

// For songs without a local recording, provide a legitimate store listing link.
 // Never load preview audio into the game or modify the local playback queue.
const storeCache=new Map();
const canonical=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const storeSearch=t=>'https://music.apple.com/us/search?term='+encodeURIComponent([t.title||t.id,t.artist].filter(Boolean).join(' '));
function safeStoreLink(v){try{const u=new URL(v);return u.protocol==='https:'&&['music.apple.com','itunes.apple.com'].includes(u.hostname)?u.href:null}catch{return null}}
function matchStoreTrack(track,results){const name=canonical(track.title),artist=canonical(track.artist);return (results||[]).find(r=>r.kind==='song'&&canonical(r.trackName)===name&&canonical(r.artistName)===artist&&safeStoreLink(r.trackViewUrl))||null}
function storeLink(track){return storeCache.get(track.id)?.url||storeSearch(track)}
function openStore(track){if(!track)return;const u=storeLink(track);if(typeof root.open==='function')root.open(u,'_blank','noopener,noreferrer')}
function offerStore(track){
 push('store','Song preview',track.id);
 if(storeCache.has(track.id)||typeof root.fetch!=='function'||!doc)return;
 const state={url:storeSearch(track)};storeCache.set(track.id,state);
 // Metadata only, and only after the player selects the song.
 const query='https://itunes.apple.com/search?media=music&entity=song&country=US&limit=20&term='+encodeURIComponent([track.title,track.artist].filter(Boolean).join(' '));
 root.fetch(query,{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():null).then(data=>{const hit=matchStoreTrack(track,data?.results);if(hit){state.url=safeStoreLink(hit.trackViewUrl);state.exact=true;refresh()}}).catch(()=>{});
}
function selectedStoreTrack(){return library().find(t=>t.id===top().arg)}
function play(track,list){
 if(!ready())return;
 if(track.available===false&&!track.retry){offerStore(track);return}
 api().setPlaylist?.(list);
 if(api().playIpod?.(track.id)){stack=stack.filter(s=>s.id!=='now');push('now','Now Playing');nowMode='volume'}else message=NO_FILE;
}
function shuffleSongs(){
 if(!ready())return;
 const open=library().filter(t=>t.available!==false);
 if(!library().length){message='No songs registered yet.';return}
 if(!open.length){message='Choose a song for its store preview.';return}
 api().setShuffle?.(true);
 play(open[Math.floor(Math.random()*open.length)],'all');
}
function playPause(){
 const st=status();
 if(st.trackId&&!st.paused){api().pauseIpod?.();return}
 if(!ready())return;
 if(!api().playIpod?.(st.trackId||undefined))message=library().length?NO_FILE:'No songs registered yet.';
}
function skip(by){
 if(!ready())return;
 if(!(by>0?api().nextIpod?.():api().previousIpod?.()))message=library().length?NO_FILE:'No songs registered yet.';
}

/* Rows of the current menu. */
function rows(){
 const s=top(),menu=(label,id,title,arg)=>({label,more:true,run:()=>push(id,title||label,arg)});
 const groups=(kind,list)=>list.map(name=>menu(name,'songs',name,kind+':'+name));
 const st=status();
 if(s.id==='main')return [menu('Music','music'),{label:'Shuffle Songs',run:shuffleSongs},menu('Settings','settings'),
  ...(st.trackId||st.lastTrackId?[menu('Now Playing','now')]:[])];
 if(s.id==='music')return [menu('Playlists','playlists'),menu('Artists','artists'),...(names(t=>[t.album]).length?[menu('Albums','albums')]:[]),
  menu('All Songs','songs','All Songs','all'),menu('Friends’ Favorites','friends'),menu('My Favorites','songs','My Favorites','favorites')];
 if(s.id==='playlists')return groups('list',names(t=>t.playlists||[]));
 if(s.id==='artists')return groups('artist',names(t=>[t.artist]));
 if(s.id==='albums')return groups('album',names(t=>[t.album]));
 if(s.id==='friends')return groups('friend',names(t=>t.friends||[]));
 if(s.id==='songs')return songsIn(s.arg).map(t=>({id:t.id,more:t.available===false&&!t.retry,
  label:(st.trackId===t.id&&st.playing?'♫ ':'')+((st.favorites||[]).includes(t.id)?'★ ':'')+(t.title||t.id)+(t.retry?' (retry)':t.available===false?' (preview)':''),
  run:()=>play(t,s.arg)}));
 if(s.id==='settings')return [
  {label:'Shuffle',value:st.shuffle?'On':'Off',run:()=>api().setShuffle?.(!st.shuffle)},
  {label:'Repeat',value:{all:'Playlist',one:'Song'}[st.repeat]||'Off',run:()=>api().setRepeat?.({off:'all',all:'one',one:'off'}[st.repeat]||'all')},
  {label:'Clicker',value:st.clicker===false?'Off':'On',run:()=>api().setClicker?.(st.clicker===false)},
  {label:'Haptics',value:buzzOn?'On':'Off',run:()=>setBuzz(!buzzOn)},
  {label:'Stop music',run:()=>{if(api().restIpod)api().restIpod();else api().stopIpod?.()}}];
 return [];
}
function nowTrack(){const st=status();return library().find(t=>t.id===(st.trackId||st.lastTrackId))}

/* A positive step is clockwise: further down a list, or louder / later / favorite on Now Playing. */
function scroll(step){
 message='';
 if(top().id==='now'){
  const st=status(),t=nowTrack();
  if(nowMode==='volume')hooks.volume(Math.max(0,Math.min(1,Math.round((hooks.volume()+step*.05)*100)/100)));
  else if(nowMode==='scrub'){if(st.duration>0)api().seekIpod?.(st.position+step*5)}
  else if(t&&(st.favorites||[]).includes(t.id)!==step>0)api().toggleFavorite?.(t.id);
  api().tick?.();buzz();return;
 }
 const n=rows().length,s=top();if(!n)return;
 const next=Math.max(0,Math.min(n-1,s.cursor+step));
 if(next!==s.cursor){s.cursor=next;api().tick?.();buzz()}
}
function menuBack(){message='';if(stack.length>1)stack.pop();else hooks.close?.()}
function center(){
 message='';
 if(top().id==='store'){openStore(selectedStoreTrack());return}
 if(top().id==='now'){nowMode={volume:'scrub',scrub:'rate',rate:'volume'}[nowMode];return}
 const list=rows();list[Math.min(top().cursor,list.length-1)]?.run();
}
/* D-pad and keys: u d l r a b. */
function input(k){
 const now=top().id==='now';
 if(k==='a')center();else if(k==='b'||k==='menu')menuBack();else if(k==='play'){message='';if(top().id==='store')openStore(selectedStoreTrack());else playPause()}
 else if(k==='next'){message='';skip(1)}else if(k==='prev'){message='';skip(-1)}
 else if(k==='u')scroll(now?1:-1);else if(k==='d')scroll(now?-1:1);
 else if(k==='r'){if(now){message='';skip(1)}else center()}
 else if(k==='l'){if(now){message='';skip(-1)}else menuBack()}
 refresh();
}

/* ---------- view ---------- */
const doc=root.document;
let box=null,screenEl=null,timer=null,drag=null,shownHtml='';
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS='#sundance-ipod{position:fixed;left:0;right:0;top:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(20,33,52,.82);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:MonogramExtended,monospace}'+
'#sundance-ipod[hidden]{display:none}.ipod-body{width:250px;height:420px;flex:none;background:#eef0ee;border:4px solid #243349;border-radius:22px;box-shadow:inset -5px -6px 0 #c5cbcc,inset 4px 4px 0 #fff;display:flex;flex-direction:column;align-items:center;padding-top:14px;box-sizing:border-box}'+
'.ipod-lcd{width:214px;height:178px;background:#cfe3d3;border:4px solid #243349;border-radius:6px;color:#1d3040;font-size:19px;line-height:1.05;overflow:hidden;box-sizing:border-box}'+
'.ipod-title{border-bottom:2px solid #1d3040;text-align:center;padding:1px 4px 2px;white-space:nowrap;overflow:hidden}.ipod-row{display:flex;justify-content:space-between;padding:1px 6px;white-space:nowrap;overflow:hidden}.ipod-row span{overflow:hidden;text-overflow:ellipsis}.ipod-row.on{background:#1d3040;color:#dff0e2;white-space:normal}.ipod-row.on span{overflow:visible;overflow-wrap:anywhere}.ipod-row.off{opacity:.55}'+
'.ipod-store-title{max-height:64px;overflow:hidden;overflow-wrap:anywhere}.ipod-store-link{display:block;background:#1d3040;color:#dff0e2;padding:5px 3px;touch-action:manipulation;text-decoration:underline;font-size:17px}.ipod-store-help{font-size:14px}.ipod-note{padding:3px 8px;text-align:center}.ipod-bar{height:9px;border:2px solid #1d3040;margin:4px 12px}.ipod-bar i{display:block;height:100%;background:#1d3040}'+
'.ipod-wheel{position:relative;width:188px;height:188px;margin-top:14px;border-radius:50%;background:#d7dcdd;border:4px solid #243349;box-sizing:border-box;box-shadow:inset 3px 3px 0 #f6f8f8,inset -3px -3px 0 #aab3b6;touch-action:none;cursor:pointer}'+
'.ipod-wheel b{position:absolute;font-weight:400;font-size:21px;color:#243349;pointer-events:none}.ipod-wheel .m{top:9px;left:0;right:0;text-align:center}.ipod-wheel .p{bottom:9px;left:0;right:0;text-align:center}.ipod-wheel .n{right:12px;top:80px}.ipod-wheel .v{left:12px;top:80px}'+
'.ipod-tap{position:absolute;width:52px;height:44px;overflow:hidden;opacity:0}.ipod-tap input{opacity:0;pointer-events:none}.ipod-tap.c{inset:0;width:auto;height:auto}.ipod-tap.m{top:0;left:64px}.ipod-tap.p{bottom:0;left:64px}.ipod-tap.n{right:0;top:68px}.ipod-tap.v{left:0;top:68px}.nobuzz .ipod-tap{display:none}'+
'.ipod-center{position:absolute;left:58px;top:58px;width:64px;height:64px;border-radius:50%;border:4px solid #243349;background:#eef0ee;padding:0;touch-action:none}.ipod-center:active{background:#c5cbcc}';

function screenHtml(){
 const s=top();let title=s.title||'iPod',body='';
 if(s.id==='now'){
  const st=status(),t=nowTrack(),done=st.duration>0?Math.min(1,st.position/st.duration):0;
  if(!t)body='<div class="ipod-note">Nothing playing</div>';
  else body='<div class="ipod-note">'+esc(t.title||t.id)+'<br>'+esc(t.artist||'')+(t.album?'<br>'+esc(t.album):'')+'</div>'+
   (nowMode==='volume'?'<div class="ipod-note">Volume '+Math.round(hooks.volume()*100)+'%</div><div class="ipod-bar"><i style="width:'+Math.round(hooks.volume()*100)+'%"></i></div>':
    nowMode==='rate'?'<div class="ipod-note">'+((st.favorites||[]).includes(t.id)?'★ Favorite':'☆ Turn right to favorite')+'</div>':
    '<div class="ipod-bar"><i style="width:'+Math.round(done*100)+'%"></i></div><div class="ipod-note">Turn to seek</div>')+
   '<div class="ipod-note">'+(st.interrupted?'Game moment':st.playing?'▶':'❚❚')+' '+time(st.position)+(st.duration>0?' &nbsp; -'+time(st.duration-st.position):'')+'</div>'+
   (st.shuffle||st.repeat!=='off'?'<div class="ipod-note">'+[st.shuffle?'Shuffle':'',st.repeat==='one'?'Repeat song':st.repeat==='all'?'Repeat':''].filter(Boolean).join(' · ')+'</div>':'');
 }else if(s.id==='store'){
  const t=selectedStoreTrack();
  body=t?'<div class="ipod-note ipod-store-title">'+esc(t.title||t.id)+'<br>'+esc(t.artist||'')+'</div><div class="ipod-note"><a class="ipod-store-link" href="'+esc(storeLink(t))+'" target="_blank" rel="noopener noreferrer">Open song preview ↗</a></div><div class="ipod-note ipod-store-help">A Open in store · B Back</div>':'<div class="ipod-note">Song not found.</div>';
 }else{
  const list=rows();s.cursor=Math.max(0,Math.min(s.cursor,list.length-1));
  // A two-line selected title or a message takes one row's height; never clip the last row.
  const fit=6-(message?1:0)-((list[s.cursor]?.label||'').length>21?1:0),first=Math.max(0,Math.min(s.cursor-3,list.length-fit));
  body=list.length?list.slice(first,first+fit).map((r,i)=>'<div class="ipod-row'+(first+i===s.cursor?' on':'')+(r.off?' off':'')+'"><span>'+esc(r.label)+'</span><em>'+(r.value?esc(r.value):r.more?'&gt;':'')+'</em></div>').join('')
   :'<div class="ipod-note">'+(library().length?'Nothing here yet.':'No songs registered yet.')+'</div>';
 }
 return '<div class="ipod-title">'+esc(title)+'</div>'+(message?'<div class="ipod-note">'+esc(message)+'</div>':'')+body;
}
function refresh(){if(!screenEl||box.hidden)return;const html=screenHtml();if(html!==shownHtml){shownHtml=html;screenEl.innerHTML=html}}
function place(){
 const controls=doc.querySelector('main>section'),room=controls?Math.round(controls.getBoundingClientRect().top)-4:0;
 const height=room>=180?room:root.innerHeight;box.style.height=height+'px';
 box.firstElementChild.style.transform='scale('+Math.min(1.15,(height-10)/420,(root.innerWidth-10)/250).toFixed(3)+')';
}
const angle=e=>{const r=drag.rect;return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
function wheelDown(e){
 if(drag)return;e.preventDefault();
 const wheel=e.currentTarget;drag={id:e.pointerId,rect:wheel.getBoundingClientRect(),moved:0,carry:0,at:e.timeStamp,started:e.timeStamp};
 drag.last=angle(e);try{wheel.setPointerCapture(e.pointerId)}catch{}
}
function wheelMove(e){
 if(!drag||e.pointerId!==drag.id)return;e.preventDefault();
 const a=angle(e);let d=a-drag.last;
if(d>180)d-=360;if(d<-180)d+=360;
 const speed=Math.abs(d)/Math.max(8,e.timeStamp-drag.at);drag.last=a;drag.at=e.timeStamp;drag.moved+=Math.abs(d);drag.carry+=d;
 const fast=top().id==='songs'&&rows().length>12?speed>.9?3:speed>.5?2:1:1;
 while(Math.abs(drag.carry)>=WHEEL_STEP){const way=Math.sign(drag.carry);drag.carry-=way*WHEEL_STEP;scroll(way*fast)}
 refresh();
}
function wheelUp(e){
 if(!drag||e.pointerId!==drag.id)return;e.preventDefault();
 // A short touch that did not travel is a press on one of the four wheel buttons.
 if(drag.moved<12&&e.timeStamp-drag.started<700){const a=angle(e);api().tick?.();buzz();input(a>-135&&a<=-45?'menu':a>-45&&a<=45?'next':a>45&&a<=135?'play':'prev')}
 drag=null;
}
const release=e=>{if(drag&&e.pointerId===drag.id)drag=null};
function build(){
 const style=doc.createElement('style');style.textContent=CSS;doc.head.appendChild(style);
 box=doc.createElement('div');box.id='sundance-ipod';box.hidden=true;
 box.innerHTML='<div class="ipod-body" role="dialog" aria-label="iPod"><div class="ipod-lcd" aria-live="polite"></div><div class="ipod-wheel" aria-label="Click wheel"><b class="m">MENU</b><b class="n">&#9654;&#9654;</b><b class="p">&#9654;&#10074;&#10074;</b><b class="v">&#9664;&#9664;</b><button type="button" class="ipod-center" aria-label="Select"></button></div></div>';
 doc.body.appendChild(box);
 screenEl=box.querySelector('.ipod-lcd');
 box.classList.toggle('nobuzz',!buzzOn);

 const wheel=box.querySelector('.ipod-wheel'),middle=box.querySelector('.ipod-center');
 wheel.addEventListener('pointerdown',wheelDown);wheel.addEventListener('pointermove',wheelMove);wheel.addEventListener('pointerup',wheelUp);
 wheel.addEventListener('pointercancel',release);wheel.addEventListener('lostpointercapture',release);
 middle.addEventListener('pointerdown',e=>e.stopPropagation());
 middle.addEventListener('pointerup',e=>e.stopPropagation());
 middle.addEventListener('click',e=>{e.stopPropagation();api().tick?.();buzz();input('a')});
 box.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
 root.addEventListener('resize',()=>{if(!box.hidden)place()});
}
function show(){
 if(!doc?.body?.appendChild||!doc.head)return;
 if(!box)build();
 if(!box.hidden)return; // render() calls this every frame; inputs and the timer do the redrawing
 box.hidden=false;shownHtml='';place();refresh();timer=root.setInterval(refresh,500);
}
function hide(){if(!box||box.hidden)return;box.hidden=true;drag=null;root.clearInterval(timer)}

const view={
 setup:h=>{hooks=h},
 reset:()=>{stack=[{id:'main',cursor:0}];nowMode='volume';message=''},
 input,scroll,show,hide,rows,refresh,matchStoreTrack,nowPlaying:()=>{if(api().ipodState?.()?.trackId)push('now','Now Playing')},storeLink,
 state:()=>({menu:top().id,cursor:top().cursor,depth:stack.length,nowMode,message}),
 html:()=>hooks?screenHtml():''
};
root.SundanceIPod=view;
if(typeof module==='object'&&module.exports)module.exports=view;
})(typeof globalThis==='object'?globalThis:this);
