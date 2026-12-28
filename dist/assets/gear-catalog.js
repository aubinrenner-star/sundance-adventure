/* Ski Shop expansion. Each new item is a "variant" of an existing piece: it borrows that piece's
   art (recolored until Milo draws it) and its equip rules, and has its own price and stats.
   Prices and stats are PROVISIONAL until Aubin approves them. Needs assets/rentals.js loaded first. */
(function(root){'use strict';
const RAMPS={
 banana:['#7a5a08','#d9a514','#ffd92e','#fff39a'],white:['#565b66','#9aa3b0','#e4e8ee','#ffffff'],
 black:['#17181d','#2b2e37','#454955','#9aa0ae'],wood:['#4a2c14','#8a5a2b','#c08a4a','#ecd0a0'],
 sea:['#0e4a52','#12808a','#35c0b8','#c4f4e8'],rust:['#5a1d12','#a43a1e','#e06a30','#ffc890'],
 navy:['#131f42','#24386e','#4463a8','#b8cdf2'],red:['#5e0f16','#a81c26','#e2353a','#ffb0a0'],
 olive:['#2a3018','#4d5a2c','#7d8c48','#c9d39a'],lime:['#2c5c10','#4fae1c','#9fe82c','#eaffa0'],
 pink:['#5c1450','#b0288c','#f052b8','#ffc0e8'],orange:['#6a2a06','#c25a0c','#ff8c1a','#ffd9a0'],
 gray:['#33373f','#575d68','#868e9a','#d0d6de'],purple:['#2c1656','#56309a','#8c5cd8','#d8c4ff']};
// id, base piece, price, short shop label, full name, look, stats, stat text, description
const row=(id,base,price,short,name,ramp,stats,stat,desc)=>({id,base,price,short,name,ramp,stats,stat,desc});
const ITEMS=[
 // Snowboards
 row('board_fiction_swallow','all_mountain_snowboard',7,'Swallow','Garage Sale Swallowtail','wood',{speed:1.04,trick:.9,recovery:1.15,drag:.8},'Fast. Fewer trick pts, slow to get up','Older than you. Still floats. Stopping was added in a later model.'),
 row('board_skate_banana','all_mountain_snowboard',16,'Skate Banana','Lib Tech Skate Banana','banana',{trick:1.08,landing:75,speed:.97},'Tricks +8%, soft landings. Slower','Loose, friendly rocker. Forgives a lot. Gets squirrelly when you push it.'),
 row('board_burton_fish','all_mountain_snowboard',20,'Burton Fish','Burton Fish','sea',{drag:.96,penalty:.9,trick:.88,accel:.97},'Powder float. Tricks −12%','Short, fat, swallowtail. Lives for powder and sulks in the park.'),
 row('board_capita_doa','all_mountain_snowboard',22,'CAPiTA DOA','CAPiTA Defenders of Awesome','pink',{trick:1.1,air:1.08,speed:1.02},'Tricks +10%, jump +8%','Loud graphic, quietly does everything. Every park rat had one.'),
 row('board_jones_flagship','all_mountain_snowboard',24,'Flagship','Jones Flagship','navy',{speed:1.08,penalty:.9,trick:.92,drag:.8},'Speed +8%, tricks −8%','Built to go fast down steep things. Not interested in your spins.'),
 row('board_burton_custom','all_mountain_snowboard',28,'Burton Custom','Burton Custom','red',{speed:1.05,accel:1.05,trick:1.07,air:1.05},'Speed, jump, tricks all up','Cambered classic. Good at everything, the best at nothing.'),
 // Snowboard boots
 row('boots_burton_moto','snowboard_boots',7,'Moto','Burton Moto','sea',{air:1.05,recovery:.9},'Jump +5%, quicker recovery','Soft and comfy. The couch of snowboard boots.'),
 row('boots_vans_histandard','snowboard_boots',9,'Hi-Standard','Vans Hi-Standard','black',{air:1.08,trick:1.04},'Jump +8%, tricks +4%','Plain laces, skate feel. Nothing to break.'),
 row('boots_burton_ion','snowboard_boots',18,'Ion','Burton Ion','rust',{air:1.15,speed:1.03},'Jump +15%, speed +3%','Stiff and serious. Your shins will know.'),
 // Snowboard bindings
 row('bind_burton_custom','snowboard_bindings',6,'Custom Bdg','Burton Custom Bindings','white',{landing:60},'Easier landings','The first bindings half the mountain ever owned.'),
 row('bind_burton_cartel','snowboard_bindings',15,'Cartel','Burton Cartel','red',{landing:75,speed:1.03},'Easier landings, speed +3%','A stiffer workhorse. Edge to edge without a meeting about it.'),
 // Skis
 row('ski_armada_arv96','shop_skis',18,'ARV 96','Armada ARV 96','lime',{trick:1.1,landing:60,speed:.98},'Tricks +10%, soft landings','Twin tips. Lands forwards, backwards, or with apologies.'),
 row('ski_line_sickday','shop_skis',18,'Sick Day 94','Line Sick Day 94','orange',{accel:1.1,recovery:.85},'Quick pickup, fast recovery','Light and lively. Named for what you tell your boss.'),
 row('ski_k2_pinnacle','shop_skis',20,'Pinnacle 95','K2 Pinnacle 95','navy',{speed:1.07,penalty:.9,trick:.95},'Speed +7%, tricks −5%','Calm at speed, easy on the legs late in the day.'),
 row('ski_rossignol_soul7','shop_skis',24,'Soul 7 HD','Rossignol Soul 7 HD','banana',{drag:.92,speed:1.03,landing:50},'Powder float, soft landings','Wide, rockered and everywhere. The minivan of powder skis. A great minivan.'),
 // Ski boots
 row('skiboot_fulltilt','ski_boots',11,'Full Tilt','Full Tilt Drop Kick','purple',{air:1.08,airScore:1.03},'Jump +8%, air tricks +3%','Three-piece boot the park skiers swear by.'),
 row('skiboot_alltrack','ski_boots',13,'Alltrack','Rossignol Alltrack Pro 100','orange',{speed:1.03,accel:1.05},'Speed +3%, pickup +5%','Has a walk mode. You will tell people about the walk mode.'),
 // Helmets
 row('helm_bern_watts','ski_helmet',6,'Bern Watts','Bern Watts','olive',{recovery:.9},'Recover 10% faster','Skate-style brim lid. Looks good off the hill too.'),
 row('helm_smith_vantage','ski_helmet',16,'Vantage','Smith Vantage','white',{recovery:.78,vision:1.05},'Recover 22% faster','More vents than a submarine. Less wet.'),
 // Goggles
 row('gog_mirror_shields','ski_goggles',4,'Neon Shields','Neon Mirror Shields','lime',{vision:1.03},'Trick timing +3%','Gas-station rack special. Blindingly confident.'),
 row('gog_smith_io','ski_goggles',12,'Smith I/O','Smith I/O','orange',{vision:1.1,coinRadius:9},'Trick timing +10%, coin reach','Big lens, no frame in the way. You can actually see coins.'),
 row('gog_anon_m2','ski_goggles',14,'Anon M2','Anon M2','navy',{vision:1.16},'Trick timing +16%','Magnetic lenses. Snap, swap, show off.'),
 // Jackets (looks only)
 row('jkt_686_block','insulated_jacket',9,'686 Block','686 Color-Block Shell','orange',{},'Looks only','Three colors, zero subtlety.'),
 row('jkt_volcom_earth','insulated_jacket',9,'Volcom','Volcom Insulated Jacket','olive',{},'Looks only','Stone logo. Smells faintly of a parking-lot grill.'),
 row('jkt_retro_92','insulated_jacket',7,'Neon 92','Neon ’92 Shell','pink',{},'Looks only','Somebody’s uncle was very cool in this.'),
 // Pants
 row('pant_neon_baggies','snow_pants',6,'Neon Baggies','Neon Green Baggies','lime',{},'Looks only','Visible from the Foundry. Possibly from space.'),
 row('pant_686_cargo','snow_pants',8,'686 Cargo','686 Cargo Pants','olive',{},'Looks only','Enough pockets to lose a whole sandwich.'),
 row('pant_volcom_black','snow_pants',9,'Black Volcom','Volcom Black Snow Pants','black',{penalty:.9},'Softer wipeouts','Hides every fall. Not from you.'),
 // Gloves
 row('glove_station_leather','riding_gloves',4,'Work Gloves','Waxed Work Gloves','wood',{},'Looks only','Hardware-store leather. Liftie approved.'),
 row('glove_dakine_mitt','riding_gloves',5,'Tracer Mitt','Dakine Tracer Mittens','gray',{coinRadius:9},'Wider coin reach','Warm hands, no fingers. Coins don’t care.')
];
// Items that are not real products, listed so nobody mistakes them.
const FICTIONAL=['board_fiction_swallow','gog_mirror_shields','jkt_retro_92','pant_neon_baggies','glove_station_leather'];
// Real brand, but the model name is made up.
const BRAND_ONLY=['jkt_686_block','jkt_volcom_earth','pant_686_cargo','pant_volcom_black'];
// New display names for what the shop already sold. Ids and stats are unchanged.
const RENAMES={ski_helmet:['Anon Prime Helmet','Anon Prime'],ski_goggles:['Oakley A-Frame 2.0','A-Frame 2.0'],riding_gloves:['Dakine Titan Gloves','Titan Gloves'],
 snowboard_bindings:['Union Force Bindings','Union Force'],insulated_jacket:['Burton Covert Jacket','Covert Jkt'],snow_pants:['Burton Covert Pants','Covert Pant'],
 ski_boots:['Salomon X Pro 100','X Pro 100'],snowboard_boots:['ThirtyTwo Lashed','32 Lashed'],shop_skis:['Rossignol Experience Skis','Rossi Exp'],
 all_mountain_snowboard:['Burton Ripcord','Ripcord'],splitboard:['Split Board','Split Board']};
// New descriptions for what the shop already sold.
const DESCS={"ski_helmet": "Plain, solid, fits over a beanie. The sensible choice.", "ski_goggles": "Big frame, amber lens. Flat light gets a little less flat.", "riding_gloves": "The work glove of riding gloves. Survives rope tows.", "snowboard_bindings": "Tough, comfortable, no drama. Ratchets that still work in January.", "insulated_jacket": "Warm, comes in every color, on every third rider.", "snow_pants": "Vented, taped, and roomy in the knees.", "ski_boots": "Stiff enough to steer, soft enough to reach lunch.", "snowboard_boots": "Soft park flex, traditional laces. Broken in by run two.", "shop_skis": "Do-it-all shop ski. Needs ski boots; poles are optional.", "all_mountain_snowboard": "A first real board: mellow and hard to catch an edge on.", "splitboard": "Splits into skis for the climb, joins up for the ride down."};
const GIFT_DESCS={"gift-playing-cards": "Deal Aubin in for Gin Rummy. She keeps score.", "gift-long-sleeve": "The one you wear under everything until March. Visible without a jacket.", "gift-hoodie": "The famous Sundance hoodie. Wear it in your Jacket slot.", "gift-tee-teal": "Teal, soft, mountain on it. Visible without a jacket.", "gift-tee-pine": "Pine green. Hides cocoa poorly. Visible without a jacket.", "gift-hoodie-navy": "Navy hoodie for spring laps. Jacket slot.", "gift-hoodie-olive": "Olive hoodie. Looks like you work here. Jacket slot.", "gift-cap": "For the parking lot and bad hair. Wear without a helmet.", "gift-beanie": "Standard issue for heads. Wear without a helmet.", "gift-knit-gloves": "Fine for the car. Useless on a rope tow. Visible without riding gloves.", "gift-socks": "Dry socks. The real luxury item. Visible without boots.", "gift-thermos": "Keeps a coffee hot through one very long chair stop.", "gift-flask": "For very discreet sips.", "gift-camera": "For the trick nobody will believe.", "gift-sunglasses": "Bluebird-day essentials. Visible without ski goggles."};
const byId=Object.fromEntries(ITEMS.map(v=>[v.id,v]));
const NEEDS={snowboard_boots:' Snowboard only; needs a board and bindings.',snowboard_bindings:' Snowboard only; needs a board and snowboard boots.',ski_boots:' Ski boot; needs skis.',shop_skis:' Needs ski boots.',all_mountain_snowboard:' Needs snowboard boots and bindings.'};
for(const v of ITEMS)v.desc+=NEEDS[v.base]||'';
for(const v of ITEMS){v.sport=['shop_skis','ski_boots'].includes(v.base)?'ski':['all_mountain_snowboard','snowboard_boots','snowboard_bindings'].includes(v.base)?'snowboard':null;
 if(root.SundanceRentals)root.SundanceRentals.DESIGNS[v.id]={label:v.short,ramp:RAMPS[v.ramp],art:[]}}
// While a variant is worn, its base piece is switched on too so every old equip check keeps working.
const worn=equipped=>ITEMS.filter(v=>equipped[v.id]);
const shadow=(equipped,id)=>ITEMS.some(v=>v.base===id&&equipped[v.id]&&equipped[id]);
const sync=equipped=>{for(const v of worn(equipped))equipped[v.base]=true};
const MAX={speed:1.15,accel:1.15,trick:1.15,air:1.2,airScore:1.08,vision:1.2};
/* Wraps the downhill's ridingStats. A variant replaces its base piece's bonus. */
function stats(ridingStats,sport){return (e={},wax=false,tune=false)=>{
 const mine={...e},on=ITEMS.filter(v=>e[v.id]&&e[v.base]&&(!v.sport||!sport||v.sport===sport));
 for(const v of on)mine[v.base]=false;
 const s=ridingStats(mine,wax,tune);s.drag=.58;
 for(const v of on)for(const [k,x] of Object.entries(v.stats)){
  if(k==='coinRadius')s[k]=Math.max(s[k],x);else if(k==='drag')s[k]=Math.max(s[k],x);else if(k==='landing')s[k]+=x;else s[k]*=x}
 // Tom's Jib Saw comes with bindings: the best trick board you can have, and free.
 if(e.jib_saw&&sport!=='ski'){s.trick=Math.max(s.trick,1.12);s.landing=Math.max(s.landing,100+(tune?75:0))}
 for(const [k,m] of Object.entries(MAX))s[k]=Math.min(s[k],m);s.landing=Math.min(s.landing,175);
 return s}}
const shopItems=ITEMS.map(v=>({id:v.id,name:v.name,desc:v.desc,price:v.price,kind:'gear',base:v.base}));
// General Store keepsakes: collectible, sell back for half, no stats.
const STORE=[
 ['gift-stickers','Sundance Sticker Pack',2,'Mountain stickers. One is already stuck to the other three.'],
 ['gift-patch','Trail Crew Patch',3,'Iron-on. You do not own an iron.'],
 ['gift-mug','Sundance Camp Mug',4,'Speckled enamel. Makes cocoa taste about nine percent better.'],
 ['gift-boxers','Sundance Boxers',4,'Navy resort boxers. Equip underneath your pants.'],
 ['gift-panties','Sundance Panties',4,'Berry-red resort underwear. Equip underneath your pants.'],
 ['gift-lipbalm','Mountain Lip Balm',1,'You will lose this within the hour.'],
 ['gift-sunscreen','Pasty Gangster Sauce',2,'Protects against sunburn. Reapply for +1 heart in this game.'],
 ['gift-warmers','Hand Warmers',2,'Two little packets of hope.'],
 ['gift-print','Timpanogos Art Print',9,'The mountain, from somebody who sat still long enough.']
].map(([id,name,price,desc])=>({id,name,price,desc,...(['gift-boxers','gift-panties'].includes(id)?{kind:'gear',slot:'Underwear'}:{kind:'item'})}));
const api={ITEMS,byId,RAMPS,FICTIONAL,RENAMES,BRAND_ONLY,DESCS,GIFT_DESCS,STORE,shopItems,worn,shadow,sync,stats,MAX};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SundanceGear=api;
})(typeof globalThis!=='undefined'?globalThis:this);
