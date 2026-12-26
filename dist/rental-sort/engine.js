'use strict';
// Rental Sort: falling-block rules only. No DOM, no saving, no rewards.
(function(root){
const COLS=10,ROWS=18,GOAL=8,MOVE_REPEAT=.06,MOVE_DELAY=.17,SOFT=.05,LOCK=.5,MAX_RESETS=15;
// Spawn-orientation masks. Artwork is authored in exactly these orientations.
const SHAPES={I:['XXXX'],O:['XX','XX'],T:['.X.','XXX'],S:['.XX','XX.'],Z:['XX.','.XX'],J:['X..','XXX'],L:['..X','XXX']};
const TYPES=Object.keys(SHAPES);
const turn=m=>[...m[0]].map((_,x)=>m.map(r=>r[x]).reverse().join(''));
const MASKS={};for(const t of TYPES){let m=SHAPES[t];MASKS[t]=[m];for(let i=1;i<4;i++)MASKS[t].push(m=turn(m))}
const cells=(type,rot)=>MASKS[type][rot].flatMap((r,cy)=>[...r].flatMap((c,cx)=>c==='X'?[[cx,cy]]:[]));
function draw(s){if(!s.bag.length){s.bag=[...TYPES];for(let i=6;i>0;i--){const j=Math.floor(s.random()*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}}return s.bag.pop()}
function create(random=Math.random){return{random,phase:'intro',board:Array.from({length:ROWS},()=>Array(COLS).fill(null)),bag:[],piece:null,next:null,lines:0,fall:0,lock:0,resets:0,held:new Set(),repeat:0,soft:0,events:0}}
const fits=(s,type,rot,x,y)=>cells(type,rot).every(([cx,cy])=>x+cx>=0&&x+cx<COLS&&y+cy<ROWS&&(y+cy<0||!s.board[y+cy][x+cx]));
function spawn(s){const type=s.next||draw(s);s.next=draw(s);s.piece={type,rot:0,x:Math.floor((COLS-SHAPES[type][0].length)/2),y:0};s.fall=s.lock=s.resets=0;if(!fits(s,type,0,s.piece.x,0))s.phase='lost'}
function start(s){if(s.phase!=='intro')return false;s.phase='play';spawn(s);return true}
const grounded=s=>!fits(s,s.piece.type,s.piece.rot,s.piece.x,s.piece.y+1);
function moved(s){if(s.resets<MAX_RESETS){s.lock=0;s.resets++}}
function move(s,dx){const p=s.piece;if(s.phase!=='play'||!fits(s,p.type,p.rot,p.x+dx,p.y))return false;p.x+=dx;moved(s);return true}
function rotate(s,dir){const p=s.piece;if(s.phase!=='play')return false;const rot=(p.rot+dir+4)%4;
 // Small wall and floor kicks so rotating beside an edge still works.
 for(const[kx,ky]of[[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1],[0,-2]])if(fits(s,p.type,rot,p.x+kx,p.y+ky)){p.rot=rot;p.x+=kx;p.y+=ky;moved(s);return true}return false}
function settle(s){const p=s.piece;let above=false;for(const[cx,cy]of cells(p.type,p.rot)){const y=p.y+cy;if(y<0){above=true;continue}s.board[y][p.x+cx]={type:p.type,rot:p.rot,cx,cy}}
 const kept=s.board.filter(r=>r.some(c=>!c)),cleared=ROWS-kept.length;while(kept.length<ROWS)kept.unshift(Array(COLS).fill(null));s.board=kept;s.lines+=cleared;s.events++;s.soft=0;
 // GOAL finishes Caleb's shift but never stops the game; only topping out does.
 if(above&&!cleared){s.phase='lost';s.piece=null}else spawn(s)}
function input(s,key,down){if(!down){s.held.delete(key);return}if(s.phase!=='play'||s.held.has(key))return;s.held.add(key);
 if(key==='left'||key==='right'){move(s,key==='left'?-1:1);s.repeat=MOVE_DELAY}else if(key==='a')rotate(s,1);else if(key==='b')rotate(s,-1);else if(key==='down')s.soft=0}
// Seconds per row: gentle start, faster with every sorted row, never below 0.1.
const gravity=s=>Math.max(.1,.8*Math.pow(.94,s.lines));
function tick(s,dt){if(s.phase!=='play')return;
 const dir=s.held.has('left')?-1:s.held.has('right')?1:0;if(dir){s.repeat-=dt;while(s.repeat<=0){move(s,dir);s.repeat+=MOVE_REPEAT}}
 if(grounded(s)){s.lock+=dt;if(s.lock>=LOCK||s.resets>=MAX_RESETS)settle(s);return}
 const step=s.held.has('down')?SOFT:gravity(s);s.fall=Math.min(s.fall,step)+dt;while(s.fall>=step&&!grounded(s)){s.fall-=step;s.piece.y++;s.lock=0}}
const api={COLS,ROWS,GOAL,SHAPES,TYPES,MASKS,cells,create,start,move,rotate,input,tick,fits,settle,gravity};
if(typeof module!=='undefined')module.exports=api;else root.RentalSort=api;
})(this);
