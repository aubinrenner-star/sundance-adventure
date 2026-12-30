'use strict';
// Menu cursor blips for the minigames. It only watches which row is highlighted;
// it never reads keys or touches game rules.
(()=>{
 if(typeof MutationObserver!=='function'||!document.body)return;
 const cue=/rental-sort/.test(globalThis.location?.pathname||'')?'menu-move':'button';
 const clean=el=>(el?.textContent||'').replace(/[▶\s　]+/g,' ').trim();
 let title='',row='';
 function look(){
  const el=[...document.querySelectorAll('button.selected,button.current,[role=button].selected,[role=option].selected,div.pick-row.current,div.row.selected')].find(e=>!e.closest('nav')&&e.getClientRects().length);
  if(!el){title=row='';return}
  const panel=el.closest('.race-panel,.panel,.overlay,section,dialog')||el.parentElement;
  const nextTitle=clean(panel?.querySelector('h1,h2,.title')),nextRow=clean(el)||[...el.parentElement.children].indexOf(el)+'';
  if(row&&nextTitle===title&&nextRow!==row)globalThis.SundanceAudio?.effect?.(cue);
  title=nextTitle;row=nextRow;
 }
 new MutationObserver(look).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 look();
})();
