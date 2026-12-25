/* Original two-player gin rummy implementation. Cards are integers 0..51. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Gin=api})(typeof globalThis==='object'?globalThis:this,()=>{
 const rank=c=>c%13+1,suit=c=>Math.floor(c/13),value=c=>Math.min(rank(c),10);
 const points=a=>a.reduce((s,c)=>s+value(c),0);
 function meld(a){if(a.length<3)return false;if(a.length<=4&&a.every(c=>rank(c)===rank(a[0])))return true;const b=a.slice().sort((x,y)=>x-y);return b.every((c,i)=>suit(c)===suit(b[0])&&c===b[0]+i)}
 function layouts(cards){const n=cards.length,all=(1<<n)-1,groups=[];for(let mask=1;mask<=all;mask++){const c=cards.filter((_,i)=>mask&(1<<i));if(meld(c))groups.push({mask,c})}const result=[];function visit(mask,ms,start){result.push({melds:ms,dead:cards.filter((_,i)=>!(mask&(1<<i)))});for(let i=start;i<groups.length;i++)if(!(mask&groups[i].mask))visit(mask|groups[i].mask,[...ms,groups[i].c],i+1)}visit(0,[],0);return result}
 function best(cards){return layouts(cards).map(x=>({...x,points:points(x.dead)})).sort((a,b)=>a.points-b.points||a.dead.length-b.dead.length)[0]}
 function layoff(dead,groups){let min=points(dead);for(let i=0;i<dead.length;i++)for(let j=0;j<groups.length;j++){const next=[...groups[j],dead[i]];if(meld(next)){const g=groups.map((a,k)=>k===j?next:a);min=Math.min(min,layoff(dead.filter((_,k)=>k!==i),g))}}return min}
 function opponentDeadwood(hand,knockMelds,gin){return Math.min(...layouts(hand).map(x=>gin?points(x.dead):layoff(x.dead,knockMelds)))}
 function score(knocker,other){const a=best(knocker),b=opponentDeadwood(other,a.melds,a.points===0);if(!a.points)return {winner:0,points:b+25,kind:'Gin',a,b};if(a.points>10)throw Error('Illegal knock');return b>a.points?{winner:0,points:b-a.points,kind:'Knock',a,b}:{winner:1,points:a.points-b+25,kind:'Undercut',a,b}}
 function discardBest(hand,forbidden=-1){return hand.filter(c=>c!==forbidden).map(c=>({card:c,layout:best(hand.filter(x=>x!==c))})).sort((a,b)=>a.layout.points-b.layout.points||value(b.card)-value(a.card))[0]}
 function deal(random=Math.random){const deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return {hands:[deck.splice(0,10),deck.splice(0,10)],discard:[deck.pop()],stock:deck}}
 return {rank,suit,value,points,meld,layouts,best,layoff,opponentDeadwood,score,discardBest,deal}
});
