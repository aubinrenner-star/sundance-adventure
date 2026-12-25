/* Blake's idle thoughts about Sundance. A small banner now and then, never a dialogue box.
   Each thought is told once before any repeats. Nothing here touches the save game. */
(()=>{
const RAYS=['Ray’s takes about twenty-five minutes all the way to the back. Plenty of time to think.',
 'Ray’s went in back in ’95, with two stops along the way.'];
const MOUNTAIN=['Timp is almost 11,750 feet. Second tallest in the Wasatch.',
 'People say you can see the outline of a sleeping woman up on Timp.',
 'There’s still a glacier on Timp, hiding under all that rock.'];
const HISTORY=['This used to be Timp Haven. The Stewarts got it going back in 1944.',
 'A contest picked the name Timp Haven. The winner got a season pass. Not bad.',
 'Redford bought the place in the late sixties and named it after the Sundance Kid.',
 'The real Sundance Kid got his name from a town in Wyoming, after stealing a horse there.',
 'They filmed some of Jeremiah Johnson around here.'];
const LIFTS=['The Navajo lift has been here since 1969.','Arrowhead came along in ’85.','Bishop’s Bowl is supposed to be Redford’s favorite run.'];
const OWL=['This bar came all the way from Thermopolis, Wyoming.',
 'Butch Cassidy’s gang is supposed to have leaned on this very bar.',
 'That rosewood bar has been around since the 1800s. It’s seen some nights.'];
const POOLS={chair:RAYS.concat(MOUNTAIN,LIFTS),owlInterior:OWL,
 raySummit:MOUNTAIN.concat(LIFTS),redsSummit:MOUNTAIN.concat(LIFTS),
 landmarks:HISTORY,ticketApproach:HISTORY,schoolApproach:HISTORY,cafe:HISTORY,bearclawDeck:MOUNTAIN};
const KEY='sundance-fun-facts-v1',GAP=6*60*1000,SETTLE=8000,CHANCE=.3;
function told(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function pick(spot,random=Math.random){
 const pool=POOLS[spot];if(!pool)return null;
 let heard=told(),fresh=pool.filter(x=>!heard.includes(x));
 if(!fresh.length){heard=heard.filter(x=>!pool.includes(x));fresh=pool}
 const line=fresh[Math.floor(random()*fresh.length)];
 try{localStorage.setItem(KEY,JSON.stringify([...heard,line]))}catch{}
 return line
}
let here='',since=0,rolled=false,last=0;
// Returns the thought to show, or null. One roll per visit, after he has been there a moment.
function tick(state,now,random=Math.random){
 const spot=state.area==='chair'?(state.ray?'chair':''):state.area;
 if(spot!==here){here=spot;since=now;rolled=false;return null}
 if(rolled||!state.idle||!POOLS[spot]||now-since<SETTLE||(last&&now-last<GAP))return null;
 rolled=true;if(random()>=CHANCE)return null;
 last=now;return pick(spot,random)
}
globalThis.SundanceFunFacts={pools:POOLS,pick,tick};
if(typeof document!=='undefined'&&typeof setInterval==='function')setInterval(()=>{
 try{
  if(document.hidden)return;
  const idle=screen==='world'&&!saveWritesPaused&&gotReady&&!activeNotice&&!notices.length&&!pendingTravel&&!downhillSession&&!activeLesson;
  const line=tick({area,ray:rideMode==='ray',idle},Date.now());
  if(line)queueNotice('Blake (thinking)',line,'star')
 }catch{}
},1000);
})();
