import {Group} from '../../vendor/three.min.js';
import {section} from '../tide/town-layout.js';
import {contourSkin} from '../terrain-skin.js';
import {stain,carpentry,frame} from './festival-joinery.js';
import {wickGround} from './wick-ground.js';
import {companyTimber,silkFinish} from './wick-screen.js';
import {shoulderDrain} from './wick-threshold.js';

// The straight freight passages have a circular join in the same place
// as byway(). A pair of tangent rectangles leaves a gap at the outside
// elbow and a double line on the inside, so take the actual union.
export function layDyeRun(b,rim,way){
 const jury=way.slug==='TintToJudges';
 const half=way.width*.5,bed={points:way.points.map(([x,z])=>[x,z,0,half])};
 const {face}=carpentry(rim);
 const xy=way.points.map(p=>p[0]),zy=way.points.map(p=>p[1]),extra=half+.39;
 const bounds=[Math.min(...xy)-extra,Math.max(...xy)+extra,Math.min(...zy)-extra,Math.max(...zy)+extra];
 const hull={facet(v,c,up,...rest){
  b.facet(v,c,up,...rest);
  if(up)return;
  const [a,d]=v,[x,,z]=a;
  if(jury?z> -28.48||z< -39.65:x<399.09||x>406.729)return;
  // The walking surface stops on the same strip as the character.
  // Put the darker, chamfered edge on the OUTSIDE of that strip.
  const end=([x,h,z],u,k)=>{
   const e=(p,q)=>section(bed,x+p,z+q).edge;
   const dx=e(-.047,0)-e(.047,0),dz=e(0,-.047)-e(0,.047);
   const l=Math.hypot(dx,dz)||1;
   return [x+dx*u/l,h+k,z+dz*u/l];
  };
  const l=end(a,.143,.072),r=end(d,.143,.072);
  face([a,d,r,l],jury?'95663f':'835f3e');
  face([l,r,end(d,.193,-.367),end(a,.193,-.367)],'5b4332');
  face([end(a,.193,-.367),end(d,.193,-.367),end(d,0,-1.316),end(a,0,-1.316)],'37342e');
 }};
 contourSkin(hull,{bounds,pitch:.234,drop:1.62,footer:stain('4c3f32'),
  sample(x,y){return {edge:section(bed,x,y).edge,floor:.012};},
  paint:()=>({colour:stain('68503b'),shade:.91})});
}

// The high court receives a narrow band of wrung cloth. The wet return
// end is attached directly to the outside cheek. No glowing posts or
// straight wire cross the bend, and nothing fills the public lane.
function wringer(b){
 const {beam,face}=carpentry(b);
 const at=frame(401.716,0,-33.906,-.7869);
 const rail=t=>at(-6.11+5.58*t,-.133+.13*t,2.519);
 beam(rail(0),rail(1),.217,.213,'744729');
 for(const t of [.061,.914]){
  const [x,h,z]=rail(t);
  beam([x-.554,-1.486,z-.423],[x,h,z],.31,.264,'533c28');
 }
 const fall=(i,k)=>{
  const t=.109+.782*i/31;
  const end=.774+.208*Math.sin(4.731*t)+.135*Math.cos(8.137*t);
  const [x,h,z]=rail(t),ripple=.113+.104*k*Math.sin(2.119*i+.819*k);
  return [x+ripple,h+.083-k*end,z+ripple];
 };
 for(let j=0;j<31;j++){
  for(const [a,d] of [[0,.68],[.68,.746],[.746,1]]){
   const tone=j===3||j===24||a===.68?'9b7953':a===0?'784239':'51352e';
   face([fall(j,a),fall(j+1,a),fall(j+1,d),fall(j,d)],tone,silkFinish);
  }
 }
}

// The low return to the props room rests on an inclined launch shoe.
// Its open triangle exposes the timber knee in the water from either end.
function cradle(b){
 const at=frame(401.46,0,-17.849,-.007),{beam,face}=carpentry(b);
 beam(at(-2.71,-.124,.02),at(2.17,-.124,.02),.419,.266,'744729');
 const out=at(.712,-.777,-1.932);
 for(const x of [-1.84,1.652]){
  beam(at(x,-.196,-.072),out,.224,.331,'775233');
  beam(at(x,-1.414,.177),at(x,-.111,-.13),.37,.336,'523b2c');
 }
 const plank=(x,h)=>at(x,h,.081-1.914*(1.52-Math.abs(x-.707))/1.52);
 const a=plank(-.813,-.279),d=plank(.707,-.711),v=plank(2.227,-.214);
 face([a,d,v],'573b2d');
 beam(d,at(.736,-1.537,-1.994),.388,.476,'3d342a');
}

export function mountDyeRun(way,batch,light){
 const group=new Group(),floor=batch(),rim=batch();
 layDyeRun(floor,rim,way);
 for(const id of [way.street,way.end])shoulderDrain(rim,way,id);
 if(way.slug==='TintToJudges')wringer(rim);
 else cradle(rim);
 group.name='染纱池 · '+way.slug;
 group.add(floor.bake(wickGround(light)),rim.bake(companyTimber(light)));
 return group;
}
