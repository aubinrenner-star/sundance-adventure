/* Bearclaw Cabin / left deck. Fixed room exits intentionally leave villageReturn
   intact: this independent mountain building must never replace a run's base return. */
const BEARCLAW = Object.freeze({
 exterior:{cabin:{x:93,y:88,returnX:93,returnY:102},deck:{x:49,y:87,returnX:49,returnY:99}},
 interior:{w:240,h:176,spawn:{x:90,y:151},rearSpawn:{x:30,y:39}},
 deck:{w:240,h:176,spawn:{x:120,y:150},rearSpawn:{x:216,y:118}}
});
const bearclawImages = new Map();
function bearclawRoom(id=area){return id==='bearclawInterior'||id==='bearclawDeck'}
function bearclawImage(file){
 if(typeof Image==='undefined')return null;
 if(!bearclawImages.has(file)){
  const im=new Image();im.src=file==='brett-standing.png'?'assets/characters/standing/brett.png':'assets/world/bearclaw-v85/'+file;bearclawImages.set(file,im);
 }
 return bearclawImages.get(file);
}
// Called before installMountainHubs so actual approved exterior art and
// revised collision/approaches are present in scene geometry from first load.
function configureBearclawExterior(){
 if(typeof SUNDANCE_HUBS==='undefined')return;
 const hub=SUNDANCE_HUBS.redsSummit;if(!hub||hub.art.some(a=>a.file.endsWith('/bearclaw-cabin-deck.png')))return;
 const deleted=/(?:Draft-Bearclaw-(?:Cabin-76x60|Leaning-Skis-12x26|Picnic-Table-28x18)|open_return|reds-summit-station)\.png$/;
 hub.art=hub.art.filter(a=>!deleted.test(a.file));
 // Full asset is 130x89. Door in façade is centered x65 within asset; the
 // deck's front walkway is on left. One collision for body, one for deck,
 // with triggers on their southern edge and a clear snowy approach.
 hub.art.splice(1,0,
  {file:'bearclaw-v85/bearclaw-cabin-deck.png',x:28,y:0,w:130,h:89,block:[67,15,91,69]},
  {file:'bearclaw-v85/bearclaw-transparent.png',x:28,y:44,w:39,h:41,block:[28,44,39,41]},
  {file:'ski-rack.png',x:105,y:68,w:34,h:22,block:[108,80,28,10]});
 // Move overlapping old signs just below the taller new cabin, without
 // modifying named trail edges or the lift approach.
 const cs=hub.art.find(a=>/Draft-Bearclaw-Post-Sign/.test(a.file));
 if(cs){cs.file='bearclaw-v85/bearclaw-cabin-post-blank.png';cs.x=140;cs.y=89;cs.w=58;cs.h=28;cs.block=[166,109,6,8]}
 // Put the map board and rest bench where Red's former visible top lift
 // square was. Remove the old high walkable rectangle; all actual trail
 // approaches and the lift unload coordinate remain exactly as before.
 hub.paths=hub.paths.filter(p=>p.join(',')!=='11,1,15,5');
 const map=hub.art.find(a=>a.file.endsWith('/map-board.png'));
 if(map){map.x=176;map.y=23;map.block=[178,33,50,29]}
 const mapEntity=hub.landmarks.find(e=>e.type==='board');
 if(mapEntity){mapEntity.x=203;mapEntity.y=67}

 const bs=hub.art.find(a=>/reds-summit-bishops-bowl/.test(a.file));
 if(bs){bs.y=103;bs.block=[47,126,6,8]}
 const bench=hub.art.find(a=>a.file.endsWith('/bench.png'));if(bench){bench.x=236;bench.y=53;bench.block=[237,60,28,7]}
 hub.landmarks=hub.landmarks.filter(e=>!(e.type==='mountainInfo'&&e.name==='Red’s Summit'));
 const seat=hub.landmarks.find(e=>e.type==='summitBench');if(seat){seat.x=251;seat.y=69}
 const me=hub.landmarks.find(e=>e.type==='mountainCabin');
 if(me){me.x=BEARCLAW.exterior.cabin.x;me.y=90}
 hub.landmarks.push({type:'bearclawDeck',name:'Bearclaw deck',x:BEARCLAW.exterior.deck.x,y:89});
 const bishopSign=hub.landmarks.find(e=>e.route==='bishops-bowl'&&e.routeSign);
 if(bishopSign)bishopSign.y=137;
}
function installBearclawRooms(){
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 scene('bearclawInterior',BEARCLAW.interior.w,BEARCLAW.interior.h,s=>{
   // Asset is full native logical room art; geometry remains separate.
   fill(0,0,s.w,s.h,'#57535a');
   block(s,0,0,14,176);block(s,226,0,14,176);
   block(s,0,0,240,18);block(s,14,18,31,9); // rear exit front, check trigger before solid
   block(s,0,165,77,11);block(s,103,165,137,11);
   block(s,65,18,148,42); // counter front shifted 6px to fit the actual waist-up sprite
   // Cluster furniture: same round-table/chair rectangles as approved plan.
   // Narrower than visual overhang; still keep seats and table solid.
   for(const [cx,cy] of [[48,83],[48,133],[186,83],[186,133]]){
    block(s,cx-23,cy-12,46,24);
    block(s,cx-6,cy-21,12,42);
   }
   // Center timber post removed on request; aisle fully clear.
   add(s,145,64,'bearclawCounter','Bearclaw counter');
   add(s,30,29,'bearclawInteriorRear','Deck exit');
   add(s,90,162,'bearclawInteriorExit','Return to summit');
 });
 scene('bearclawDeck',BEARCLAW.deck.w,BEARCLAW.deck.h,s=>{
   // Deterministic backing so it never becomes an empty / inaccessible scene
   // even while the approved PNG panorama is loading.
   fill(0,0,s.w,80,'#bcd9eb');
   for(let i=0;i<14;i++){let x=i*22,y=41+(i*13)%18;fill(x,y,30,80-y,'#8ea7b6')}
   fill(0,80,s.w,96,'#a37a55');
   for(let y=80;y<176;y+=6){
    fill(0,y,s.w,1,'#74553c');
    for(let x=(y/6%2)*28;x<s.w;x+=56)fill(x,y+1,1,5,'#967052');
   }
   // Panorama, cabin wall, and deck edge are all solid (snowview scenery
   // never functions as an escape from the station). Center aisle is open.
   block(s,0,0,240,80);block(s,0,80,10,96);block(s,230,80,10,96);
   block(s,0,166,105,10);block(s,135,166,105,10);
   fill(0,165,105,11,'#674b35');fill(135,165,105,11,'#674b35');fill(105,168,30,8,'#b1c7d1');
   // Deck rail on distant edge, walkable floor begins just below it.
   fill(0,78,240,4,'#66503e');fill(0,78,240,1,'#d7e4e8');
   for(let x=7;x<240;x+=29)fill(x,78,2,11,'#5f4c3e');
   // Customer-side doorway at right, an optional connection to rear EXIT.
   fill(222,84,18,82,'#634631');
   for(let y=85;y<165;y+=5)fill(222,y,18,1,'#a07b55');
   fill(222,102,18,32,'#362d2b');fill(225,104,13,28,'#a48059');
   fill(228,108,8,9,'#b7cbd5');fill(233,120,2,2,'#48342d');
   block(s,222,80,18,22);block(s,222,134,18,32);
   // Two approved picnic tables, each with benches; center aisle remains >54px.
   for(const [x,y] of [[24,96],[154,96]]){
    block(s,x+2,y+8,52,22);
   }
   add(s,49,132,'bearclawSeat','Picnic table');
   add(s,179,132,'bearclawSeat','Picnic table');
   add(s,120,88,'bearclawView','Mountain view');
   block(s,99,111,8,8);add(s,103,117,'brett','Brett');
   add(s,216,118,'bearclawDeckCabin','Cabin door');
   add(s,120,161,'bearclawDeckExit','Return to summit');
 });
 for(const f of ['bearclaw-interior.png','bearclaw-deck-view.png','deck-picnic-table.png','brett-standing.png','bearclaw-window-sky.png'])bearclawImage(f);
}
function drawBearclawRoom(id){
 // Sign face is blank art. Label is live Monogram, aligned to the real
 // new post right of the ski rack, not baked fallback letterforms.
 if(id==='redsSummit'){
  if(typeof gameFontsReady!=='undefined'&&gameFontsReady){
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='14px MonogramExtended';ctx.fillStyle='#332728';
   ctx.fillText('BEARCLAW',169,95);ctx.fillText('CABIN',169,102);
   ctx.restore();
  }
  return;
 }
 if(!bearclawRoom(id))return;
 ctx.imageSmoothingEnabled=false;
 const draw=(file,x,y,w,h)=>{const im=bearclawImage(file);if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h)};
 if(id==='bearclawInterior'){
  draw('bearclaw-interior.png',0,0,240,176);
  // Same approved NPC art and waist-up crop as Creekside Café. Its actual
  // sprite bounds are handled by the existing shared renderer, not baked.
  if(typeof drawLessonArt==='function')drawLessonArt('cafeStaff',134,24,22,24);
  // All the lettering is rendered from the game's bundled Monogram Extended
  // font. No raster letters and no fallback flash before the font gate.
  if(typeof gameFontsReady!=='undefined'&&gameFontsReady){
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='12px MonogramExtended';ctx.fillStyle='#a93838';ctx.fillText('EXIT',29,3);
   ctx.textAlign='left';ctx.font='16px MonogramExtended';ctx.fillStyle='#f3e9d5';
   ctx.fillText('ENTREES',71,6);ctx.fillText('DRINKS',144,6);
   ctx.font='14px MonogramExtended';ctx.fillStyle='#dce1bd';
   ctx.fillText('NACHOS  CHILI',71,13);ctx.fillText('BURRITO',71,20);
   ctx.fillText('BEER',144,13);ctx.fillText('HOT COCOA',144,20);
   ctx.restore();
  }
  return;
 }
 // Native wide panorama only: floor/furniture are separate traversable art.
 draw('bearclaw-deck-view.png',0,0,240,80);
 // The 80px vista spans the top of the room. Draw the existing two-pixel
 // rail cap in front of the vista; floor, door and furniture stay unchanged.
 ctx.fillStyle='#66503e';ctx.fillRect(0,78,240,2);
 ctx.fillStyle='#d7e4e8';ctx.fillRect(0,78,240,1);
 draw('bearclaw-window-sky.png',228,108,8,9);
 draw('deck-picnic-table.png',24,96,56,36);
 draw('deck-picnic-table.png',154,96,56,36);
}
// Approved Brett PNG; preserve source identity, beanie/goggles/red bib and board.
// Bottom-centre in the existing depth-sorted NPC loop, not baked into deck.
function drawBearclawBrett(x,y){
 const im=bearclawImage('brett-standing.png');
 if(!im||!im.complete||!im.naturalWidth)return false;
 ctx.imageSmoothingEnabled=false;
 // Boardless standing pose, separate from the original riding PNG.
 const h=27,w=Math.round(h*im.naturalWidth/im.naturalHeight);
 ctx.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h);
 return true;
}
function bearclawTravel(to,point,facing){
 if(pendingTravel||!scenes[to])return false;
 clear();close();beginTravel({to,x:point.x,y:point.y,after:()=>{player.facing=facing;player.walk=0;saveLocation()}});
 return true;
}
function enterBearclawInterior(fromDeck=false){return bearclawTravel('bearclawInterior',fromDeck?BEARCLAW.interior.rearSpawn:BEARCLAW.interior.spawn,fromDeck?'d':'u')}
function enterBearclawDeck(fromCabin=false){return bearclawTravel('bearclawDeck',fromCabin?BEARCLAW.deck.rearSpawn:BEARCLAW.deck.spawn,fromCabin?'l':'u')}
function leaveBearclaw(deck=false){const gate=deck?BEARCLAW.exterior.deck:BEARCLAW.exterior.cabin;return bearclawTravel('redsSummit',{x:gate.returnX,y:gate.returnY},'d')}
function checkBearclawDoors(dx,dy){
 if(screen!=='world'||pendingTravel)return false;
 const x=player.x,y=player.y;
 if(area==='redsSummit'&&dy<0){
  if(x>=83&&x<=104&&y>=83&&y<=92)return enterBearclawInterior();
  if(x>=34&&x<=60&&y>=84&&y<=93)return enterBearclawDeck();
 }
 if(area==='bearclawInterior'){
  if(dy>0&&x>=78&&x<=103&&y>=162)return leaveBearclaw(false);
  if(dy<0&&x>=17&&x<=40&&y<=34&&y>=27)return enterBearclawDeck(true);
 }
 if(area==='bearclawDeck'){
  if(dy>0&&x>=105&&x<=135&&y>=163)return leaveBearclaw(true);
  if(dx>0&&x>=216&&y>=105&&y<=130)return enterBearclawInterior(true);
 }
 return false;
}
function recoverBearclawLocation(){
 if(!bearclawRoom()||valid(player.x,player.y))return false;
 const p=area==='bearclawInterior'?BEARCLAW.interior.spawn:BEARCLAW.deck.spawn;
 player.x=p.x;player.y=p.y;saveLocation();return true;
}
