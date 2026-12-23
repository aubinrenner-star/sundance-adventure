'use strict';
(function(root){
const profiles={
 jamies:{label:'Jamie’s',desc:'A long rhythm of alternating moguls. Tap A to hop forward; Up brakes. Steer between the bumps or let gentle contact redirect you.',span:24,r0:6,r1:8,seed:29,minLength:1050,amplitude:17},
 juniors:{label:'Junior’s',desc:'Longer, bigger alternating bumps with wooded edges. Tap A to hop or carve the trough; Only a direct boosted head-on hit can cost a heart.',span:25,r0:8,r1:10,seed:43,minLength:1260,amplitude:19}
};
const centerAt=(points,y)=>{if(y<=points[0].y)return points[0].x;for(let i=1;i<points.length;i++)if(y<=points[i].y){const a=points[i-1],b=points[i];return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return points.at(-1).x};
const firstRow=30;
function safeAt(seg,id,y){const c=profiles[id];const center=centerAt(seg.centerline,y),a=c.amplitude*Math.cos(Math.PI*(y-firstRow)/c.span);return Math.max(20,Math.min(140,center+a));}
function make(all,id){const cfg=profiles[id];if(!cfg)throw Error('Unknown mogul route');const base=Object.values(all).flatMap(r=>r.segments).find(s=>s.id===id);if(!base)throw Error('Missing trail');let seed=cfg.seed;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const length=Math.max(base.length,cfg.minLength),scale=length/base.length,points=base.centerline.map(p=>({...p,y:p.y*scale})),width=base.trailHalfWidth;
 const ground={centerline:points};const safe=y=>safeAt(ground,id,y),hazards=[];
 function add(y,x,r){
  if(x<20||x>140||Math.abs(x-centerAt(points,y))>width-r-2)return false;
  const pad=r+3;for(let dy=-pad-2;dy<=pad+2;dy++)if(Math.hypot(x-safe(y+dy),dy)<pad+1.3)return false;
  if(hazards.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+r+3))return false;
  hazards.push({id:id+'-mogul-'+hazards.length,y,x,kind:'mogul',r});return true;
 }
 // Main bumps alternate left/right at consistent downhill intervals. A gentle
 // deflection toward the next bump produces the desired recoverable pinball
 // rhythm; the sinusoidal trough remains open for a skilled rider.
 for(let y=firstRow,row=0;y<length-22;y+=cfg.span,row++){
   const side=row%2?-1:1,yy=Math.round(y+(rnd()-.5)*2),c=centerAt(points,yy),r=Math.round(cfg.r0+rnd()*(cfg.r1-cfg.r0));
   const offset=9+(row%3===0?1:0)+Math.round(rnd()*2);
   let placed=add(yy,Math.round(c-side*offset),r);
   if(!placed)for(let extra=1;extra<=5&&!placed;extra++)placed=add(yy,Math.round(c-side*(offset+extra)),r);
   // An irregular second mound on the same outside bank closes empty space
   // without obstructing the central alternating trough.
   if(row%3!==1){const yy2=yy+3,rr=Math.max(5,r-1),far=Math.min(width-rr-3,offset+2*r+5);add(yy2,Math.round(centerAt(points,yy2)-side*far),rr);}
 }
 const seg={...base,id,name:cfg.label,length,centerline:points,wooded:id==='juniors',trailHalfWidth:width,features:[],hazards,coins:[],gates:[],scenery:[],next:null,fork:null,physicalFork:null,parkEntry:null,halfpipe:false,destination:null,mark:null,arrivalOnly:false};
 return {id:'mogul-review-'+id,name:cfg.label,difficulty:'black',preview:true,segments:[seg],startSegment:id,coinCap:0,goal:500,speedScale:1};
}
function integrate(route){if(!route?.segments?.some(s=>profiles[s.id]))return route;return {...route,segments:route.segments.map(s=>{if(!profiles[s.id])return s;const m=make({route},s.id).segments[0],scale=m.length/s.length,scaleY=c=>({...c,y:Math.round(c.y*scale)});return {...s,length:m.length,centerline:m.centerline,hazards:m.hazards,features:[],wooded:m.wooded,coins:(s.coins||[]).map(c=>{const q=scaleY(c);return {...q,x:Math.round(safeAt(m,s.id,q.y))}}),scenery:(s.scenery||[]).map(scaleY),flatPatches:(s.flatPatches||[]).map(p=>({...p,from:Math.round(p.from*scale),to:Math.round(p.to*scale)}))}})};}
const api={profiles,make,centerAt,safeAt,integrate};if(typeof module!=='undefined')module.exports=api;else root.MogulReview=api;
})(this);
