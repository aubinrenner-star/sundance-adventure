/* Normal ski-route permissions and legacy pre-removal ride migration. */
const SKI_TRAILS=Object.freeze(['navajo','navajo-green','navajo-blue','sunnyside','sunnyside-reds','outlaw-upper']);
const DOWN_RIDES=Object.freeze({
 raySummit:{phase:'rays-down',to:'schoolApproach'},
 midway:{phase:'midway-down',to:'schoolApproach'},
 redsSummit:{phase:'reds-down',to:'redsBase'},
 jakesUpper:{phase:'jakes-down',to:'jakesLower'},
 flatheadUpper:{phase:'flathead-down',to:'flatheadLower'},
 redsBase:{phase:'from-reds',to:'raySummit'}
});
const DOWN_PHASES=Object.freeze(Object.values(DOWN_RIDES).map(r=>r.phase).filter(p=>p.endsWith('-down')));
// Legacy save migration only: finish a descent that was already in progress
// when the extra return-travel mechanic was removed. There is no new entry point.
function finishDownRide(){
 const id=Object.keys(DOWN_RIDES).find(k=>DOWN_RIDES[k].phase===chairPhase);if(!id||!DOWN_PHASES.includes(chairPhase))return false;
 const to=DOWN_RIDES[id].to,p=to==='schoolApproach'?{x:344,y:105}:hubPoint(to);if(!p)return false;
 // A return trip is not an uphill quest objective or a new qualifying lift ride.
 chairStarted=null;chairPhase='approach';chairCompanion=null;rideMode='';
 enter(to,p.x,p.y);player.facing='d';saveLocation();close();return true;
}
