'use strict';
(function(root){
const profiles={jamies:{label:'Jamie’s',desc:'Tighter small bumps and snaking troughs. Up brakes; steer between bumps. Slow contact absorbs the bump. Charging straight into bumps can wipe you out.',span:21,r0:6,r1:8,seed:29},juniors:{label:'Junior’s',desc:'Larger, more irregular moguls, with evergreen edges. Use Up and steer; catching a bump too fast costs a heart.',span:22,r0:8,r1:10,seed:43}};
const centerAt=(points,y)=>{if(y<=points[0].y)return points[0].x;for(let i=1;i<points.length;i++)if(y<=points[i].y){const a=points[i-1],b=points[i];return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return points.at(-1).x};
function make(all,id){const cfg=profiles[id];if(!cfg)throw Error('Unknown mogul route');const base=Object.values(all).flatMap(r=>r.segments).find(s=>s.id===id);if(!base)throw Error('Missing trail');let seed=cfg.seed;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const length=base.length,points=base.centerline,width=base.trailHalfWidth;
 // Safe trough curves gradually and stays within existing trail width.
 const safe=y=>centerAt(points,y)+Math.sin(y/31)*15;
 const hazards=[];
 for(let y=31,row=0;y<length-21;y+=cfg.span,row++){
  for(let off=-width+8;off<=width-7;off+=18){
   const yy=Math.round(y+(rnd()-.5)*9),x=Math.round(centerAt(points,yy)+off+(row%2?7:0)+(rnd()-.5)*5),r=Math.round(cfg.r0+rnd()*(cfg.r1-cfg.r0)),pad=r+3;
   if(x<20||x>140||Math.abs(x-centerAt(points,yy))>width-r-2)continue;
   let clear=true;for(let dy=-pad;dy<=pad;dy++)if(Math.hypot(x-safe(yy+dy),dy)<pad+2){clear=false;break}
   if(!clear||hazards.some(b=>Math.hypot(b.x-x,b.y-yy)<b.r+r+3))continue;
   hazards.push({id:id+'-mogul-'+hazards.length,y:yy,x,kind:'mogul',r});
  }
 }
 const seg={...base,id,name:cfg.label,length,wooded:id==='juniors',trailHalfWidth:width,features:[],hazards,coins:[],gates:[],scenery:[],next:null,fork:null,physicalFork:null,parkEntry:null,halfpipe:false,destination:null,mark:null,arrivalOnly:false};
 return {id:'mogul-review-'+id,name:cfg.label,difficulty:'black',preview:true,segments:[seg],startSegment:id,coinCap:0,goal:500,speedScale:1};
}
function integrate(route){if(!route?.segments?.some(s=>profiles[s.id]))return route;return {...route,segments:route.segments.map(s=>{if(!profiles[s.id])return s;const m=make({route},s.id).segments[0];return {...s,hazards:m.hazards,features:[],wooded:m.wooded,coins:(s.coins||[]).map(c=>({...c,x:Math.round(centerAt(s.centerline,c.y)+Math.sin(c.y/31)*15)}))}})};}
const api={profiles,make,centerAt,integrate};if(typeof module!=='undefined')module.exports=api;else root.MogulReview=api;
})(this);
