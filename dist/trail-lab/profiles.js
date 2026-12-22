'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TrailLab=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 // Approximate visual traces from the 2017–18 printed trail map, not GPS coordinates.
 // Relative lateral bends are exaggerated only enough to survive the tiny screen.
 const profiles={
 upper:{label:'Upper Outlaw',source:'outlaw-upper',segment:'outlaw-upper-jakes',desc:'Wooded S-turn, then back toward Flatnose junction.',forest:'aspen',points:[[368,260],[377,289],[414,314],[455,324],[500,324],[518,335],[516,346],[484,356],[440,359],[410,371],[406,388],[428,407],[462,426]],width:[[0,35],[.18,30],[.36,27],[.53,29],[.72,26],[.89,33],[1,38]],swing:46},
 midway:{label:'Midway Outlaw',source:'outlaw',segment:'outlaw-trail',desc:'Long left-hand sweep through trees, then opens toward Stampede.',forest:'aspen',points:[[578,438],[552,437],[526,442],[514,457],[509,476],[503,499],[506,519],[530,524],[559,529],[584,540],[594,554]],width:[[0,37],[.15,31],[.4,28],[.63,31],[.79,35],[1,45]],swing:46},
 stampede:{label:'Stampede',source:'stampede',segment:'stampede-main',desc:'Wider open groomer, long gradual bend rather than switchbacks.',forest:'open',points:[[670,597],[590,629],[525,658],[490,683],[465,720],[445,752],[446,780],[443,813]],width:[[0,51],[.25,55],[.5,58],[.77,54],[1,54]],swing:20},
 bishop:{label:'Bishop’s Bowl',source:'bishops-bowl',segment:'bishop-bowl',desc:'Open powder bowl: broad basin, curved shoulders and a narrower outlet. Stops before Pipeline.',forest:'bowl',points:[[884,94],[860,167],[815,269],[749,320],[645,395]],width:[[0,42],[.12,53],[.28,65],[.45,70],[.62,65],[.78,55],[.92,44],[1,36]],swing:18},
 diamond:{label:'DiamondBack',source:'diamondback',segment:'diamondback',desc:'Blue wooded bend, with a long return toward Red’s Base.',forest:'mixed',points:[[352,95],[307,140],[285,163],[265,209],[269,237],[302,263],[320,292],[338,333],[367,364],[420,407],[471,439],[523,430],[570,409],[585,380],[586,337]],width:[[0,43],[.13,39],[.33,34],[.57,36],[.8,39],[1,48]],swing:44}
 };
 const copy=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function interpolate(points,y){if(y<=points[0].y)return points[0].x;for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i];if(y<=b.y)return a.x+(b.x-a.x)*(y-a.y)/Math.max(1,b.y-a.y)}return points.at(-1).x}
 function trace(points,length,swing){
  const ds=[0];for(let i=1;i<points.length;i++)ds.push(ds.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  // Rotate the net direction into screen-down; lateral residual retains the actual bend signs.
  const start=points[0],end=points.at(-1),dx=end[0]-start[0],dy=end[1]-start[1],norm=Math.hypot(dx,dy)||1;
  const raw=points.map((p,i)=>({y:ds[i]/ds.at(-1)*length,x:((p[0]-start[0])*dy-(p[1]-start[1])*dx)/norm}));
  const max=Math.max(1,...raw.map(p=>Math.abs(p.x)));
  const controls=raw.map(p=>({y:p.y,x:80+p.x/max*swing}));
  // Use a smooth Hermite curve between map vertices, no extra fabricated bends.
  const line=[];for(let y=0;y<=length;y+=5){let i=1;while(i<controls.length-1&&controls[i].y<y)i++;let a=controls[i-1],b=controls[i],t=clamp((y-a.y)/Math.max(1,b.y-a.y),0,1),sm=t*t*(3-2*t);line.push({y,x:Math.round(a.x+(b.x-a.x)*sm)})}
  if(line.at(-1).y!==length)line.push({y:length,x:80});return line;
 }
 const widthAt=(p,y,len)=>interpolate(p.width.map(([f,x])=>({y:f*len,x})),y);
 function make(all,key,revision){const p=profiles[key];if(!p)throw Error('Unknown profile');const source=all[p.source],original=source.segments.find(s=>s.id===p.segment),s=copy(original);delete s.next;delete s.fork;delete s.destination;delete s.physicalFork;
   if(revision){const old=s.centerline,newLine=trace(p.points,s.length,p.swing);s.centerline=newLine;s.labForest=p.forest;s.labEdgeDrag=true;s.labWidth=p.width.map(([f,w])=>({y:Math.round(f*s.length),w}));s.trailHalfWidth=p.width[0][1];s.wooded=!['open','bowl'].includes(p.forest);
    const newX=(oldX,y)=>Math.round(clamp(interpolate(newLine,y)+oldX-interpolate(old,y),18,142));
    s.hazards=s.hazards.map(h=>{const c=interpolate(newLine,h.y),side=h.x>=interpolate(old,h.y)?1:-1;const edge=Math.max(18,widthAt(p,h.y,s.length)-6);let x=clamp(c+side*edge,18,142);if(Math.abs(x-c)<15)x=clamp(c-side*edge,18,142);return{...h,x:Math.round(x)}});
    s.coins=s.coins.map(c=>({...c,x:newX(c.x,c.y)}));
    s.features=s.features.map(f=>{const w=widthAt(p,f.y,s.length);return {...f,offset:clamp(f.offset,-Math.max(5,w-23),Math.max(5,w-23)),width:Math.max(12,Math.min(f.width,w-9))}});
    // Approved decorative Outlaw buildings/gravestones stay at the original distances, with usable openings.
    if(s.gates)s.gates=s.gates.map(g=>({...g,offset:clamp(g.offset,-12,12)}));
    if(s.scenery)s.scenery=s.scenery.map(g=>({...g,offset:Math.sign(g.offset)*(widthAt(p,g.y,s.length)+19)}));
   }
   return {id:'trail-lab-'+key+'-'+(revision?'shaped':'current'),name:s.name,difficulty:s.difficulty,startSegment:s.id,goal:source.goal,coinCap:source.coinCap,speedScale:source.speedScale,preview:true,segments:[s]};
 }
 return {profiles,make,trace,interpolate,widthAt};
});
