(function(root){'use strict';
const MODES=['downhill','pipeline','park'],MOVES=['nollie','tamedog'];
const RULES={nollie:{duration:1.30,from:.66,to:.96,points:48},tamedog:{duration:1.58,from:.76,to:.91,points:125}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function create(){return{phase:'setup',view:'downhill',move:'nollie',cursor:0,held:new Set(),x:80,y:0,vx:0,speed:25,armed:false,air:null,feedback:'',feedbackTime:0,result:null}}
function choose(s,view,move){if(s.phase!=='setup')return false;if(MODES.includes(view))s.view=view;if(MOVES.includes(move))s.move=move;return true}
function start(s){const view=s.view,move=s.move;Object.assign(s,create(),{view,move,phase:'ride'});return s}
function featureDistance(s){return 104-s.y}
function aligned(s){return s.view==='pipeline'?s.x<=43||s.x>=117:Math.abs(s.x-80)<=28}
function landingWindow(s){return RULES[s.move]}
function airProgress(s){return s.air?clamp(s.air.t/s.air.duration,0,1):0}
function frameName(s){if(s.phase==='result'&&!s.result?.clean)return s.view==='park'?'rear-wipeout':'wipeout';if(s.phase!=='air')return s.view==='park'?'rear-downhill':'downhill';if(s.move==='nollie')return s.view==='park'?'rear-nollie':'nollie';const p=airProgress(s),part=p<.27?'pop':p<.67?'invert':'land';return (s.view==='park'?'rear-':'normal-')+part}
function jumpHeight(s){if(s.phase!=='air')return 0;const p=airProgress(s);return Math.sin(Math.PI*p)*(s.move==='tamedog'?(s.view==='park'?25:25):19)}
function finish(s,clean,reason){if(s.phase==='result')return false;s.result={clean,reason,score:clean?RULES[s.move].points:0,frames:[...(s.air?.frames||[])]};s.phase='result';s.held.clear();s.armed=false;return true}
function press(s,k){if(s.phase==='setup'){if(k==='up'||k==='down'){s.cursor=1-s.cursor;return}if(k==='left'||k==='right'){const vs=s.cursor===0?MODES:MOVES,key=s.cursor===0?'view':'move';s[key]=vs[(vs.indexOf(s[key])+(k==='right'?1:vs.length-1))%vs.length];return}if(k==='a')start(s);return}
 if(s.phase==='result'){if(k==='a')start(s);if(k==='b'){s.phase='setup';s.held.clear();s.result=null;}return}
 if(s.phase==='ride'&&k==='a'&&s.view==='park'){if(featureDistance(s)<=52&&featureDistance(s)>=0){s.armed=true;s.feedback='Jump armed';s.feedbackTime=.7}else{s.feedback='A near the feature';s.feedbackTime=.8}return}
 if(s.phase==='air'&&k==='b'){const p=airProgress(s),w=landingWindow(s);if(s.air.landed)return;if(p<w.from){s.feedback='Too early · wait for green';s.feedbackTime=.6;return}if(p<=w.to){s.air.landed=true;s.feedback='Landing set!';s.feedbackTime=.8}else{s.air.late=true;s.feedback='Too late!';s.feedbackTime=.8}}
}
function input(s,k,down){if(!down){s.held.delete(k);return}if(s.held.has(k))return;s.held.add(k);press(s,k)}
function tick(s,dt){dt=clamp(dt,0,.05);s.feedbackTime=Math.max(0,s.feedbackTime-dt);
 if(s.phase==='ride'){const dir=Number(s.held.has('right'))-Number(s.held.has('left')),fast=s.held.has(s.view==='park'?'up':'down'),brake=s.held.has(s.view==='park'?'down':'up');s.speed+=clamp((brake?4:fast?49:29)-s.speed,-60*dt,60*dt);s.vx+=clamp(dir*64-s.vx,-240*dt,240*dt);s.x=clamp(s.x+s.vx*dt,18,142);const oldY=s.y;s.y+=s.speed*dt;if(oldY<104&&s.y>=104){if(!aligned(s)){finish(s,false,s.view==='pipeline'?'Missed the wall':'Missed the ramp');return}if(s.view==='park'&&!s.armed){finish(s,false,'Missed takeoff · press A');return}s.y=104;s.phase='air';s.air={t:0,duration:RULES[s.move].duration,landed:false,late:false,frames:[]};s.air.frames.push(frameName(s));s.held.clear();s.feedbackTime=0;}return}
 if(s.phase==='air'){s.air.t=Math.min(s.air.duration,s.air.t+dt);s.y=104+26*airProgress(s);const f=frameName(s);if(!s.air.frames.includes(f))s.air.frames.push(f);if(s.air.t>=s.air.duration)finish(s,s.air.landed,s.air.landed?'Nice landing!':'OOF! Landing missed');}
}
const api={MODES,MOVES,RULES,create,choose,start,input,press,tick,airProgress,jumpHeight,frameName,featureDistance,aligned,landingWindow,finish};if(typeof module!=='undefined')module.exports=api;else root.TameDogLab=api
})(typeof globalThis!=='undefined'?globalThis:this);
