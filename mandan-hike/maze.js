(function(root){
 // 12 x 19 tile grid. One main switchback trail plus two short dead ends.
 const W=192,H=304,T=16;
 const paths=[[6,16,8,18],[3,15,8,16],[3,11,4,16],[3,11,10,12],[9,7,10,12],[3,7,10,8],[3,3,4,8],[3,3,8,4],[7,2,8,4],[8,16,10,16],[5,8,6,9]];
 const open=(x,y)=>paths.some(([x1,y1,x2,y2])=>x>=(x1-1)*T&&x<x2*T&&y>=(y1-1)*T&&y<y2*T);
 const valid=(x,y)=>[[-4,-4],[4,-4],[-4,3],[4,3]].every(([a,b])=>open(x+a,y+b));
 const start={x:104,y:278},goal={x:120,y:37};
 const speed={carry:43,tour:84};
 function advance(p,dx,dy,dt,mode){let n=Math.hypot(dx,dy);if(!n)return false;let d=dt*speed[mode],steps=Math.max(1,Math.ceil(d/2)),x=p.x,y=p.y;for(let i=0;i<steps;i++){const nx=p.x+dx/n*d/steps,ny=p.y+dy/n*d/steps;if(valid(nx,p.y))p.x=nx;if(valid(p.x,ny))p.y=ny;}return Math.abs(x-p.x)+Math.abs(y-p.y)>.001}
 const finished=p=>Math.abs(p.x-goal.x)<12&&p.y<=goal.y+3;
 root.MandanMaze={W,H,T,paths,open,valid,start,goal,speed,advance,finished};
})(typeof globalThis==='object'?globalThis:this);
