/* Big Air Park prototype. Loaded before park-engine.js on big-air.html only.
 * Maverick never loads this file, so its engine and screen behave exactly as before. */
(function(root){
'use strict';
// Jumps are shaped out of the snow: roll-in, ramp, lip, tabletop, landing.
// y: contact point, just below the lip. x: lane center. width: half the ramp.
// run: ramp length. rise: lip height. curve: 1.3 mild, 1.9 moderate, 2.8 radical. deck: tabletop height, as a share of the lip.
// air: seconds of the landing timer. fly: distance to touchdown. peak: extra height over the deck.
// mult: what the jump is worth. ease: landing-window size (bigger jumps ask for better timing).
const JUMPS=[
 {y:120,x:80,width:26,run:36,rise:16,curve:1.3,deck:.95,air:.90,fly:35,peak:7,mult:1,ease:1.35,lip:'Mild'},
 {y:285,x:62,width:28,run:40,rise:21,curve:1.6,deck:.95,air:1.05,fly:46,peak:11,mult:1.4,ease:1.25,lip:'Mild'},
 {y:475,x:98,width:30,run:44,rise:27,curve:1.9,deck:.95,air:1.20,fly:59,peak:16,mult:1.9,ease:1.15,lip:'Moderate'},
 {y:695,x:64,width:33,run:48,rise:34,curve:2.3,deck:.5,air:1.38,fly:74,peak:21,mult:2.5,ease:1.05,lip:'Stepdown'},
 {y:955,x:80,width:36,run:54,rise:42,curve:2.8,deck:.95,air:1.60,fly:91,peak:26,mult:3.2,ease:.95,lip:'Radical'}
].map((j,id)=>({id,type:'jump',variant:'snow',...j}));
const LIP=8,shape=f=>({start:f.y+LIP-f.run,lip:f.y+LIP,table:f.y+f.fly*.68,end:f.y+f.fly*1.24});
// Height of the snow along the middle of a jump.
function height(f,y){const q=shape(f),deck=f.rise*f.deck;
 if(y<q.start-22||y>=q.end)return 0;
 if(y<q.start)return -3*Math.sin(Math.PI*(y-q.start+22)/22);
 if(y<=q.lip)return f.rise*Math.pow((y-q.start)/f.run,f.curve);
 if(y<q.table)return deck;
 const t=(y-q.table)/(q.end-q.table);return deck*(1-t*t*(3-2*t))}
// Height under a rider, sloping off at the sides.
const skirt=h=>4+Math.abs(h)*.35;
function ground(features,x,y){for(const f of features){const h=height(f,y);if(!h)continue;const over=Math.abs(x-f.x)-f.width;return h*Math.max(0,Math.min(1,1-over/skirt(h)))}return 0}
const LENGTH=1220,BIG=2; // jumps 3 to 5 are big enough for the 2160
const line=(id,name,desc,ski)=>({id,name,desc,ski,length:LENGTH,window:1.25,balance:1,landWindow:.17,features:JUMPS.map(j=>({...j})),coins:[]});
root.ParkCourse={
 id:'big-air',shape,height,ground,skirt,title:'BABY PARK',recordKey:'sundance-baby-park-practice-v1',
 lines:[line('board','Snowboard','Five jumps, each one bigger',false),line('ski','Skis','Same jumps on two planks',true)],
 icons:['assets/rear-downhill.png','../assets/characters/ski-clinic/rear-ski-glide.png'],
 // Worn when this browser has no story save, so nobody rides in long johns.
 outfit:{jacket:true,pants:true,gloves:true,board:true,boots:true,bindings:true},
 length:LENGTH,ride:29,boost:63,lip:.09,hike:70,
 fits:(move,f)=>move.type==='air'&&(!['spin2160','quadcork1800grab','laidoutwildcat'].includes(move.id)||f.id>=BIG),
 clean:12, // points before the jump multiplier for landing in the gold center
 // The C: the trail keeps bending to the right, tightest in the middle.
 bend(y){const t=Math.max(0,Math.min(1,y/LENGTH));return .0044*Math.sin(Math.PI*(.2+.6*t))},
 // A tree trail: thick pines crowd both fences. Same trees every run, never on the snow Blake rides.
 forest(from,to){const out=[],STEP=13;for(let row=Math.ceil(from/STEP);row*STEP<=to;row++)for(const side of [-1,1])for(let k=0;k<8;k++){const h=Math.abs(Math.sin(row*12.9898+k*78.233+side*37.719)*43758.5453)%1;if(k>1&&h<.22)continue;out.push({x:80+side*(80+k*23+h*15),y:row*STEP+h*9,size:1.05+h*.55+k*.08})}return out}
};
})(typeof window!=='undefined'?window:globalThis);
