import {construction,ink} from '../ebb/harbour-house.js';
import {frame} from '../ebb/festival-joinery.js';

const {PI,sin,cos}=Math;
export const wheelPin=[-58.243,-1.117,3.358];
const rim=(a,r,z)=>[r*cos(a),r*sin(a),z];
const timber='714731',tar='282424',copper='ae7741';

// The original path is only six metres wide. The open orchard and western
// slip follow three consecutive edges of the court, all closed by the same
// encounter. Lay each span along those actual edges, outside the fight.
export function millCables(b,room,west){
 const {beam}=construction(b);
 const edge=x=>room.bounds.find((p,i)=>p.x>=x&&room.edge[(i+1)%room.edge.length].x<=x&&p.ny<0);
 const pin=(x,h)=>{
  const p=edge(x);
  return [x,h,p.y-((x-p.x)*p.nx+.091)/p.ny];
 };
 const joins=west?[-52.31,-49,-44.38,-40,-35.41]:[-44.38,-40,-35.41];
 for(const [i,x] of joins.entries()){
  beam(pin(x,-.14),pin(x,.762),.143,.193,tar);
  beam(pin(x,.71),pin(x,.844),.215,.204,copper);
  if(!i)continue;
  const u=joins[i-1];
  const at=t=>pin(u+(x-u)*t,.718-(x-u)*.243*t*(1-t));
  for(let j=0;j<8;j++){
   beam(at(j/8),at((j+1)/8),.12,.131,'c89552',.137);
   if(j===3||j===7)beam(at((j+.65)/8),at((j+.986)/8),.139,.167,'754327');
  }
  beam(pin(u,.143),pin(x,.143),.123,.144,'634128');
 }
}

// The tide wheel turns below the western storage loft. Its outer scoops
// enter the same water as the quay foundation. Both cheeks clear the
// walking edge even at the horizontal point of the turn.
export function millWheel(b){
 const {beam,face}=construction(b);
 for(let j=0;j<14;j++){
  const a=j*PI/7,q=(j+1)*PI/7;
  for(const k of [-1,1]){
   const z=k*.539;
   beam(rim(a,2.693,z),rim(q,2.693,z),.224,.263,'573622');
   beam(rim(a,2.493,z),rim(q,2.493,z),.167,.184,'352d29');
   if(j%2)beam(rim(a,.205,z*.82),rim(a,2.71,z),.173,.248,timber);
  }
  const blade=(k,r)=>rim(a-(r-2.56)*.114,r,k*.692);
  face([blade(1,2.61),blade(1,3.451),blade(-1,3.451),blade(-1,2.61)],j%3?'674736':'77513b');
  beam(blade(1,3.44),blade(-1,3.44),.131,.128,'42342d');
  beam(blade(1,2.648),blade(-1,2.648),.18,.127,'775539');
  beam(rim(a,.47,.638),rim(q,.47,.638),.271,.177,copper);
 }
 beam([0,0,-1.71],[0,0,.912],.61,.61,timber);
}

export function pressHouse(b){
 const {beam,face,bay,roof}=construction(b);
 const at=frame(-51.62,0,1.262,-.042);
 // One low, long roof ends above the screw instead of a separate tower.
 // Over the working passage both sides are stripped back to the truss.
 roof(at,10.21,2.098,4.61,1.342,{wing:.631,run:.61,lift:.156,swatch:ink,cap:'52382b'});
 const wet=(p,h)=>at(p,h,.541);
 for(const u of [-5.1,-3.71,2.912,5.09]){
  const west=u<0,x=west?u:Math.min(5,u);
  beam(wet(x,west?-5.32:.16),wet(x,4.43),.328,.408,west?'40342e':timber);
  beam(wet(x,.128),wet(x,.394),.41,.496,tar);
  beam(wet(x,3.99),wet(x,4.37),.482,.617,'7c4a2d');
  beam(at(x,4.27,-.851),at(x,4.27,1.941),.297,.327,timber);
  beam(wet(x,3.22),at(x,4.29,1.391),.196,.207,'5c3721');
 }
 beam(at(-5.523,4.42,1.056),at(5.552,4.42,1.056),.41,.39,'482f23');
 beam(at(-5.552,4.61,1.461),at(5.569,4.61,1.461),.24,.234,'a16b3c');
 beam(wet(-3.71,2.354),wet(-1.482,4.348),.321,.324,'603722');
 beam(wet(2.912,2.971),wet(1.676,4.291),.241,.264,'603722');
 // The water-bearing side is enclosed. The upper row of slats is the
 // source of the band of honey light falling on the working passage.
 bay(at,-4.398,.554,.37,2.07,1.314,'closed');
 bay(at,-4.398,.554,2.178,3.983,1.314,'lit');
 for(const u of [-5.102,-3.694]){
  const o=(h,z)=>at(u,h,z);
  face([o(-4.761,-1.074),o(4.24,-1.074),o(4.24,.559),o(-4.761,.559)],'352d2a');
  beam(o(-.771,-1.04),o(4.353,-1.04),.292,.39,tar);
  beam(o(-.28,.584),o(-.28,-1.179),.242,.363,'232928');
 }
 const [x,h,z]=wheelPin;
 // Mortised outer bearing and a pair of braces running back to the loft.
 beam([x,-5.34,z-1],[x,2.477,z-1],.394,.496,tar);
 beam([x-.68,h,z-1],[x+.84,h,z-1],.437,.923,'564133');
 beam([x,h,z-1],wet(-5.1,2.941),.264,.271,'6b4433');
 beam([x,2.283,z-1],at(-5.241,4.39,1.067),.331,.34,'5b382a');
 beam([x,2.319,z-1],wet(-3.816,2.364),.379,.306,timber);
}
