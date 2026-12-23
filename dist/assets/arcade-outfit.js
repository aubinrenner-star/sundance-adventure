/* Shared arcade outfit snapshot. Host init supersedes standalone save fallback. */
(()=>{'use strict';
 const clean=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).filter(([k,v])=>typeof v==='boolean')):null;
 let equipment=null;
 try{equipment=clean(JSON.parse(localStorage.getItem('sundance-v10-equipment')||'null'))}catch{}
 globalThis.ArcadeOutfit={
  set(x){const next=clean(x);if(next!==null)equipment=next},
  get(){return equipment&&{...equipment}},
  matches(ids){if(!equipment||typeof SundanceSprites==='undefined')return false;const actual=Object.keys(SundanceSprites.names).filter(k=>equipment[k]===true).sort();return JSON.stringify(actual)===JSON.stringify([...ids].sort())},
  draw(g,pose,x,y,size,height=size){
   if(!equipment||typeof SundanceSprites==='undefined')return null;
   return SundanceSprites.blake(g,pose,equipment,x,y,size,height)?true:null;
  }
 };
})();
