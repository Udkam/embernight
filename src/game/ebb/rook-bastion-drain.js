import {carpentry,frame} from './festival-joinery.js';
import {casing} from './mill-hull.js';
import {rookInvert} from './rook-bastion-way.js';
import {rookRackIndices,toothHalf,toothX} from './rook-ratchet.js';

const {abs}=Math;
const toe=214.48,oak='684934',dark='332821',brass='ac8049',steel='354843';
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// Two old treadles below the drum move the actual four and three
// interleaved ranks on the opposite bank. Nothing swings onto the path.
export function pawlLoad(p,still=false){
 if(abs(p.y-89.6)>1.92||abs(p.x-218.54)>5.15||
  abs((p.floor||0)-rookInvert(p.y,p.x))>.05)return [0,0];
 const depth=smooth((1.92-abs(p.y-89.6))/.934);
 return [216.38,220.67].map(x=>{
  const k=depth*smooth((2.397-abs(p.x-x))/1.22);
  return still?+(k>.56):k;
 });
}

function bridgeFoot(b){
 const {beam,lathe}=carpentry(b);
 // The narrow gap in front of the breastwork is real water, including
 // at the two projecting heels of the old dry quay.
 const plan=[[213.37,85.38],[221.62,85.38],[223.43,85.51],[223.43,86.17],[222.62,86.54],
  [214.19,86.54],[213.37,86.19]];
 casing(b,plan,[[-1.67],[-.803,'274a49'],[-.478,'443930'],[.448,'42352b'],
  [.581,'7d5833'],[.894,'41352b']]);
 beam([213.6,1.07,85.91],[223.26,1.07,85.91],.71,.351,oak);
 beam([213.68,1.26,85.95],[223.21,1.26,85.95],.29,.057,'99714d');
 beam([213.93,-.024,86.998],[222.94,-.024,86.998],.131,.338,'36342b');
 for(const x of [213.95,222.94]){
  const p=frame(x,0,85.92);
  lathe(p,[[-1.65,.459],[-.214,.46,steel],[.069,.42,dark],
   [1.125,.392,oak],[1.244,.448,'493323'],[1.323,.409,brass]],8);
  beam(p(0,-.89,.72),p(0,.98,.327),.359,.281,oak);
  beam(p(0,-.063,.51),p(0,-.063,1.107),.298,.327,steel);
  beam(p(0,.975,.208),p(0,.975,.622),.422,.419,brass);
 }
 // The return works are keyed into the actual dry quay. The old
 // buttresses floated in the water, looking like stepping stones.
 const abutments=[
  [[211.91,84.78],[213.08,85.31],[213.72,85.31],[213.72,86.12],[213.17,86.12]],
  [[223.28,85.29],[224.68,85.28],[225.91,84.29],[225.91,85.42],[224.36,86.17],[223.28,86.17]],
 ];
 for(const outline of abutments){
  casing(b,outline,[[-1.58],[-.715,'254746'],[-.256,'453931'],[-.19,'735338']]);
 }
 beam([212.24,-.245,85.22],[213.62,.56,85.94],.262,.246,'745336');
 beam([223.21,.56,85.94],[225.36,-.207,85.18],.311,.28,'745336');
}
function pawls(b,beat){
 const {beam,face}=carpentry(b);
 const indices=rookRackIndices(beat);
 // Keep the actual lateral spacing. A metal tongue peeks out at each
 // end of a low wooden shoe. The overhanging cap hides the return run.
 for(const i of indices){
  const x=toe+toothX(i);
  beam([x,-1.09,86.55],[x,.32,86.55],toothHalf*1.75,.262,dark);
  beam([x,-.591,86.68],[x,.256,86.68],toothHalf*2,.291,beat===1?'956437':'63513a');
  beam([x,.087,86.793],[x,.262,86.793],toothHalf*1.65,.191,brass);
  // The same single and double punch as the working rack show
  // above the guide only when a treadle raises that rank.
  for(const dx of beat===1?[0]:[-.155,.155]){
   const r=beat===1?.147:.092,m=x+dx;
   face([[m-r,-.176,86.84],[m+r,-.176,86.84],
    [m+r*.72,.026,86.84],[m-r*.72,.026,86.84]],beat===1?'e4bb74':'c5cbb8',.092);
  }
 }
}

export function mountDrain(make){
 make('RookLowShoulder',bridgeFoot);
 const rows=[1,2].map(n=>make('RookPawlRank'+n,b=>pawls(b,n)));
 const pads=[216.38,220.67].map((x,i)=>make('RookTreadle'+(i+1),b=>{
  const {beam}=carpentry(b);
  const tread=frame(x,-.733,89.6);
  beam(tread(0,0,-.863),tread(0,0,.863),1.54,.061,'564130');
  for(const side of [-1,1])
   beam(tread(side*.636,.009,-.877),tread(side*.636,.009,.877),.128,.052,brass);
  for(const tooth of rookRackIndices(i+1)){
   const z=.194*(tooth-3);
   beam(tread(-.51,.031,z),tread(.51,.031,z),.097,.016,'372b22');
  }
 }));
 return (p,still)=>{
  const [first,second]=pawlLoad(p,still);
  rows[0].position.y=.476*first;
  rows[1].position.y=.476*second;
  pads[0].position.y=-.046*first;
  pads[1].position.y=-.046*second;
 };
}
