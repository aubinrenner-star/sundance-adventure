const assert=require('node:assert'),E=require('../dist/rental-sort/engine.js');
const seeded=n=>()=>(n=(n*16807)%2147483647)/2147483647;
assert.equal(E.TYPES.length,7);
for(const t of E.TYPES)for(let r=0;r<4;r++)assert.equal(E.cells(t,r).length,4,t+r);
// every bag of seven holds each piece once
{const s=E.create(seeded(5));E.start(s);const seen=[s.piece.type,s.next,...s.bag];assert.equal(new Set(seen).size,7)}
// walls, floor, rotation beside a wall
{const s=E.create(seeded(2));E.start(s);s.piece={type:'I',rot:1,x:0,y:4};while(E.move(s,-1));assert.equal(s.piece.x,0);assert(E.rotate(s,1));assert(E.cells('I',s.piece.rot).every(([x])=>s.piece.x+x>=0&&s.piece.x+x<E.COLS))}
// one line clears, cells above drop
{const s=E.create(seeded(3));E.start(s);s.board[17]=s.board[17].map((_,x)=>x<6?{type:'O',rot:0,cx:0,cy:0}:null);s.board[16][0]={type:'T',rot:0,cx:1,cy:0};s.piece={type:'I',rot:0,x:6,y:17};E.settle(s);assert.equal(s.lines,1);assert.equal(s.board[17][0].type,'T');assert.equal(s.board[17][1],null)}
// reaching the goal keeps the game running, and it can clear further rows
{const s=E.create(seeded(4));E.start(s);for(let n=0;n<3;n++){s.lines=n?s.lines:E.GOAL-1;s.board[17]=s.board[17].map((_,x)=>x<6?{type:'O',rot:0,cx:0,cy:0}:null);s.piece={type:'I',rot:0,x:6,y:17};E.settle(s);assert.equal(s.phase,'play');assert(s.piece)}assert.equal(s.lines,E.GOAL+2)}
// speed rises with every row
for(let n=1;n<34;n++)assert(E.gravity({lines:n})<E.gravity({lines:n-1}),'row '+n);
// stacking without clearing loses
{const s=E.create(seeded(6));E.start(s);for(let i=0;i<2000&&s.phase==='play';i++)E.tick(s,.1);assert.equal(s.phase,'lost')}
// soft drop is faster; speed has a floor
{const a=E.create(seeded(7)),b=E.create(seeded(7));E.start(a);E.start(b);E.input(b,'down',true);E.tick(a,.4);E.tick(b,.4);assert(b.piece.y>a.piece.y);assert.equal(E.gravity({lines:99}),.1)}
// Fairness: a simple placement bot reaches the goal in every one of 40 seeds, using only real moves.
let pieces=[];
for(let seed=1;seed<=40;seed++){const s=E.create(seeded(seed*97));E.start(s);let n=0;
 while(s.phase==='play'&&s.lines<E.GOAL&&n<200){const p=s.piece;let best;
  for(let r=0;r<4;r++)for(let x=-1;x<E.COLS;x++){if(!E.fits(s,p.type,r,x,0))continue;let y=0;while(E.fits(s,p.type,r,x,y+1))y++;
   const b=s.board.map(row=>row.map(c=>!!c));for(const[cx,cy]of E.cells(p.type,r))b[y+cy][x+cx]=true;
   const kept=b.filter(row=>!row.every(Boolean)),cleared=b.length-kept.length;let holes=0,h=[];
   for(let c=0;c<E.COLS;c++){let top=kept.findIndex(row=>row[c]);h.push(top<0?0:kept.length-top);if(top>=0)for(let k=top;k<kept.length;k++)if(!kept[k][c])holes++}
   const score=cleared*8-holes*7-h.reduce((a,v)=>a+v,0)*.5-h.slice(1).reduce((a,v,i)=>a+Math.abs(v-h[i]),0)*.3;
   if(!best||score>best.score)best={score,r,x}}
  for(let i=0;i<4&&s.piece.rot!==best.r;i++)E.rotate(s,1);for(let i=0;i<12&&s.piece.x!==best.x;i++)if(!E.move(s,Math.sign(best.x-s.piece.x)))break;
  while(E.fits(s,p.type,p.rot,p.x,p.y+1))p.y++;E.settle(s);n++}
 assert(s.phase==='play'&&s.lines>=E.GOAL,'seed '+seed);pieces.push(n)}
console.log('rental-sort engine ok; bot needed',Math.min(...pieces),'to',Math.max(...pieces),'pieces to win');
