(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DeliLab=factory()})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const ITEMS=[
 {id:'cookie',name:'Cookie',price:1,desc:'A sweet treat.'},
 {id:'sucker',name:'Sucker',price:1,desc:'A little sugar for the slopes.'},
 {id:'sandwich',name:'Sandwich',price:4,desc:'A hearty lunch.'},
 {id:'coffee',name:'Coffee',price:2,desc:'Fresh and hot.'},
 {id:'pastry',name:'Pastry',price:2,desc:'A fresh bakery treat.'}
];
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, START={x:128,y:165}, COINS=12;
const create=()=>({x:START.x,y:START.y,facing:'up',phase:'room',coins:COINS,bag:{},cursor:0,selected:0,message:'',latch:false,walk:0});
const blocks=[[14,87,43,154],[175,91,225,117],[175,123,225,148]];
function walkable(x,y){if(x<17||x>239||y<86||y>183)return false;if(y>161&&(x<114||x>142))return false;
 return !blocks.some(([a,b,c,d])=>x>=a-3&&x<=c+3&&y>=b-3&&y<=d+3)
}
function atCounter(s){return s.x>=31&&s.x<=198&&s.y<=101}
function openMenu(s){s.phase='browse';s.cursor=0;s.latch=true;s.message=''}
function enter(s){Object.assign(s,{x:START.x,y:START.y,facing:'up',phase:'room',cursor:0,latch:false,walk:0,message:''})}
function step(s,k){if(s.phase!=='room'||!DIR[k])return false;let [dx,dy]=DIR[k];s.facing=k;const x=s.x+dx*2,y=s.y+dy*2;
 if(k==='down'&&s.y>=181&&s.x>=114&&s.x<=142){s.phase='lobby';s.cursor=0;return true}
 if(!walkable(x,y))return false;
 s.x=x;s.y=y;s.walk++;
 if(!atCounter(s))s.latch=false;
 if(k==='up'&&atCounter(s)&&s.y<=89&&!s.latch)openMenu(s);
 return true
}
function choose(s,k,n){if(k==='up'||k==='down'){s.cursor=(s.cursor+(k==='up'?n-1:1))%n;return true}return false}
function control(s,k){
 if(s.phase==='room'){if(k==='a'&&atCounter(s))openMenu(s);else if(k==='menu'){s.phase='pause';s.cursor=0}else if(DIR[k])step(s,k);return}
 if(s.phase==='browse'){if(choose(s,k,ITEMS.length+1))return;if(k==='b'){s.phase='room';return}if(k==='a'){if(s.cursor===ITEMS.length){s.phase='room';return}s.selected=s.cursor;s.cursor=0;s.phase='detail'}return}
 if(s.phase==='detail'){if(choose(s,k,2))return;if(k==='b'||k==='a'&&s.cursor===1){s.phase='browse';s.cursor=s.selected;return}
 if(k==='a'){const it=ITEMS[s.selected];s.phase='result';if(s.coins<it.price){s.message='Not enough preview coins.';return}s.coins-=it.price;s.bag[it.id]=(s.bag[it.id]||0)+1;s.message=it.name+' added to Bag.'}return}
 if(s.phase==='result'){if(k==='a'||k==='b'){s.phase='browse';s.cursor=s.selected}return}
 if(s.phase==='pause'){if(choose(s,k,4))return;if(k==='b'||k==='menu'){s.phase='room';return}if(k==='a'){if(s.cursor===0)s.phase='room';else if(s.cursor===1)s.phase='bag';else if(s.cursor===2){Object.assign(s,create())}else{s.phase='lobby';s.cursor=0}}return}
 if(s.phase==='bag'){if(k==='a'||k==='b'||k==='menu'){s.phase='pause';s.cursor=1}return}
 if(s.phase==='lobby'){if(choose(s,k,2))return;if(k==='a'){if(s.cursor===1)Object.assign(s,create());else enter(s)}return}
}
return {create,control,step,walkable,ITEMS,DIR,COINS};
});
