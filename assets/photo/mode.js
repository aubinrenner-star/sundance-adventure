/* Camera and album screens. The game is reached only through the host object, so this file
   cannot change money, health, gear, quests or NPCs. */
(function(root){'use strict';
function create(host){
 const C=root.SundancePhotoCompositor,Album=root.SundancePhotoAlbum,Scenes=root.SundancePhotoScenes;
 const store=host.store||root.SUNDANCE_PHOTO_STORE||Album.createStore(),urls=new Map(),prints=new Map();
 let st=null,version=0,token=0,timer=0;
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const reduced=()=>!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const bump=()=>{version++;host.refresh()};
 const later=(ms,fn)=>{clearTimeout(timer);const mine=token;timer=setTimeout(()=>{if(st&&mine===token)fn()},ms)};
 function go(stage,extra={}){clearTimeout(timer);st={...st,stage,cursor:0,notice:'',...extra};bump()}
 function begin(stage,extra={}){token++;st={stage,cursor:0,notice:'',...extra};host.enter();bump()}
 function end(){token++;clearTimeout(timer);st=null;host.leave();version++}
 const rows=()=>host.photos();

 /* ---------- taking a photo ---------- */
 function take(){begin('modes',{here:host.snapshot()})}
 const near=()=>[...new Set(st.here.people)].filter(id=>id!=='blake');
 const MODES=[['landscape','Landscape'],['object','Object / Detail'],['portrait','Portrait'],['selfie','Selfie'],['group','Group Photo']];
 function chooseMode(mode){
  if(mode==='landscape')return aim(mode,[]);
  if(mode==='object'){if(!st.here.objects?.length){st.notice='Nothing nearby. Try Landscape.';return bump()}return go('pick',{mode})}
  if(mode==='portrait'&&!near().length){st.notice='Nobody is close enough for a portrait.';return bump()}
  if(mode==='selfie'&&!near().length)return aim(mode,['blake']);
  go('pick',{mode,picked:mode==='group'?near().slice(0,14):[],subset:false})
 }
 function pickRows(){
  if(st.mode==='object')return st.here.objects.map(o=>({id:o.id,label:o.name}));
  const checking=st.mode==='group'||st.subset,names=near().map(id=>({id,label:(checking?(st.picked.includes(id)?'✓ ':'· '):'')+C.displayName(id)}));
  if(checking)return [{id:'go',label:'Frame it ('+(st.picked.length+1)+')'},...names];
  return st.mode==='selfie'?[...(names.length>1?[{id:'everyone',label:'Everyone nearby ('+(Math.min(14,names.length)+1)+')'},{id:'subset',label:'Choose people'}]:[]),...names,{id:'solo',label:'Just Blake'}]:names
 }
 function choosePerson(id){
  if(st.mode==='object'){const object=st.here.objects.find(o=>o.id===id);return frame('object',[],'classic',object)}
  if(st.mode==='selfie'&&!st.subset&&id==='everyone')return aim('selfie',['blake',...near().slice(0,14)]);
  if(st.mode==='selfie'&&!st.subset&&id==='subset')return go('pick',{subset:true,picked:near().slice(0,14)});
  if(st.mode==='group'||st.subset){
   if(id==='go')return aim(st.mode,['blake',...st.picked]);
   st.picked=st.picked.includes(id)?st.picked.filter(x=>x!==id):[...st.picked,id].slice(0,14);return bump()
  }
  aim(st.mode,st.mode==='portrait'?[id]:id==='solo'?['blake']:['blake',id])
 }
 /* A pose is only offered when someone in the shot has approved art that looks different. */
 function aim(mode,who){
  if(C.hasSilly(who,mode)||C.hasWave(who)||C.hasHug(who,st.here.outfit))return go('pose',{mode,who});
  frame(mode,who,'classic')
 }
 async function frame(mode,who,pose,object=null){
  go('loading',{mode,who,pose});const mine=token,here=st.here;
  const scene=Scenes.resolve(here.area,here,here.indoor);
  try{
   const shot=await C.compose({scene,view:here.view,mode,who,pose,outfit:here.outfit,object});
   const raising=await C.raiseArt(here.outfit).catch(()=>null);
   if(mine!==token||st?.stage!=='loading')return;
   go('aim',{shot,scene,object,raising,preview:shot.toDataURL()})
  }catch{if(mine===token&&st)go('modes',{notice:'The camera could not focus. Try again.'})}
 }
 function shutter(){
  if(st?.stage!=='aim')return;
  const quick=reduced();go('raise',{owner:host.token()});
  later(quick?0:450,()=>{host.sound('camera-shutter');go(quick?'develop':'flash');later(quick?0:110,()=>{if(st.stage==='flash')go('develop');save()})});
 }
 async function save(){
  const mine=token,{shot,scene,mode,who,here,pose,owner}=st;
  /* A photo belongs to the save that was active when the shutter fired. */
  const sameSave=()=>host.token()===owner;
  const list=rows(),meta=Album.cleanRow({id:Album.newId(),seq:Album.nextSeq(list),at:Date.now(),played:here.played,area:here.area,scene:scene.id,place:scene.name,mode,pose,who,outfit:here.outfit,caption:st.object?.name||''});
  let problem='',blob=null;
  try{
   blob=await C.toBlob(shot);
   if(list.length>=Album.MAX_PHOTOS)problem='Album full. Delete a photo to keep new ones.';
   else{
    await store.put(meta.id,blob);
    if(!sameSave()){await drop(meta.id);problem='The save changed. This photo was not added.'}
    else if(!host.commit([...rows(),meta])){await drop(meta.id);problem='Storage is full. Not in the album yet.'}
    else host.persist?.()
   }
  }catch(e){problem=e?.name==='QuotaExceededError'?'Storage is full. Not in the album yet.':'Could not store it. Not in the album yet.'}
  if(mine!==token||!st)return;
  if(blob)urls.set(meta.id,URL.createObjectURL(blob));
  const file=await printFile(shot,meta).catch(()=>null);
  if(mine!==token||!st)return;
  const done=()=>go('print',{meta,shot,file,owner,saved:!problem,notice:problem,print:C.print(shot,meta).toDataURL()});
  if(reduced())done();else later(1500,done)
 }
 const drop=id=>host.referenced(id)?Promise.resolve():store.remove(id).catch(()=>{});
 async function printFile(shot,meta){
  await document.fonts?.load?.('16px MonogramExtended').catch(()=>{});
  const blob=await C.toBlob(C.print(shot,meta,C.EXPORT_SCALE));
  return new File([blob],'sundance-polaroid-'+String(meta.seq).padStart(3,'0')+'.png',{type:'image/png'})
 }

 /* ---------- share and download ---------- */
 function download(file){
  const a=document.createElement('a'),url=URL.createObjectURL(file);a.href=url;a.download=file.name;a.rel='noopener';a.style.display='none';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 /* Must be called straight from a tap: the share sheet needs a fresh user gesture. */
 function share(files,tapped){
  if(!files.length||st.sharing)return;
  const nav=root.navigator;
  if(nav.share&&nav.canShare?.({files})){
   st.sharing=true;const mine=token;
   const finish=note=>{if(mine!==token||!st)return;st.sharing=false;st.notice=note;bump()};
   let p;try{p=nav.share({files})}catch(e){p=Promise.reject(e)}
   p.then(()=>finish('Shared.'),e=>{
    if(e?.name==='AbortError')return finish('Still safe in your album.');
    if(e?.name==='NotAllowedError'&&!tapped)return finish('Tap the Save button on screen.');
    downloadAll(files);finish(files.length===1?'Downloaded a PNG instead.':'Downloaded '+files.length+' PNGs instead.')
   });
   return
  }
  downloadAll(files);st.notice=files.length===1?'Downloaded a PNG.':'Downloaded '+files.length+' PNGs.';bump()
 }
 const downloadAll=files=>files.forEach((f,i)=>i?setTimeout(()=>download(f),i*350):download(f));

 /* ---------- album ---------- */
 const PAGE=6;
 function open(){begin('album',{ready:false});loadAlbum()}
 async function loadAlbum(){
  const mine=token;
  for(const r of rows())if(!urls.has(r.id)){const b=await store.get(r.id).catch(()=>null);if(b)urls.set(r.id,URL.createObjectURL(b))}
  if(mine!==token||!st)return;st.ready=true;bump()
 }
 const albumRows=()=>[...rows().map(r=>({id:r.id,label:r.place})),{id:'all',label:'Save All'},{id:'export',label:'Export album'},{id:'import',label:'Import album'}];
 async function shotFor(id){
  const url=urls.get(id);if(!url)return null;const im=await C.image(url);return im
 }
 async function view(id){
  const meta=rows().find(r=>r.id===id);if(!meta)return go('album',{ready:true});
  go('view',{id,meta,zoom:false,file:null,print:null});const mine=token;
  const shot=await shotFor(id);if(mine!==token||st?.stage!=='view'||st.id!==id)return;
  if(!shot){st.notice='Image not on this device. Import your album file.';return bump()}
  await document.fonts?.load?.('16px MonogramExtended').catch(()=>{});
  const file=await printFile(shot,meta).catch(()=>null);
  if(mine!==token||st?.stage!=='view'||st.id!==id)return;
  st.file=file;st.shot=shot;st.print=C.print(shot,meta).toDataURL();bump()
 }
 const VIEW=[['share','Save Photo'],['caption','Caption'],['zoom','Zoom'],['delete','Delete']];
 /* Phones reject very large shares, so photos are prepared and shared a few at a time. */
 const BATCH=5;
 async function saveAll(from=0){
  const mine=token,all=rows();go('saveall',{from,total:all.length,files:null,notice:'Preparing photos…'});
  const files=[];let missing=0;
  for(const r of all.slice(from,from+BATCH)){const shot=await shotFor(r.id),file=shot&&await printFile(shot,r).catch(()=>null);if(file)files.push(file);else missing++}
  if(mine!==token||st?.stage!=='saveall'||st.from!==from)return;
  st.files=files;st.notice=missing?missing+' not on this device.':'';st.cursor=0;bump()
 }
 async function exportAll(){
  const mine=token;st.notice='Preparing album…';bump();
  try{const out=await Album.exportAlbum(rows(),store);if(mine!==token||!st)return;
   if(!out.count){st.notice='No photos to export.';return bump()}
   go('export',{file:new File([out.text],'sundance-photo-album.json',{type:'application/json'}),notice:out.count+' photos ready'+(out.missing?' · '+out.missing+' missing':'')})
  }catch{if(st){st.notice='Could not build the album file.';bump()}}
 }
 function importAll(){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{const f=input.files?.[0];if(!f||!st)return;const mine=token,owner=host.token();
   try{const out=await Album.importAlbum(await f.text(),rows(),store);if(mine!==token||!st)return;
    if(host.token()!==owner)throw Error('The save changed. Nothing was imported.');
    if(!host.commit(out.rows))throw Error('This device could not store the album.');
    urls.clear();go('album',{ready:false,notice:'Added '+out.added+(out.restored?', restored '+out.restored:'')+(out.full?', '+out.full+' did not fit':'')+(out.bad?', '+out.bad+' unreadable':'')+'.'});loadAlbum()
   }catch(e){if(mine===token&&st){st.notice=e.message||'Could not import.';bump()}}};
  input.click()
 }
 async function remove(){
  const id=st.id,next=rows().filter(r=>r.id!==id);
  if(!host.commit(next)){go('album',{ready:true,notice:'Could not save. Nothing was deleted.'});return}
  if(!host.referenced(id)){await store.remove(id).catch(()=>{});const u=urls.get(id);if(u)URL.revokeObjectURL(u);urls.delete(id)}
  go('album',{ready:true,notice:'Photo deleted.'})
 }
 function setCaption(value){
  const next=rows().map(r=>r.id===st.id?{...r,caption:String(value).trim().slice(0,28)}:r);
  if(!host.commit(next)){st.notice='Could not save the caption.';return bump()}
  view(st.id)
 }

 /* ---------- finale slideshow ---------- */
 const SLIDE_MS=4500;
 async function slideshow(done,before,subset=null){
  begin('showload',{done,before,showFamily:subset!==null});const mine=token,slides=[];
  await document.fonts?.load?.('16px MonogramExtended').catch(()=>{});
  for(const r of (subset===null?rows():rows().filter(r=>subset.some(p=>p.id===r.id)))){if(mine!==token||!st)return;try{const b=await store.get(r.id);if(mine!==token||!st)return;if(!b)continue;if(!urls.has(r.id))urls.set(r.id,URL.createObjectURL(b));
   const im=await shotFor(r.id);if(mine!==token||!st)return;if(im)slides.push({...r,print:C.print(im,r).toDataURL()})}catch{/* An unreadable optional photo must not strand the ending. */}}
  if(mine!==token||!st)return;
  if(!slides.length)return finishShow();
  go('show',{slides,i:0});autoplay()
 }
 const autoplay=()=>{if(!st?.showFamily)later(SLIDE_MS,()=>step(1))};
 function familyPhotoReaction(r,i){const both=r.who?.includes('ollie')&&r.who?.includes('rj');const child=r.who?.includes('ollie')?'Ollie':'RJ';return both?['Aubin: Aww, look at them!','Aubin: They’re doing so good!','Aubin: That’s awesome!'][i%3]:["Aubin: Look at "+child+"!",'Aubin: That’s awesome!','Aubin: Aww, I love this one!'][i%3]}
 function step(d){
  if(st.stage!=='show')return;
  const i=st.i+d;if(i>=st.slides.length)return go('showend');
  st.i=Math.max(0,i);bump();autoplay()
 }
 // B walks back through the photos, then returns to the page the slideshow came from.
 function showBack(){
  if(st.stage==='showend'){go('show',{i:st.slides.length-1});return autoplay()}
  if(st.stage==='show'&&st.i>0)return step(-1);
  const before=st.before;if(!before)return finishShow();end();before();
 }
 function finishShow(){const done=st?.done,count=st?.slides?.length||0;end();done?.(count)}

 /* ---------- input ---------- */
 function options(){
  switch(st?.stage){
   case 'modes':return [...MODES.map(([id,label])=>({id,label})),{id:'album',label:'Photo Album'}];
   case 'pick':return pickRows();
   case 'pose':return [{id:'classic',label:'Classic'},...(C.hasSilly(st.who,st.mode)?[{id:'silly',label:'Silly'}]:[]),...(C.hasWave(st.who)?[{id:'wave',label:'Wave'}]:[]),...(C.hasHug(st.who,st.here.outfit)?[{id:'hug',label:'Arm around'}]:[])];
   case 'discard':return [{id:'leave',label:'Leave without it'}];
   case 'print':return [{id:'share',label:'Save Photo'},...(st.saved?[{id:'album',label:'Album'}]:[]),...(st.saved?[]:[{id:'retry',label:'Try storing again'}])];
   case 'album':return albumRows();
   case 'view':return st.zoom?[]:VIEW.map(([id,label])=>({id,label}));
   case 'delete':return [{id:'no',label:'Keep it'},{id:'yes',label:'Delete forever'}];
   case 'saveall':{
    if(!st.files)return [];
    const end_=Math.min(st.from+BATCH,st.total);
    return [...(st.files.length?[{id:'shareall',label:'Save '+(st.from+1)+'–'+end_+' of '+st.total}]:[]),...(end_<st.total?[{id:'next',label:'Next batch'}]:[])]
   }
   case 'export':return [{id:'sharefile',label:'Save album file'}];
   case 'showend':return [{id:'replay',label:'Replay'},{id:'finish',label:'Keep riding'}];
   default:return []
  }
 }
 function choose(id,tapped=false){
  if(!st)return;
  if(st.stage==='modes'){if(id==='back')return end();if(id==='album'){go('album',{ready:false});return loadAlbum()}return chooseMode(id)}
  if(st.stage==='pick')return choosePerson(id);
  if(st.stage==='pose')return frame(st.mode,st.who,id);
  if(st.stage==='discard')return id==='leave'?end():go('print',st.held);
  if(st.stage==='print'){
   if(id==='share')return share(st.file?[st.file]:[],tapped);
   if(id==='album'&&st.saved){go('album',{ready:false});return loadAlbum()}
   if(id==='retry'){go('develop');return save()}
   return leave()
  }
  if(st.stage==='album'){
   if(id==='back')return end();if(id==='all')return saveAll(0);if(id==='export')return exportAll();if(id==='import')return importAll();return view(id)
  }
  if(st.stage==='view'){
   if(id==='share')return share(st.file?[st.file]:[],tapped);
   if(id==='caption')return go('caption',{id:st.id,meta:st.meta});
   if(id==='zoom'){if(st.print){st.zoom=true;bump()}return}
   if(id==='delete')return go('delete',{id:st.id,meta:st.meta});
   return back()
  }
  if(st.stage==='delete')return id==='yes'?remove():view(st.id);
  if(st.stage==='saveall'){if(id==='shareall')return share(st.files,tapped);if(id==='next')return saveAll(st.from+BATCH);return back()}
  if(st.stage==='export'){if(id==='sharefile')return share([st.file],tapped);return back()}
  if(st.stage==='showend'){if(id==='replay'){go('show',{i:0});return autoplay()}return finishShow()}
 }
 /* Leaving a photo that is not in the album takes a second, explicit choice. */
 function leave(){if(st.saved)return end();go('discard',{held:{...st,stage:'print'}})}
 function back(){
  if(!st)return;
  switch(st.stage){
   case 'modes':case 'album':return end();
   case 'pick':return st.subset?go('pick',{subset:false,picked:[]}):go('modes');
   case 'aim':return go('modes');
   case 'loading':token++;return go('modes');
   case 'print':return leave();
   case 'discard':return go('print',st.held);
   case 'pose':return go('modes');
   case 'view':if(st.zoom){st.zoom=false;return bump()}go('album',{ready:false});return loadAlbum();
   case 'delete':case 'caption':return view(st.id);
   case 'saveall':case 'export':go('album',{ready:false});return loadAlbum();
   case 'show':case 'showend':case 'showload':return showBack();
   /* raise, flash and develop: the shutter has fired, so there is nothing to cancel */
  }
 }
 function input(k){
  if(!st)return;
  if(k==='b')return back();
  if(k==='m'){if(st.done)return finishShow();return back()}
  if(st.stage==='aim')return k==='a'?shutter():undefined;
  if(st.stage==='show')return k==='a'||k==='r'?step(1):k==='l'?step(-1):undefined;
  if(st.stage==='view'&&st.zoom)return k==='a'?back():undefined;
  const list=options();if(!list.length)return;
  if(k==='a')return choose(list[st.cursor].id);
  const grid=st.stage==='album',n=list.length,count=grid?rows().length:0;
  let step_=k==='l'||k==='u'?-1:1;
  if(grid&&st.cursor<count&&(k==='u'||k==='d'))step_=k==='u'?-3:3;
  let next=st.cursor+step_;
  if(grid&&k==='d'&&st.cursor<count&&next>=count)next=count;
  st.cursor=(next+n)%n;bump()
 }

 /* ---------- drawing ---------- */
 const button=(o,i,extra='')=>'<button type="button" data-photo="'+esc(o.id)+'" class="photo-btn'+(st.cursor===i?' selected':'')+extra+'">'+esc(o.label)+'</button>';
 const list=()=>'<div class="photo-list">'+options().map((o,i)=>button(o,i)).join('')+'</div>';
 const panel=(title,body)=>'<div class="panel full photo-panel"><h2>'+esc(title)+'</h2>'+body+(st.notice?'<p class="photo-note" role="status">'+esc(st.notice)+'</p>':'')+'</div>';
 function html(){
  if(!st)return '';
  switch(st.stage){
   case 'modes':return panel('POLAROID',list());
   case 'pick':return panel(st.mode==='object'?'WHAT TO PHOTOGRAPH?':st.mode==='group'?'WHO’S IN IT?':'WITH WHOM?',list());
   case 'pose':return panel('POSE',list());
   case 'discard':return panel('NOT IN ALBUM','<p>This photo will be lost unless you save it first.</p>'+list());
   case 'loading':case 'showload':return panel('POLAROID','<p>Focusing…</p>');
   case 'aim':return '<div class="photo-stage"><img class="photo-shot" src="'+st.preview+'" alt="Viewfinder: '+esc(st.scene.name)+'"><div class="photo-frame"></div><div class="photo-place">'+esc(st.scene.name)+'</div><div class="photo-aimbar"><button type="button" data-photo-key="a" class="photo-btn selected">A · Shutter</button></div></div>';
   case 'raise':return '<div class="photo-stage"><img class="photo-shot" src="'+st.preview+'" alt=""><img class="photo-camera" src="'+(st.raising||'assets/photo/poses/pose-2.png')+'" alt="Raising the camera"></div>';
   case 'flash':return '<div class="photo-stage photo-flash"></div>';
   case 'develop':return '<div class="photo-stage photo-table"><div class="photo-emerge"><img class="photo-developing" src="'+st.preview+'" alt="Photo developing"></div></div>';
   case 'print':return '<div class="photo-stage photo-table"><img class="photo-print" src="'+st.print+'" alt="'+esc(st.meta.place+': '+C.subjectLine(st.meta))+'">'+(st.notice?'<p class="photo-note" role="status">'+esc(st.notice)+'</p>':'')+'<div class="photo-row">'+options().map((o,i)=>button(o,i)).join('')+'</div></div>';
   case 'album':{
    const all=rows(),n=all.length,at=Math.min(st.cursor,Math.max(0,n-1)),from=Math.floor(at/PAGE)*PAGE,opts=options();
    const grid=n?all.slice(from,from+PAGE).map((r,j)=>{const i=from+j,u=urls.get(r.id);return '<button type="button" data-photo="'+esc(r.id)+'" class="photo-thumb'+(st.cursor===i?' selected':'')+'" aria-label="Photo '+(i+1)+': '+esc(r.place)+'">'+(u?'<img src="'+u+'" alt="">':'<span>'+(st.ready?'?':'…')+'</span>')+'</button>'}).join(''):'<p>No photos yet.</p>';
    return panel('PHOTO ALBUM'+(n?' · '+n:''),'<div class="photo-grid">'+grid+'</div><div class="photo-row photo-tools">'+opts.slice(n).map((o,j)=>button(o,n+j)).join('')+'</div>')
   }
   case 'view':return '<div class="photo-stage photo-table">'+(st.print?'<img class="'+(st.zoom?'photo-zoom':'photo-print')+'" '+(st.zoom?'data-photo-key="b" ':'data-photo="zoom" ')+'src="'+(st.zoom?urls.get(st.id):st.print)+'" alt="'+esc(st.meta.place+': '+C.subjectLine(st.meta))+'">':'<p>'+(st.notice?'':'Loading…')+'</p>')+(st.notice?'<p class="photo-note" role="status">'+esc(st.notice)+'</p>':'')+(st.zoom?'':'<div class="photo-row">'+options().map((o,i)=>button(o,i)).join('')+'</div>')+'</div>';
   case 'caption':return panel('CAPTION','<form class="photo-caption"><input type="text" maxlength="28" aria-label="Caption" value="'+esc(st.meta.caption)+'" placeholder="'+esc(st.meta.place)+'"><button type="submit" class="photo-btn selected">Save caption</button></form>');
   case 'delete':return panel('DELETE PHOTO?','<p>'+esc(st.meta.place)+' · '+esc(C.subjectLine(st.meta))+'</p><p>It can’t be undone.</p>'+list());
   case 'saveall':return panel('SAVE ALL',list());
   case 'export':return panel('EXPORT ALBUM',list());
   case 'show':{const r=st.slides[st.i];return '<div class="photo-stage photo-show" data-photo-key="a"><div class="photo-slide'+(st.i%2?' tilt':'')+'" data-slide="'+st.i+'"><img class="photo-crisp" src="'+r.print+'" alt="'+esc(r.place+': '+C.subjectLine(r))+'"></div><div class="photo-showbar">'+(st.showFamily?'<div class="photo-family-reaction">'+esc(familyPhotoReaction(r,st.i))+'</div>':'')+(st.i+1)+' / '+st.slides.length+' · A Next · B Back</div></div>'}
   case 'showend':return '<div class="photo-stage photo-show"><div class="photo-slide"><b>'+(st.showFamily?'OUR KIDS':'ONE MORE RUN')+'</b><small>'+st.slides.length+' of your own photos</small></div><div class="photo-row">'+options().map((o,i)=>button(o,i)).join('')+'</div></div>';
  }
  return ''
 }
 /* Prints are shown at a whole number of screen pixels per art pixel, so captions stay sharp. */
 function crisp(overlay){
  const img=overlay.querySelector('img.photo-print, img.photo-crisp');if(!img)return;
  const stage=img.closest('.photo-stage'),dpr=root.devicePixelRatio||1;
  const taken=[...stage.querySelectorAll('.photo-row,.photo-note,.photo-showbar')].reduce((n,e)=>n+e.offsetHeight+3,0);
  const k=Math.max(1,Math.floor(Math.min((stage.clientWidth-8)*dpr/172,(stage.clientHeight-taken-8)*dpr/156)));
  img.style.width=172*k/dpr+'px';img.style.height=156*k/dpr+'px';img.style.flex='none';img.style.maxWidth='none'
 }
 return {
  take,open,slideshow,input,back,html,
  get active(){return !!st},get stage(){return st?.stage||''},
  signature:()=>st?version:0,
  count:()=>options().length,
  hint:()=>!st?'':st.stage==='aim'?'A Shutter · B Cancel':st.stage==='show'?'A Next · B Back · MENU Skip':st.stage==='print'?'← → Choose · A OK · B Back to play':'D-pad Choose · A OK · B Back',
  mounted(overlay){
   crisp(overlay);
   const form=overlay.querySelector('.photo-caption');
   if(form)form.onsubmit=e=>{e.preventDefault();setCaption(form.querySelector('input').value)};
   overlay.querySelector('.photo-btn.selected,.photo-thumb.selected')?.scrollIntoView?.({block:'nearest'})
  },
  click(target){
   if(!st)return false;
   const hit=target.closest?.('[data-photo]');
   if(hit){const list_=options(),i=list_.findIndex(o=>o.id===hit.dataset.photo);if(i<0)return false;st.cursor=i;choose(hit.dataset.photo,true);return true}
   const key=target.closest?.('[data-photo-key]');if(key){input(key.dataset.photoKey);return true}
   return false
  },
  stop:()=>{if(st)end()}
 }
}
root.SundancePhoto={create};
if(typeof module==='object'&&module.exports)module.exports=root.SundancePhoto;
})(typeof globalThis==='object'?globalThis:this);
