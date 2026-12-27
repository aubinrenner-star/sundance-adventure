/* Photo backdrop registry, keyed by the game's real area IDs. Native photo size is 160x120.
   Outdoor: approved mountain panorama + snow + scenery already used by that area.
   Room: a crop of the live scene canvas for that room (the art the player is standing in).
   art rows: [file under assets/world/, x, y, whole-number scale] never smoothed.
   spots: the scenery changes with the nearest matching entity in the area. */
(function(root){'use strict';
const V='mountain-v50/', W='winter/';
const trees=[[W+'pine-tall',-8,44],[W+'pine-medium',18,58],[W+'pine-tall',136,46]];
const out=(name,sky,art,extra={})=>({kind:'outdoor',name,sky,art:[...art],...extra});
const room=(name,top=0,extra={})=>({kind:'room',name,top,...extra});
const scenes={
 ticketApproach:out('Ticket Office',20,[...trees,['booth',56,44],['tickets',106,70]],{spots:{
   car:{id:'parking',name:'Sundance Parking Lot',art:[...trees,['car1',40,66],['car2',72,66],['car3',104,66]]}}}),
 schoolApproach:out('Sundance Village',40,[...trees,['school-sign',100,62]],{spots:{
   cafe:{id:'creekside',name:'Creekside',art:[[W+'pine-tall',-12,44],[W+'pine-tall',140,42],['creekside-lodge-v125',2,8,2],['creekside-sign',94,70]]},
   yurt:{id:'ski-school',name:'Ski School Office',art:[...trees,['yurt-east-door',44,36],['school-sign',104,70]]},
   lockerYurt:{id:'locker-yurt',name:'Locker Yurt',art:[...trees,['yurt-east-door',44,36]]},
   ticket:{id:'ticket-office',name:'Ticket Office',art:[...trees,['booth',56,44],['tickets',106,70]]}}}),
 rayBase:out('Ray’s Lift Base',60,[[W+'pine-tall',-6,46],[W+'rays-lift-historical',28,-18],[W+'pine-tall',136,50]]),
 landmarks:{kind:'village',name:'East Village'},
 handleTow:out('Handle Tow',0,[...trees,[W+'handle-tow-post',44,68]]),
 bunnyLesson:out('Bunny Hill',10,[...trees,['ski-flag',52,66],['snowboard-flag',96,66]]),
 bunnyLong:out('Bunny Hill',30,[...trees,['ski-flag',52,66],['snowboard-flag',96,66]]),
 run:out('Out on the Run',70,[...trees,[W+'pine-small',48,66],[W+'pine-medium',104,60]]),
 chair:out('On the Chairlift',80,[[W+'pine-tall',8,70],[W+'pine-tall',122,74]],{cable:true}),
 midway:out('Midway',50,[...trees,['lift-v35/midway-terminal-clean',34,-24]]),
 raySummit:out('Ray’s Summit',0,[[W+'pine-tall',-4,48],['lift-v35/rays-back-terminal',54,24],[W+'pine-medium',122,56],[W+'pine-tall',138,48]]),
 redsBase:out('Red’s Lift Base',45,[[W+'pine-tall',-8,46],[V+'Reds-2017-Alpinstar-Bottom-Terminal',42,24],[V+'Reds-Lift-Monogram',112,56]],{cable:true}),
 redsSummit:out('Red’s Summit',25,[[W+'pine-tall',-8,44],['lift-v35/ski-patrol-shack',20,22],[V+'Reds-Lift-Monogram',108,62]],{spots:{
   /* The cabin is only in the picture when Blake is standing by it. */
   mountainCabin:{id:'bearclaw',name:'Bearclaw Cabin',near:80,art:[[W+'pine-tall',-8,44],['bearclaw-v85/bearclaw-cabin-deck',22,3]]},
   bearclawDeck:{id:'bearclaw',name:'Bearclaw Cabin',near:80,art:[[W+'pine-tall',-8,44],['bearclaw-v85/bearclaw-cabin-deck',22,3]]}}}),
 jakesLower:out('Jake’s Lower Station',65,[...trees,[V+'jakes-historic-base',46,30],[V+'jakes-lower-base',94,62]],{cable:true}),
 jakesUpper:out('Jake’s Upper Station',75,[...trees,[V+'jakes-historic-upper',42,30],[V+'jakes-upper-station',98,60]]),
 flatheadLower:out('Flathead Base',35,[[W+'pine-tall',-10,44],[V+'flathead-historic-hut',0,58],[V+'flathead-historic-terminal',30,10],[V+'flathead-lower-lift',92,60]],{cable:true,
  /* With people in front, the A-frame moves right and they stand left, so the lift stays visible. */
  peopleShift:-26,peopleArt:[[W+'pine-tall',-10,44],[V+'flathead-historic-terminal',70,6]]}),
 flatheadUpper:out('Flathead Summit',15,[...trees,[V+'flathead-upper-station',52,58]]),
 mandan:out('Mandan',55,[...trees,[V+'mandan-return',56,62]]),
 mandanHikeBase:out('Mandan Hike',5,[...trees,[V+'Draft-Mandan-Hike-56x28',54,62]]),
 terrainParkBase:out('Maverick Terrain Park',48,[...trees,['ski-flag',40,64],['snowboard-flag',112,64]]),
 bearclawDeck:{kind:'deck',name:'Bearclaw Deck',sky:0,art:[['bearclaw-v85/bearclaw-cabin-deck',56,2]]},
 bearclawInterior:room('Bearclaw Cabin',0,{image:'bearclaw-v85/bearclaw-interior'}),
 cafe:room('Creekside Café',10),
 giftInterior:room('General Store',0),
 owlInterior:room('Owl Bar',0),
 deliInterior:room('The Deli',0),
 rentals:room('Ski Shop',8),
 smoInterior:room('SMO 2.0',8),
 yurt:room('Ski School Office',14),
 lockerYurt:room('Locker Yurt',14)
};
const fallbackOutdoor=out('Sundance',30,trees), fallbackRoom=room('Sundance',0,{kind:'plain'});
/* Returns a resolved backdrop. here = {x,y,entities:[{type,x,y}]} of the current area. */
function resolve(area,here={},indoor=false){
 const base=Object.hasOwn(scenes,area)?scenes[area]:indoor?fallbackRoom:fallbackOutdoor;
 let out_={...base,id:area};
 if(base.spots){
  let best=null,d=110;
  for(const e of here.entities||[]){const spot=base.spots[e.type];if(!spot)continue;const n=Math.hypot(e.x-here.x,e.y-here.y);if(n<d&&n<=(spot.near||110)){d=n;best=spot}}
  if(best)out_={...out_,...best,id:area+':'+best.id};
 }
 delete out_.spots;return out_
}
root.SundancePhotoScenes={scenes,resolve};
if(typeof module==='object'&&module.exports)module.exports=root.SundancePhotoScenes;
})(typeof globalThis==='object'?globalThis:this);
