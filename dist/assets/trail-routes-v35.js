/* Sundance's printed 2017–18 map: photo game_sprites/trail_map_board/sundance-winter-trail-map-2017-18.jpg.
   Traced named paths from Midway to Lower Village. Bends approximate the map's artwork; feature positions are gameplay design, not literal terrain survey. */
const SUNDANCE_TRAIL_ROUTES_V35=(()=>{
 const upper=[[722,343],[784,339],[811,367],[793,406],[748,475],[707,548],[670,597]];
 const stampede=[[670,597],[590,629],[525,658],[490,683],[465,720],[445,752],[446,780],[443,813]];
 const aisle=[[670,597],[631,673],[595,720],[548,768],[497,787],[465,802],[443,813]];
 const lower=[[443,813],[431,845],[409,891],[382,934],[340,979],[286,1016]];
 const rays=[[286,1016],[241,1051],[186,1093],[124,1134],[72,1179],[63,1198]];
 function trace(points,length){
  const ds=[0];for(let i=1;i<points.length;i++)ds.push(ds.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  // preserve direction changes in a camera-following coordinate space; keep entry/exit aligned.
  let center=points.map(([x],i)=>{let f=ds[i]/ds.at(-1),baseline=points[0][0]+f*(points.at(-1)[0]-points[0][0]);return {y:Math.round(f*length),x:Math.round(80+Math.max(-24,Math.min(24,(x-baseline)*.3)))}});
  return center;
 }
 function seg(id,name,length,points,features,hazards,coins,extra={}){
  return{id,name,difficulty:'green',length,centerline:trace(points,length),
   features:features.map(([y,kind,offset,width])=>({y,kind,offset,width})),
   hazards:hazards.map(([y,x,kind,r],i)=>({id:id+'-hazard-'+i,y,x,kind,r})),
   coins:coins.map(([y,x],i)=>({id:id+'-coin-'+i,y,x})),...extra};
 }
 const route={id:'stampede',name:'Stampede',difficulty:'green',startSegment:'stampede-upper',goal:300,coinCap:3,segments:[
  seg('stampede-upper','Stampede',420,upper,[[150,'jump',0,32],[340,'bump',-10,29]],[[235,66,'tree',7],[270,105,'rock',6]],[[85,87]],{fork:{at:408,options:[{label:'Stampede',difficulty:'green',direction:'left',target:'stampede-main'},{label:'Center Aisle',difficulty:'green',direction:'right',target:'center-aisle'}],defaultTarget:'stampede-main'}}),
  seg('stampede-main','Stampede',390,stampede,[[125,'jump',10,28],[300,'bump',0,34]],[[70,45,'tree',7],[218,103,'rock',6]],[[205,48]],{next:'lower-stampede'}),
  seg('center-aisle','Center Aisle',430,aisle,[[135,'jump',-9,28],[315,'bump',8,30]],[[60,45,'tree',7],[225,104,'rock',6]],[[215,52]],{next:'lower-stampede'}),
  seg('lower-stampede','Lower Stampede',270,lower,[[150,'bump',5,30]],[[72,105,'tree',7]],[[205,111]],{next:'rays-run'}),
  seg('rays-run','Ray’s Run',240,rays,[[130,'jump',-6,30]],[[65,54,'rock',6]],[])
 ]};
 // Lower connector from Midway swings west through trees and joins Stampede before Center Aisle.
 const outlaw=seg('outlaw-trail','Outlaw Trail',780,[[722,343],[672,346],[629,367],[607,408],[630,449],[685,461],[748,475]],[[220,'bump',0,26],[515,'jump',6,28]],[[35,53,'tree',7],[175,108,'tree',8],[295,68,'tree',7],[435,119,'tree',7],[565,38,'tree',7],[710,85,'tree',8]],[[285,96]],{wooded:true,
  gates:[{id:'saloon',art:'outlaw-saloon',y:110,offset:0},{id:'wheel',art:'outlaw-wheel',y:365,offset:-8},{id:'sheriff',art:'outlaw-sheriff',y:635,offset:8}],
  scenery:[{art:'outlaw-grave-tall',y:260,offset:-51},{art:'outlaw-grave-small',y:275,offset:-58},{art:'outlaw-grave-small',y:675,offset:51}],
  fork:{at:764,options:[{label:'Stampede',difficulty:'green',direction:'straight',target:'stampede-merge'}],defaultTarget:'stampede-merge',confirm:true}});
 const merge=seg('stampede-merge','Stampede',235,[[748,475],[707,548],[670,597]],[[155,'bump',-10,29]],[[80,105,'rock',6]],[],{fork:{at:223,options:[{label:'Stampede',difficulty:'green',direction:'left',target:'stampede-main'},{label:'Center Aisle',difficulty:'green',direction:'right',target:'center-aisle'}],defaultTarget:'stampede-main'}});
 const outlawRoute={id:'outlaw-trail',name:'Outlaw Trail',difficulty:'green',startSegment:'outlaw-trail',goal:325,coinCap:3,speedScale:1.26,segments:[outlaw,merge,...route.segments.slice(1)]};
 // 2017–18 printed map, central mountain crop [760,1510,1700,2120]:
 // green Navajo crosses west from Ray's Summit to Jake's upper lift;
 // upper Outlaw winds south to the lower Outlaw connector near Midway.
 // Geometry follows the printed trace; obstacle placement is game design.
 const navajo=seg('navajo-cat-track','Navajo Cat Track',350,
  [[784,232],[741,232],[679,246],[615,240],[548,240],[492,247],[447,270],[415,292]],
  [[110,'bump',5,35]],[[78,39,'tree',6],[278,112,'rock',5]],[[200,97]],
  {trailHalfWidth:56,flatPatches:[{from:180,to:236,factor:.85}],fork:{at:338,options:[{label:'Outlaw Trail',difficulty:'green',direction:'straight',target:'outlaw-upper'}],defaultTarget:'outlaw-upper',confirm:true}});
 const outlawUpper=seg('outlaw-upper','Outlaw Trail',450,
  [[415,292],[421,319],[442,343],[486,359],[554,365],[579,375],[586,388],[554,402],[480,412],[458,430],[468,449],[510,476],[542,496],[571,528]],
  [[220,'bump',0,31]],[[88,42,'tree',7],[340,118,'tree',7]],[],
  {next:'outlaw-trail'});
 const navajoRoute={id:'navajo-cat-track',name:'Navajo Cat Track',difficulty:'green',startSegment:'navajo-cat-track',goal:375,coinCap:3,speedScale:1.79,segments:[navajo,outlawUpper,...outlawRoute.segments]};
 return Object.freeze({stampede:route,outlaw:outlawRoute,navajo:navajoRoute});
})();
