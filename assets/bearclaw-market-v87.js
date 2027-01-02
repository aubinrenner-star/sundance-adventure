/* Bearclaw counter and host-owned Nacho Stack wallet, separate from demo storage. */
const BEARCLAW_MENU=Object.freeze([
 {id:'nachos',name:'Nachos',price:6,complimentary:true,desc:'The famous Bearclaw nachos. Complimentary for Blake. Stack your own toppings!'},
 {id:'chili',name:'Chili',price:5,desc:'A warm bowl of hearty chili.'},
 {id:'burrito',name:'Burrito',price:6,desc:'A filling mountaintop burrito.'},
 {id:'beer',name:'Beer',price:5,desc:'A cold beer at the summit.'},
 {id:'hotcocoa',name:'Hot Cocoa',price:3,desc:'A hot mug of chocolate.'},
 {id:'deli_coffee',name:'Coffee',price:2,desc:'Fresh and hot.'}
]);
let nachoSession=null,nachoRecord={best:0,height:0,welcomed:false},nachoSeq=0;
const nachoKeys={u:'up',d:'down',l:'left',r:'right',a:'a',b:'b',m:'menu'};
function bearclawTalk(){const first=!nachoRecord.welcomed;nachoRecord.welcomed=true;if(first&&!saveProgress())nachoRecord.welcomed=false;say([first?'Blake! First nachos of the season are on me!':'Look who’s back! Nachos on the house.'],[...(typeof brettCounterOptions==='function'?brettCounterOptions():[]),{label:'Complimentary nachos',action:()=>purchaseBearclaw(BEARCLAW_MENU[0])},...(typeof localReplayOptions==='function'?localReplayOptions(['nacho'],bearclawTalk):[]),{label:'View menu',action:()=>openBrowse('bearclaw')},sunOption('bearclaw',bearclawTalk),{label:'Leave',action:close}])}
function confirmBearclaw(it){const ret=()=>openBrowse('bearclaw',browseIndex);let committed=false;(it.id==='nachos'?say:saySpending)([it.id==='nachos'?'Nachos on the house, Blake!':it.name+' for '+it.price+' coins?'],[{label:it.id==='nachos'?'Stack nachos':'Buy · '+it.price+' coins',action:()=>{if(!committed)committed=purchaseBearclaw(it)}},...(typeof voucherPurchaseOptions==='function'?voucherPurchaseOptions(it,counter=>{if(!committed)committed=redeemJakeCoffee(counter)}):[]),{label:'Not now',action:ret}],false,null,ret)}
function purchaseBearclaw(it){
 if(area!=='bearclawInterior'||nachoSession||!BEARCLAW_MENU.includes(it))return false;
 if(it.id==='nachos')return startNachoOrder(it);
 if(coins<it.price){say(['You don’t have enough coins.'],[],false,()=>openBrowse('bearclaw',browseIndex));return false}
 const previous=food[it.id]||0,oldSource=coffeeSourceSnapshot();coins-=it.price;if(it.id==='deli_coffee')addCoffee(true);else food[it.id]=previous+1;
 if(!saveProgress()){restoreCoffeeSource(oldSource);coins+=it.price;if(previous)food[it.id]=previous;else delete food[it.id];say(['Could not save your order. Try again.']);return false}
 ding();queueNotice(it.name+' added to Bag','',it.id);say(['Purchased: '+it.name+'.','Added to your Bag.'],[],false,()=>openBrowse('bearclaw',0),close);return true
}
function sendNacho(m){nachoSession?.frame?.contentWindow?.postMessage(m,typeof location!=='undefined'?location.origin:'*')}
function startNachoOrder(it){
 if(area!=='bearclawInterior'||nachoSession||hikeSession||downhillSession||chaseSession||it.id!=='nachos')return false;
 clear();const frame=document.createElement('iframe');frame.className='downhill-frame';frame.title='Bearclaw Nacho Stack';frame.src='nacho/?embedded=1&v=155';frame.setAttribute?.('aria-label','Nacho stacking');
 const session='nacho-'+Date.now()+'-'+(++nachoSeq);nachoSession={frame,session,ready:false,paid:false,round:0,price:0,origin:{area,x:player.x,y:player.y,facing:player.facing},hint:'A Start · MENU Leave',receipt:null};screen='nacho';overlay.hidden=true;document.querySelector('.screen').append(frame);saveLocation();return true
}
function leaveNachoOrder(){const h=nachoSession;if(!h)return;nachoSession=null;h.frame.remove?.();clear();enter(h.origin.area,h.origin.x,h.origin.y);player.facing=h.origin.facing;saveLocation();render()}
function handleNachoMessage(e){
 const h=nachoSession,m=e.data;if(!h||e.source!==h.frame.contentWindow||e.origin!==(typeof location!=='undefined'?location.origin:'')||!m||typeof m!=='object')return;
 if(m.type==='sundance-nacho-ready'&&!h.ready){h.ready=true;sendNacho({type:'sundance-nacho-init',session:h.session,best:nachoRecord.best,height:nachoRecord.height,coins,price:h.price});return}
 if(!h.ready||m.session!==h.session)return;
 if(m.type==='sundance-nacho-hint'){if(typeof m.text==='string')h.hint=m.text.slice(0,100);return}
 if(m.type==='sundance-nacho-quit'){leaveNachoOrder();return}
 if(m.type!=='sundance-nacho-score')return;
 if(m.round===h.round&&h.receipt){sendNacho(h.receipt);return}
 const {round,score,caught,perfect,height,misses,streak}=m;
 if(!Number.isSafeInteger(round)||round<=h.round||round>100000||![score,caught,perfect,height,misses,streak].every(Number.isSafeInteger)||misses!==3||caught<0||caught>100000||perfect<0||perfect>caught||streak<0||streak>caught||score<caught*10||score>caught*27||height<0||height>caught*100)return;
 const old={coins,record:{...nachoRecord},food:food.nachos||0,paid:h.paid};
 const earned=score>nachoRecord.best?1:0;
 if(!h.paid){food.nachos=old.food+1;h.paid=true}
 coins+=earned;nachoRecord.best=Math.max(nachoRecord.best,score);nachoRecord.height=Math.max(nachoRecord.height,height);
 if(!saveProgress()){coins=old.coins;nachoRecord=old.record;if(old.food)food.nachos=old.food;else delete food.nachos;h.paid=old.paid;sendNacho({type:'sundance-nacho-error',session:h.session,round,message:'Could not save. Try again.'});return}
 h.round=round;h.receipt={type:'sundance-nacho-record',session:h.session,round,best:nachoRecord.best,height:nachoRecord.height,coins,earned,plate:h.paid};
 if(!old.paid){ding();queueNotice('Nachos added to Bag','', 'nachos')}if(earned){ding();queueNotice('New High Score!','+1 coin','coin')}sendNacho(h.receipt)
}
if(typeof window!=='undefined')window.addEventListener('message',handleNachoMessage);
