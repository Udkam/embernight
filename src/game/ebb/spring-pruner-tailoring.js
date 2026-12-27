import {carving,curve,tau} from './pruner-carving.js';
export {tailorSpringPruner} from './spring-pruner-tailoring-finish.js';

const {sin,cos,PI,abs}=Math;
export const indigo=[0x193242,0x254456,0x325666,0x294c5b,0x23424d];
export const bronze=[0x60312a,0x945236,0xbd7950,0xda9963,0x965438,0x542e27];
const seam=0xa88858;

// Work in PrunerHem space. The body turns above this seam, so bury
// the gathering in the sash and leave one continuous shadow behind
// both legs. The front opening broadens from the hip to the knee.
function underskirt(b){
 const cuts=[0,.036,.08,.141,.205,.295,.373,.447,.53,.596,.672,.732,
  .795,.847,.89,.917,.949,.974,1,.998,.979,.924,.773];
 b.fabric(cuts.length-1,49,(_,u,i)=>{
  const t=cuts[i],turn=i>18,lip=i===17||i===18;
  const a=PI+(1-2*u)*(PI-.063-.53*t*t)+.067*sin(4*t-.7);
  const back=(1-cos(a))*.5,depth=.563+.409*back+.041*sin(3*a+.36);
  const wave=6*a+2.31*t+.31*sin(8*a+.9);
  const gain=t*(2-t),flute=.029*cos(wave)+.011*cos(2*wave-.61)+.01*sin(9*a+t);
  const radius=gain*(.378+flute)-(turn ? .025 : 0);
  const x=(.117+radius)*sin(a)-.047*t*t;
  const z=(.086+radius*(.616+.131*back))*cos(a)-.069*t*t;
  const y=-.008-t*depth+.024*t*sin(wave)+.032*t*sin(a-.31);
  const dye=turn?0x122332:lip?seam:indigo[1];
  const light=.71+.18*gain+.19*cos(wave)+.08*sin(2*wave+.38);
  return [x,y,z,dye,turn?.57:lip?.77:light,lip?.41:.77];
 });
}

// A folded shell encloses the two faces of each hanging leaf. The shell
// turns around a wide leading edge, with its inner face in deeper shade.
// Angle at the belt, half-width, length, turn, stand-off, cloth dye.
const leaves=[
 [3.08,.801,.902,.241,.023,0x294c5b],
 [-1.914,.782,.817,-.141,.054,0x396676],
 [1.772,.852,.841,.295,.057,0x315767],
 [-.823,.742,.667,-.135,.076,0x3b646b],
 [.51,.917,.72,-.454,.093,0x507b79]
];
function overleaf(b,[start,span,length,turn,lift,dye],k){
 b.fabric(25,28,(t,u,i,j)=>{
  const a=tau*u,v=cos(a),face=sin(a);
  const sway=.107*sin(3.78*t+k)-.045*sin(k*2.29);
  const opening=.783+.201*sin(t*PI)-.043*t;
  const angle=start+sway+turn*t+v*span*opening;
  const bend=t*(1.859-.859*t),arch=.098*t+.048*sin(PI*t);
  const flute=cos(7.23*v+1.711*t+.55*k);
  const rib=.041*flute+.017*cos(12.7*v+2*t-.34*k);
  const thickness=.0005+.027*(1-t**9);
  const depth=bend*(lift+rib+.018*sin(5.3*t+v))+.146*arch+thickness*face;
  const x=sin(angle)*(.119+.381*bend+depth)-.035*t*t;
  const z=cos(angle)*(.09+.27*bend+depth)-.052*t*t;
  // One diagonal overlap leads from the left hip to the forward knee.
  // Shorter, uneven hems expose the ankles as the wearer turns away.
  const bias=k===4?.148:k===3?-.061:k===1?-.105:.068;
  const scallop=.096*v*v+bias*t*v+.024*sin(k*2.31+v*3.63);
  const y=-.013-t*(length-scallop)+.024*t*flute+.012*sin(a)*t**5;
  const piping=i===24||j===1||j===13;
  const hem=i>=23||j===0||j===14;
  const underside=face<0;
  const line=abs(v)<.01&&i>7&&i<23;
  const facing=i===22||j===2||j===12;
  const colour=underside?indigo[1]:piping?0xa99768:hem||facing?0x253b42:line?0x618b81:dye;
  const light=.673+.198*t+.207*flute+.08*sin(11.73*t+v*4.8+k);
  return [x,y,z,colour,underside?.68:piping?.82:light,piping?.39:line?.53:.73];
 });
}

export function springTrain(){
 const b=carving();
 underskirt(b);
 leaves.forEach((leaf,i)=>overleaf(b,leaf,i));
 return b.finish();
}

// The stiff red bract sweeps up and back. A second, longer indigo
// leaf peeks out under it and turns down on the flower-bearing side.
export function springShoulder(s){
 const b=carving();
 b.stem(curve([[-s*.044,-.024,-.111,.043],[-s*.029,.022,-.055,.054],
  [-s*.018,.024,.027,.05],[s*.009,.008,.063,.029]]),indigo,10);
 const cuts=[0,.062,.165,.277,.385,.505,.658,.73,.81,.858,.876,.896,.949,1];
 // Pack two rows either side of the midrib and each rolled margin.
 const arcs=[0,.091,.35,.836,1.118,1.375,1.49,1.57,1.691,2.236,2.716,
  3.122,3.74,4.34,4.678,4.765,4.94,5.29,5.66,5.96,6.192];
 function plate(t,a,k){
  const dome=.026+sin(PI*t)**.793,side=sin(a),rise=cos(a);
  const ridge=Math.max(0,1-abs(side)*3)*Math.max(0,rise);
  const fold=cos(8*side+2.4*t+.65*k);
  // Shear the whole section together, so a tight crease near the
  // upturned point never folds an outer ring through its neighbour.
  const depth=(.174+.014*k)*side*dome;
  const x=-.124+(.449+.035*k-.018*s)*t-.35*depth;
  const lining=k?.024+.014*rise+.023*ridge:.012*Math.min(0,rise);
  const y=.013+(.03+.027*s)*t+(.056-lining)*dome-.076*k+
   (.037*rise+.037*ridge+.008*fold-.124*side+.033*side**4)*dome+
   (.121-.112*k)*t**3+.034*sin(PI*t*2+.3*s)*t;
  const z=depth+.104-(.239-.09*k)*t-.03*t**3;
  return [s*x,y,z];
 }
 for(const k of [1,0]){
  b.fabric(13,21,(_,u,i,j)=>{
   const col=s>0?j:(21-j)%21,a=arcs[col],t=cuts[i];
   const back=cos(a)<0,lip=col===7||col===14;
   const rib=!col&&t>.16&&t<.86,tie=i===10&&!back;
   const gilt=!k&&(lip||tie||rib);
   const shadow=col===6||col===15||i===9;
   const colour=k?(lip||rib?0x648682:back?0x102331:0x365764):
    gilt?(rib?0xbb7747:0xd6ad6f):shadow?0x4b2332:back?0x341e30:
    col===1||col===20?0xbf6040:sin(a)<-.29?0x713342:0x984134;
   const light=.65+.183*cos(a)+.24*t+.134*cos(8*sin(a)+2.4*t+.65*k);
   return [...plate(t,a,k),colour,gilt?.89:light,gilt?.34:k?.72:.51];
  },true);
 }
 // Seat the pin on a real plate vertex, outside the rising collar.
 const [x,y,z]=plate(cuts[6],arcs[3],0);
 const stud=(h,r)=>[x+s*.366*h,y+.718*h,z+.592*h,.9*r];
 b.stem([stud(-.023,.049),stud(.003,.055),stud(.012,.052),stud(.016,.043)],bronze,16,.36);
 b.stem([stud(.011,.038),stud(.018,.033),stud(.022,.026)],indigo,14,.47);
 b.stem([stud(.017,.024),stud(.031,.018),stud(.036,.009)],[0xab6335,0xe6bc77,0xeec987,0xac733c],10,.31);
 return b.finish();
}
