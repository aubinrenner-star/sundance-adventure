/* Lift downloads follow existing lift lines. No inferred walking trails. */
const SKI_TRAILS=Object.freeze(['navajo','navajo-green','navajo-blue','sunnyside','sunnyside-reds','outlaw-upper']);
const DOWN_RIDES=Object.freeze({
 raySummit:{phase:'rays-down',to:'schoolApproach',x:164,y:140,ask:'Ride Ray’s down to the base?'},
 midway:{phase:'midway-down',to:'schoolApproach',x:52,y:84,ask:'Ride Ray’s down to the base?'},
 redsSummit:{phase:'reds-down',to:'redsBase',x:228,y:116,ask:'Ride Red’s Lift down?'},
 jakesUpper:{phase:'jakes-down',to:'jakesLower',x:180,y:140,ask:'Ride Jake’s Lift down?'},
 flatheadUpper:{phase:'flathead-down',to:'flatheadLower',x:164,y:140,ask:'Ride Flathead Lift down?'},
 redsBase:{phase:'from-reds',to:'raySummit',x:180,y:192,sign:'TO RAY’S',ask:'Ride back over to Ray’s Summit?'}
});
const DOWN_PHASES=Object.freeze(Object.values(DOWN_RIDES).map(r=>r.phase).filter(p=>p.endsWith('-down')));
function installLiftDownSigns(){
 for(const [id,r] of Object.entries(DOWN_RIDES)){
  const s=scenes[id];if(!s||s.entities.some(e=>e.type==='liftDown'))continue;
  const text=r.sign||'LIFT DOWN',w=Math.ceil(text.length*5.2)+4,left=r.x-Math.floor(w/2),g=s.bg.getContext('2d');
  const fill=(x,y,wide,high,c)=>{g.fillStyle=colors[c];g.fillRect(x,y,wide,high)};
  fill(r.x-1,r.y-2,3,7,'h');fill(left-1,r.y-14,w+2,13,'k');fill(left,r.y-13,w,11,'y');
  label(s,r.x,r.y-7,text,32);add(s,r.x,r.y+4,'liftDown',text);
 }
}
function liftDownTalk(){
 const r=DOWN_RIDES[area];if(!r)return false;
 say([r.ask],[{label:r.phase==='from-reds'?'Ride back':'Ride down',action:()=>takeWayDown(area)},{label:'Later',action:close}],false,null,close);return true;
}
function takeWayDown(id){
 const r=DOWN_RIDES[id];if(!r||area!==id)return false;
 // Transport home remains available without riding gear or a current pass.
 enter('chair',80,90);chairPhase=r.phase;chairStarted=performance.now();close();saveLocation();return true;
}
function finishDownRide(){
 const id=Object.keys(DOWN_RIDES).find(k=>DOWN_RIDES[k].phase===chairPhase);if(!id||!DOWN_PHASES.includes(chairPhase))return false;
 const to=DOWN_RIDES[id].to,p=to==='schoolApproach'?{x:344,y:105}:hubPoint(to);if(!p)return false;
 // A return trip is not an uphill quest objective or a new qualifying lift ride.
 chairStarted=null;chairPhase='approach';chairCompanion=null;rideMode='';
 enter(to,p.x,p.y);player.facing='d';saveLocation();close();return true;
}
