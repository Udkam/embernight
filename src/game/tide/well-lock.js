import {beam} from './upper-craft.js';
import {lockWater,tideBeat,spillSite,hullWidth} from './well-boat.js';

const {sin,cos,PI,max,min}=Math;
const iron='273734',copper='a87342',oak='50392e',gold='c99454',wax='bb9568';
const water='224343',foam='91b89c';

function lockFrame(b){
 // Left of the pivot is a lock, not an extension of the corridor.
 // Both sides fall below low water, with the upper iron left exposed.
 const lip=[[-6.439,35.143],[-6.439,30.836],[-.273,30.836],[-.273,35.143]];
 for(let i=0;i<3;i++){
  const a=lip[i],q=lip[i+1];
  b.side(a,q,-4.83,-1.918,'1d3233');
  b.side(a,q,-1.918,-1.734,'4b6053');
  b.side(a,q,-1.734,-.487,'464c40');
  b.side(a,q,-.487,-.337,'775b42');
  b.line(a,q,.218,-.334,iron);
 }
 // Tide gauge on the guide timber; the water itself hides the marks.
 for(const x of [-6.081,-2.493]){
  beam(b,[x,-4.011,30.866],[x,-.233,30.866],.161,oak,.146,6);
  beam(b,[x,-.636,30.866],[x,-.439,30.866],.169,copper,.169,6);
  for(let i=0;i<8;i++){
   const h=-.838-i*.224;
   beam(b,[x-.129,h,31.016],[x+(i%2?.003:.128),h,31.016],.022,wax,.021,4);
  }
 }
 const x=-3.181,z=35.013;
 beam(b,[x,-1.213,z],[x,.275,z],.136,oak,.105,6);
 beam(b,[x-.185,.211,z],[x+.185,.211,z],.119,copper,.121,8);
 for(const j of [-1,1]){
  beam(b,[x+.153*j,.211,z],[x+.208*j,.211,z],.168,iron,.166,8);
 }
 // The pill case sits on the grooves of an old ratchet, not on a free
 // pedestal. One line returns to the crank; the other leaves with it.
 beam(b,[-3.422,.476,37.64],[-3.283,.124,36.586],.063,wax);
 beam(b,[-3.461,.074,36.589],[-2.276,.074,36.589],.088,iron,.076,6);
 for(const x of [-3.298,-2.481]){
  beam(b,[x,.052,36.536],[x,.059,35.213],.061,gold,.061,6);
 }
}

function cleat(b){
 const x=.921*hullWidth,z=.891;
 beam(b,[x,.161,z],[x,.824,z],.076,oak,.089,6);
 beam(b,[x-.21,.803,z],[x+.21,.803,z],.063,copper,.064,6);
 for(let i=0;i<3;i++)beam(b,[x,.637+.046*i,z],[x,.675+.046*i,z],.106,wax,.106,8);
}

function basin(b){
 b.cap([[-6.433,30.84],[-.289,30.84],[-.289,35.1],[-6.433,35.1]],0,water);
 // Slips of reflected ochre planking and broken window light. The sheet
 // rises with the same hydraulic pose as the hull and never covers a foot.
 for(let i=0;i<34;i++){
  const z=30.91+i*.123;
  const x=-6.23+(i*3.456)%4.789;
  const l=.426+.347*sin(i*2.311);
  b.cap([[x,z],[x+l,z+.043],[x+l*.846,z+.085],[x-.158,z+.064]],
   .004,i%5===0?'756246':i%3===0?'385957':'274e4c',.023);
 }
 for(const x of [-6.371,-.372])b.line([x,30.869],[x,35.008],.089,.011,'576f62');
}

function wake(b){
 for(let i=0;i<12;i++){
  const x=cos(i*1.813)*1.857,z=sin(i*1.813)*1.146;
  b.cap([[x-.212,z-.046],[x+.042,z-.043],[x+.428,z+.033],[x-.014,z+.075]],
   .018,i%3?'527469':foam,i%3?.021:.052);
 }
}

function brokenWater(b){
 for(let i=0;i<14;i++){
  const a=i*2.838;
  const p=(r,h,w=0)=>[cos(a+w)*r,h,sin(a+w)*r];
  const h=.432+.319*cos(i*8.523);
  b.facet([p(.136,.018,-.328),p(.315,.057,.164),p(.517,h,.121),p(.339,h*.72,-.164)],
   i%2?foam:'648f7c',true,.041);
  beam(b,p(.479,h+.102),p(.612,h+.184),.047,'b7ceaa',.015,4);
 }
}

function floatingLabel(b){
 const paper=[[-.17,-.061,-.302],[.172,-.022,-.302],[.154,.016,.209],[-.154,.012,.191]];
 b.facet(paper,'ddd2a6',true);
 b.facet([paper[2],paper[3],[-.139,.09,.337],[.16,.075,.332]],'d2c598',true);
 b.ring([0,.161],.072,.072,.024,'974431',7);
 b.line([-.1,.058],[.1,.058],.041,.021,iron);
 b.line([-.083,-.021],[.068,-.021],.031,.014,iron);
}

function footShadow(b){
 const rim=Array.from({length:14},(_,i)=>[.417*cos(PI*i/7),.301*sin(PI*i/7)]);
 b.cap(rim,0,'171810');
}

export function mountLock(piece,parts,mat,light){
 const gate=piece('WellLock',lockFrame,mat);
 const tie=piece('BargeCleat',cleat,mat);
 const surface=piece('WellWater',basin,mat);
 const lift=piece('BargeWake',wake,mat);
 const spill=piece('CrockSpill',brokenWater,mat);
 const note=piece('LooseDose',floatingLabel,mat);
 const landing=[parts.Child0,parts.Child1].map((child,i)=>{
  const shade=light.material();shade.transparent=true;shade.depthWrite=false;
  const draw=piece('LandingShadow'+i,footShadow,shade);
  return show=>{
   const boat=parts.Barge;
   const z=boat.position.z+child.position.z;
   const mark=draw(show&&z>35.01);
   if(!mark?.visible)return;
   const flight=max(0,child.position.y+boat.position.y-.052);
   mark.position.set(boat.position.x+child.position.x+.026,.057,z+.055);
   mark.scale.setScalar(1-.291*flight);
   shade.uniforms.fade.value=.686-.425*flight;
  };
 });
 let socket=false;
 return (s,f,live)=>{
  gate(live);
  const knot=tie(live&&parts.Hull.visible);
  if(knot&&!socket){parts.Barge.add(knot);socket=true;}
  const level=surface(live);
  const n=live?tideBeat(s.tide):0;
  const ring=lift(live&&parts.Hull.visible&&!f.reduced&&n<350);
  const impact=spill(live&&!f.reduced&&n>=257&&n<314);
  const seal=note(live&&!f.reduced&&n>=270&&n<=407);
  for(const shadow of landing)shadow(live&&parts.Hull.visible&&n>284&&!s.tide.atFair);
  if(!live)return;
  const h=lockWater(n);
  level.position.y=h;
  if(ring?.visible){
   const a=min(1,n/269),fade=max(0,(n-269)/81);
   ring.position.set(parts.Barge.position.x,h+.014-.032*fade,parts.Barge.position.z);
   ring.scale.set(1.013+.111*sin(PI*a),1,1+.176*sin(PI*a)+.047*sin(s.now*3.41));
  }
  if(impact?.visible){
   const a=(n-257)/57,r=.763+.719*a;
   impact.position.set(spillSite.x,h+.033-.128*a**3,spillSite.z-.231);
   impact.scale.set(r,min(1,.472+3.721*a)*(1-a*a),r);
  }
  if(seal?.visible){
   const a=(n-270)/137;
   seal.position.set(spillSite.x+.166*sin(a*PI),h+.046-.193*a**7,spillSite.z-.643-.963*a);
   seal.rotation.y=.217+1.457*a;
  }
 };
}
