import {carving,curve,gold,jade,copper,tau} from './pruner-carving.js';
import {springTrain,springShoulder,indigo,bronze} from './spring-pruner-tailoring.js';
import {Vector3} from '../../vendor/three.min.js';
const {sin,cos,PI,abs}=Math;
const leafEdge=[-1,-.978,-.948,-.87,-.656,-.382,-.058,0,.058,.346,.661,.87,.952,.978,1];
const green=[0x082e2c,0x103f30,0x124034,0x183c32,0x1e4735,0x134639];
const rose=[0x682136,0x7d2442,0x892f4b,0x982448,0x641834,0x98284b,0x571633];
const greenTip=[0x7d9d38,0xacaf3a,0x52803b,0x607b33,0x989731,0xc2b841];

function fade(from,to,t){
 let hue=0;
 for(const shift of [0,8,16]){
  const a=(from>>shift)&255,b=(to>>shift)&255;
  hue|=Math.round(a+(b-a)*t)<<shift;
 }
 return hue;
}

// Bend rows of the cloth away from the midrib. Each vein shares the
// blade's indices all the way out to the edge, even on a curled tip.
const bladeCuts=[0,.056,.14,.203,.214,.225,.308,.392,.403,.414,.499,.572,.583,.594,.71,.813,.906,.961,1];
const pleatCuts=[0,.083,.182,.263,.278,.293,.391,.513,.528,.543,.696,.84,.93,1];
function brocade(b,surface,k,pink=false,short=false,spring=false){
 const cuts=short?pleatCuts:bladeCuts;
 const base=pink?rose[k%rose.length]:green[k%green.length];
 const tip=pink?(k%2?0xed6381:0xba3453):greenTip[k%greenTip.length];
 b.fabric(cuts.length-1,leafEdge.length-1,(_,u,i,j)=>{
  const v=leafEdge[j],a=abs(v),s=cuts[i];
  const t=s+.196*sin(PI*s)*a*(1+.155*v+.104*sin(7*s+k));
  const vein=i===4||i===8||(!short&&i===12);
  const edge=a>.96,mid=v===0;
  const shade=.56+.54*t+.067*sin(k*2.73)+.127*sin(t*21-v*6)+.086*cos(v*29-t*7);
  if(spring)return [...surface(t,v),edge?0xa78155:mid?0x73978e:0x426774,shade,edge?.38:.7];
  const fabric=fade(base,tip,.72*t**1.29+.28*a**4);
  let dye=vein?fade(fabric,pink?0xf09c69:0xdcc260,.51*(1-a)):fabric;
  if(mid)dye=fade(base,pink?0xffcc7c:0xffdc63,.58+.39*t);
  if(edge)dye=fade(0xba7029,0xffdd75,.17+.79*t);
  return [...surface(t,v),dye,edge?.94:mid?.82:shade,edge?.28:mid?.45:.74,edge?.093:0];
 });
}

// Each leaf has its own cubic centreline in XZ. The first course hangs
// behind the legs. Long side blades split around the knees. The last
// course folds across the body from the sash in the wind's direction.
// Rows give length, half width, surface angle, twist and four XZ points.
const panels=[
 [1.18,.17,3.18,-.39, -.04,-.061,-.05,-.264, .131,-.362,-.154,-.495],
 [1.08,.156,2.58,.21, .08,-.068,.169,-.28,.437,-.298,.412,-.423],
 [1.13,.159,-2.49,-.46,-.093,-.044,-.206,-.299,-.428,-.272,-.523,-.446],
 [.98,.171,-1.89,.37,-.09,-.05,-.374,-.201,-.43,-.184,-.618,-.327],
 [1.01,.128,1.97,-.37,.091,-.021,.267,-.169,.51,-.192,.542,-.297],
 [1.138,.145,-1.21,-.37,-.087,.022,-.332,.102,-.585,.005,-.458,-.253],
 [1.014,.158,1.12,.47,.076,.044,.302,.171,.489,.231,.474,-.095],
 [.954,.14,-.59,-.27,-.033,.074,-.159,.218,-.373,.192,-.375,.235],
 [.82,.14,.65,.52,.036,.071,.165,.313,.36,.263,.439,.154],
 [.942,.153,.12,.34,-.044,.073,-.006,.26,.241,.321,.082,.308],
 [.879,.179,-2.81,.249,-.051,-.065,-.085,-.352,-.246,-.374,-.444,-.501],
 [.824,.202,2.96,-.53,.029,-.081,-.04,-.389,.262,-.449,.32,-.391],
 [.726,.141,2.14,.381,.103,-.013,.27,-.231,.339,-.358,.541,-.311],
 [.86,.138,-1.6,.694,-.109,.006,-.329,-.004,-.493,.087,-.608,.014],
 [.718,.134,1.04,-.48,.072,.055,.254,.219,.274,.352,.509,.265],
 [.681,.181,-.19,-.23,.047,.095,.059,.368,-.238,.392,-.31,.393],
 [.482,.13,-2.98,.243,-.003,-.102,-.163,-.287,-.131,-.397,-.337,-.453],
 [.378,.109,-.913,-.442,-.043,.088,-.096,.252,-.309,.292,-.438,.21],
 [.35,.092,.482,.314,.047,.087,.146,.313,.092,.363,.31,.411]
];
export function mantle(spring=false){
 if(spring)return springTrain();
 const b=carving();
 for(const [k,[length,width,a,twist,x0,z0,x1,z1,x2,z2,x3,z3]] of panels.entries()){
  const surface=(t,v)=>{
   const w=.008+sin(t*PI)**.795,f=1-t;
   const spline=(p,q,r,l)=>f*f*f*p+3*f*t*(f*q+t*r)+t*t*t*l;
   const dir=a+twist*t+.23*sin(4*t+1.36*k)+.35*t**4*sin(k*5.2);
   const across=w*v*width*(1+.16*v*sin(k*3.48+t*3.74));
   const lip=(.024+.013*cos(6*t+k+v))*v**8;
   const bow=.041*(1-v*v)+.009*(1-abs(v))**9+.008*sin(13*t+3*v+k);
   const curl=w*(lip+bow)+.048*t**6;
   return [spline(x0,x1,x2,x3)+cos(dir)*across+sin(dir)*curl,
    -.005-length*t+.042*w*v*sin(k*4.19+t*2)+.01*w*v*v,
    spline(z0,z1,z2,z3)-sin(dir)*across+cos(dir)*curl];
  };
  brocade(b,surface,k,false,length<.5);
 }
 return b.finish();
}

export function robe(spring=false){
 const b=carving();
 const silk=spring?indigo:jade,cord=spring?bronze:copper;
 const cut=[[0,.125,0,.078,.056],[0,.214,0,.152,.108],[0,.345,-.012,.128,.102],
  [0,.456,-.011,.1,.081],[.006,.543,-.008,.115,.094],[.009,.657,.013,.167,.117],
  [.006,.727,.01,.204,.103],[.005,.781,.012,.161,.093],[0,.867,.012,.077,.068],
  [0,.925,.018,.077,.069]];
 if(spring)for(const p of cut){
  p[3]*=p[1]>.8?1.17:1.29;
  p[4]*=1.21;
 }
 b.form(cut,silk,24,.043);
 for(const s of [-1,1]){
  // The folded layers cross above the sash, following a real rib cage.
  const lapel=(t,v)=>{
   const w=.003+sin(t*PI)**.776;
   return [s*(.167-.239*t+.068*v*w)*(spring?1.29:1),.79+.013*s-(.344+.013*s)*t-.031*v*w,
    (spring?.102:.072)+.091*w+.022*s*w+.015*(1-v*v)*w-.021*v*w*(1-1.58*t)+.006*t];
  };
  brocade(b,lapel,s+4,false,true,spring);
  // Tack the tree into the shoulder yoke with red woven ties and studs.
  b.stem(curve([[s*.196,.718,-.03,.059],[s*.165,.695,-.096,.043],
   [s*.135,.61,-.143,.041],[s*.109,.562,-.118,.028]],3),[0x422313,0x925528,0x542815,0x3c2014],10);
  for(const t of [0,.069]){
   b.stem([[s*(.161-t*.454),.686-t,-.113-t*.59,.019],
    [s*(.161-t*.454),.686-t,-.154-t*.59,.021],
    [s*(.161-t*.454),.686-t,-.16-t*.59,.012]],gold,9,.27);
  }
  b.stem(curve([[s*.134,.598,-.124,.012],[s*.105,.647,-.188,.015],
   [-s*.036,.652,-.212,.016],[-s*.213,.758,-.109,.009]],3),cord,7);
  b.stem(curve([[s*.096,.466,-.068,.016],[s*.061,.52,-.128,.012],
   [-s*.045,.621,-.182,.011],[-s*.152,.686,-.156,.014]],3),cord,7);
 }
 // High folded wrap, dipped in front to let the jade mask show.
 for(const s of [-1,1]){
  const collar=(t,v)=>{
   const a=-1.21+t*4.064,w=v*.096*(.411+.589*sin(PI*t)**.61);
   const r=(spring?.187:.155)+.085*v+.019*sin(2*a+.41*s);
   return [s*r*cos(a),(spring?.709:.728)+.16*t+w+.044*sin(t*2*PI)+.022*s*cos(a),.02+r*sin(a)*.865];
  };
  const hem=[0,.14,.32,.46,.57,.69,.84,.948,.98,1];
  b.fabric(25,hem.length-1,(t,v,i,j)=>[...collar(t,hem[j]),j>=8?(spring?0xc49a65:0xe7ad49):silk[(j+1)%5],.56+.44*v]);
 }
 // A bias-cut overlap fills the V between the upper collar and lapels.
 b.fabric(16,8,(t,u,i,j)=>{
  const a=2*t-1,w=1-a*a;
  return [.173*a,.758+.024*a+w*(.131*u-.079),.057+.101*w-.008*u+.017*sin(u*PI),
   j===7?0x456848:silk[(j+1)%5],.69+.12*cos(11*u+6*t)];
 });
 // A broad sash backs three thinner overlapping silk ties.
 b.form([[0,.409,0,.128,.108],[0,.425,0,.122,.106],[0,.493,0,.119,.102],
  [0,.502,0,.117,.095]],[0x551718,0x721f12,0x651416],24,.012);
 for(let k=0;k<3;k++){
  b.fabric(6,32,(t,u,i)=>{
   const a=-u*tau,r=(spring?.157:.122)+.012*sin(PI*t)+.004*cos(a*2+.37*k);
   return [r*cos(a),.411+.026*k+.035*t+.012*sin(a+k*2.472)+.01*cos(a),
    .86*r*sin(a),cord[i%6],.61+.64*sin(PI*t),.51];
  },true);
 }
 b.stem(curve([[-.117,.483,.019,.011],[-.121,.466,.059,.017],[-.113,.434,.073,.023],
  [-.124,.402,.089,.015],[-.166,.367,.149,.005]]),copper,8);
 return b.finish();
}

export function shoulder(s,spring=false){
 if(spring)return springShoulder(s);
 const b=carving();
 // A leather strap runs from the back of the yoke to a turned brooch.
 // The back plate sits inside the shoulder. Only the full rim, recessed
 // enamel and amber stone project in front of the leaf.
 b.stem(curve([[-s*.044,-.024,-.111,.036],[-s*.029,.018,-.055,.043],
  [-s*.018,.012,.027,.034],[s*.009,-.005,.052,.024]]),jade,10);
 for(let k=0;k<3;k++){
  const blade=(t,v)=>{
   const w=.006+sin(PI*t)**.944;
   const x=-.052+(.372-.063*k+.023*s)*t+.033*v*w;
   const y=-.049+t*(.246-.158*k+.029*s)+.027*w-(.128-.017*k)*v*w;
   const z=.121-.164*t+(.086-k*.014)*w*v+(.062-.024*k)*w+.037*w*(1-v*v);
   return [s*x,y+.04*w*(1-v*v)+.028*w*v**8-.016*k,z];
  };
  brocade(b,blade,k+3,k<2,true);
  if(!k){
   const at=(t,v)=>new Vector3(...blade(t,v));
   const p=at(.261,.484);
   const n=at(.261,.485).sub(p).cross(at(.262,.484).sub(p)).normalize().multiplyScalar(s);
   const stud=(h,r)=>[...p.clone().addScaledVector(n,h).toArray(),r];
   b.stem([stud(-.019,.032),stud(.004,.036),stud(.009,.034),stud(.013,.029)],gold,16,.29);
   b.stem([stud(.008,.026),stud(.015,.024),stud(.017,.018)],jade,14,.47);
   b.stem([stud(.013,.017),stud(.022,.012),stud(.026,.006)],gold,10,.26,.14);
  }
 }
 return b.finish();
}

// Unit-length arm sections. +Y runs from the proximal to the distal
// joint. +Z is the side pulled down by gravity and the stroke.
export function sleeve(lower,spring=false){
 const b=carving();
 const silk=spring?indigo:jade;
 // The last rows turn back into the bell to form a lined, rolled hem.
 // Bias the fold along the forearm to leave the palm clear when bent.
 const cuts=lower?[0,.103,.18,.246,.342,.413,.524,.539,.555,.642,.72,.805,.877,.91,.927,.947,.974,.995,1,.986,.932,.68]
  :[0,.082,.169,.236,.314,.377,.481,.534,.659,.742,.806,.846,.86,.875,.919,.963,.993,1];
 b.fabric(cuts.length-1,24,(_,u,i,j)=>{
  const a=tau*u,q=cuts[i],twist=5*a+3.33*q;
  const t=q+(lower?.169:.051)*sin(PI*q)*sin(2*a+.52);
  const fold=.057*sin(twist)+.028*sin(9*a-5*t)+.045*sin(18*t+3*a)*sin(PI*t);
  const w=lower?.05+.019*sin(.72*PI*t)+.051*t**2:.079+.009*cos(t*3.1*PI)-.006*t;
  const seam=lower&&i>18;
  const turn=lower?(seam?.008:i===18?.004:0):Math.max(0,t-.938)*.641;
  const r=w*(1+fold)*(spring?1.31:1)-turn;
  const drop=lower?t*t*(.075+.034*sin(a)):.009*t;
  const v=t*(lower?.929:1.107)-.05+.038*sin(PI*t)*cos(twist)-(lower?.124*t*t*sin(a):0);
  const edge=lower&&[14,17,18,19].includes(i);
  const thread=lower?i===7:i===12;
  const dye=edge?(spring?0xcfaa72:0xfbc46c):thread?(spring?0x64a295:0xe3ad47):seam?0x0c2626:silk[(j+2)%5];
  const shade=edge?.986:thread?.75:seam?.48:.911+.19*cos(twist)+.174*sin(16*t+3*a)+fold*3.21;
  return [r*cos(a),v,r*sin(a)+drop,dye,shade,edge||thread?.31:.72,edge?.094:0];
 },true);
 if(lower){
  const wrist=spring?1.21:1;
  b.form([[0,.128,0,.051,.052],[0,.7,0,.04*wrist,.041*wrist],[0,.97,0,.041*wrist,.039*wrist],
   [0,1.03,0,.033*wrist,.033*wrist]],silk,14,.032,2);
  b.stem([[0,.925,0,.042*wrist],[0,.947,0,.049*wrist],[0,.991,0,.047*wrist]],spring?bronze:gold,14,.31);
 }else{
  b.form([[0,.738,0,.042,.044],[0,.963,0,.063,.057],[0,1.046,0,.061,.059],
   [0,1.138,0,.038,.033],[0,1.165,0,.003,.004]],silk,14,.009);
 }
 return b.finish();
}
