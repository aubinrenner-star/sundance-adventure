// The shop must never take Blake's last way to ride (sale or trade-in), in every copy of the game.
const fs=require('fs'),path=require('path'),assert=require('assert');
for(const f of ['index.html','new-game.html','finale-preview.html','sprite-repair-v14.html']){
  const s=fs.readFileSync(path.join(__dirname,'..','dist',f),'utf8');
  const a=s.indexOf('function canRideWith'),b=s.indexOf('const STRAND_LINE',a);assert(a>0&&b>a,f+': guard present');
  const make=new Function('ownedGear','oldRentalPieces',s.slice(a,b)+';return wouldStrand');
  const with_=(ids,old=[])=>make(()=>ids.map(id=>({id})),()=>old);
  const set=['board','boots','bindings'];
  assert(with_(set)('boots'),f+': last boots kept');
  assert(!with_([...set,'splitboard'])('board'),f+': spare board can go');
  assert(!with_(set)('helmet'),f+': other gear can go');
  assert(with_(set)('board','helmet'),f+': trade cannot strand');
  assert(!with_(set)('board','splitboard'),f+': board for board is fine');
  assert(!with_(set)('board','bundle'),f+': trading into skis is fine');
  assert(with_([...set,'skis','loanerboots'],['skis','loanerboots'])('boots'),f+': unreturned rentals do not count');
  assert(!with_(['helmet'])('helmet'),f+': already without a ride, sales still work');
  assert(s.includes('if(credit&&wouldStrand(it.id))'),f+': sale guard');
  assert(s.includes('if(trade&&wouldStrand(trade.id,it.id))'),f+': trade guard');
}
console.log('PASS the shop never takes the last way to ride');
