(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.OllieSimon=factory()})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const LENGTHS=[3,4,5,6], GOAL=150, MAX=180, CUES=['a','b'];
const SPEED=[.78,.68,.58,.48], GAP=.20, ANSWER=[3.2,3,2.8,2.6], PREP=.70, FEEDBACK=1.25;
function random(seed){let x=seed>>>0||1234567;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function create(seed=Math.floor(Math.random()*0xffffffff)){
 const rand=random(seed),rounds=LENGTHS.map((len)=>{const p=Array.from({length:len},()=>CUES[Math.floor(rand()*2)]);if(p.every(k=>k===p[0]))p[len-1]=p[0]==='a'?'b':'a';return p});
 return {rounds,phase:'intro',round:0,index:0,replies:[],score:0,results:[],timer:0,time:0,cue:null,pose:'b',reason:'',held:new Set(),done:false}
}
function beginRound(s){s.index=0;s.replies=[];s.reason='';s.cue=null;s.phase='prep';s.timer=PREP}
function start(s){if(s.phase!=='intro')return false;beginRound(s);return true}
function reveal(s){s.cue=s.rounds[s.round][s.index];s.pose=s.cue;s.phase='show';s.timer=SPEED[s.round]}
function endRound(s,why){if(s.phase!=='answer')return;s.reason=why;s.results.push({correct:s.replies.filter(r=>r.correct).length,length:s.rounds[s.round].length,reason:why});s.phase='feedback';s.timer=FEEDBACK;s.cue=null}
function tick(s,dt){
 if(!Number.isFinite(dt)||dt<=0||['intro','finish','exited'].includes(s.phase))return;
 s.time+=dt;s.timer-=dt;
 while(s.timer<=0&&!['finish','intro','exited'].includes(s.phase)){
  let carry=s.timer;
  switch(s.phase){
   case 'prep':reveal(s);break;
   case 'show':s.phase='gap';s.cue=null;s.timer=GAP;break;
   case 'gap':s.index++;if(s.index<s.rounds[s.round].length)reveal(s);else{s.index=0;s.phase='answer';s.timer=ANSWER[s.round];s.cue=null}break;
   case 'answer':endRound(s,'timeout');break;
   case 'feedback':if(s.round===LENGTHS.length-1){s.phase='finish';s.done=true;s.timer=0}else{s.round++;beginRound(s)}break;
  }
  s.timer+=carry;
 }
}
function input(s,k,down){
 if(!down){s.held.delete(k);return false}
 if(s.held.has(k))return false;s.held.add(k);
 if(s.phase!=='answer'||!CUES.includes(k))return false;
 let correct=k===s.rounds[s.round][s.index];s.pose=k;s.replies.push({choice:k,correct});
 if(!correct){endRound(s,'wrong');return false}
 s.score+=10;s.index++;
 if(s.index===s.rounds[s.round].length)endRound(s,'perfect');else s.timer=ANSWER[s.round];
 return true
}
return {create,start,tick,input,LENGTHS,GOAL,MAX,CUES,ANSWER};
});
