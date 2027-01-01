(function(root){
 const config={carry:{beat:720,window:220,perfect:105,step:3.5,drain:3,miss:13},tour:{beat:630,window:265,perfect:150,step:4.5,drain:1.6,miss:9}};
 // The same three trail junctions are farther apart. Scale successful-stride
 // distance and exertion together; keep beat timing and miss penalties unchanged.
 const routeStrideRatio=0.55;
 const chart=['left','right','left','right','up','down','left','a','right','b','up','down','right','left','a','b','down','up','a','left','b','right','up','down','b','a','right','left','down','up','left','b','a','right','up','down'];
 const expected=(s,offset=0)=>chart[(s.note+offset)%chart.length];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function start(mode='carry',legScale=1){return {mode,legScale,t:0,note:0,target:1700,stamina:100,progress:0,score:0,streak:0,bestStreak:0,perfect:0,good:0,miss:0,last:'',feedbackUntil:0,restUntil:0,poseUntil:0,pose:0,done:false,restCount:0}}
 function advanceLeg(s,legScale){s.legScale=legScale;s.progress=0;s.done=false;s.target=s.t+1200;s.poseUntil=0;s.restUntil=0;s.last='';s.feedbackUntil=0;return s}
 function label(s,msg){s.last=msg;s.feedbackUntil=s.t+550}
 function stepNote(s){s.note++;s.target+=config[s.mode].beat}
 function rest(s,forced=false){
  if(s.done||s.t<s.restUntil)return false;
  s.restCount++;s.streak=0;s.restUntil=s.t+(forced?1750:1100);s.target=s.restUntil+config[s.mode].beat;s.stamina=Math.min(100,s.stamina+(forced?46:32));label(s,forced?'CATCH YOUR BREATH':'TAKE A BREATHER');return true
 }
 function fail(s,msg){s.miss++;s.streak=0;s.stamina=clamp(s.stamina-config[s.mode].miss,0,100);label(s,msg);stepNote(s);if(s.stamina<=0)rest(s,true)}
 function update(s,dt){if(s.done)return;s.t+=clamp(dt,0,10000);if(s.t<s.restUntil)return;while(s.t>s.target+config[s.mode].window&&!s.done&&s.t>=s.restUntil)fail(s,'MISSED')}
 function tap(s,dir){
  if(s.done||s.t<s.restUntil)return false;
  const c=config[s.mode],want=expected(s),error=Math.abs(s.t-s.target);
  if(error>c.window){if(s.t<s.target-c.window){label(s,'TOO EARLY');s.streak=0;s.stamina=Math.max(0,s.stamina-4);if(s.stamina<=0)rest(s,true)}return false}
  if(dir!==want){fail(s,'WRONG FOOT');return false}
  const perfect=error<=c.perfect;
  perfect?s.perfect++:s.good++;
  s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);
  s.stamina=clamp(s.stamina-(c.drain-(perfect?2:0))*routeStrideRatio,0,100);
  const boost=1+Math.min(s.streak-1,8)*.055;
  s.progress=Math.min(100,s.progress+c.step*s.legScale*routeStrideRatio*boost*(perfect?1:.76)*(s.stamina<25?.8:1));
  s.score+=Math.round((perfect?100:65)*boost);s.pose=s.note%2;s.poseUntil=s.t+250;
  label(s,perfect?'PERFECT!':'GOOD!');stepNote(s);
  if(s.progress>=100){s.done=true;label(s,'RIDGE REACHED!')}
  else if(s.stamina<=0)rest(s,true);
  return true
 }
 root.MandanRhythm={config,chart,expected,start,advanceLeg,update,tap,rest};
})(globalThis);
