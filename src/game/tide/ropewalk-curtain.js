import {carpentry,frame} from '../ebb/festival-joinery.js';
import {loosen} from './ropewalk-way.js';

const {sin,cos,hypot,atan2,min,max}=Math;
const ends=[
 [[-21.767,28.107],[-18.76,30.27]],
 [[-21.774,39.84],[-18.395,37.089]],
];
const ease=t=>{const u=max(0,min(1,t));return u*u*(3-2*u);};

// One rope is led from the plaiter's wet bundle to both ends of the
// gallery. The driving side sits out over the water. Neither sill crosses
// the old paving and the northern hinge reuses the original .22 m shoe.
function blocks(b){
 const {beam,cord,face}=carpentry(b);
 for(const [i,[[x,z],[u,v]]]of ends.entries()){
  const a=frame(x,0,z,atan2(v-z,u-x)),w=hypot(u-x,v-z),d=i?-1:1;
  const eye=a(0,3.235,0),far=a(w,3.235,0);
  cord(eye,far,.089,.058,'ac8551');
  for(const t of [0,w]){
   const cheek=t?-.063:.074;
   const post=(y,k=0)=>a(t+cheek*k,y,0);
   beam(post(-5.041),post(-3.93),.261,.276,'212f2d');
   beam(post(-3.93),post(-3.82),.284,.264,'78623e');
   beam(post(-3.82),post(.196),.244,.229,'453a2b');
   beam(post(.118),post(3.486),.177,.191,'674a2f');
   beam(post(2.98,1),post(3.359,1),.286,.246,'865f36');
   beam(a(t,3.327,-.181),a(t,3.327,.182),.108,.135,'b28a4e');
   face([a(t,3.15,-.167),a(t+.117,3.253,-.167),a(t,3.353,-.167),a(t-.117,3.253,-.167)],'c6995e');
   cord(a(t,3.258,.087),a(t,2.16,.129),.049,.059,'b89655',4);
   for(const h of [2.113,2.216])beam(a(t,h,-.111),a(t,h,.148),.197,.054,'936733');
  }
  // Pulls run back to the wall over the western coping. The short braces
  // lean out of the forecourt. There is no crossbeam at head height.
  const high=i?[-22.528,3.111,36.164]:[-22.444,2.08,31.877];
  const foot=i?[-22.755,.276,36.982]:[-22.584,-.216,32.746];
  beam(foot,a(0,2.555,0),.188,.179,'735034');
  cord(high,eye,.141,.069,'c29a58');
  cord(foot,a(-.039,3.124,-.063*d),.098,.045,'b08449');
  beam(a(w,-2.41,.028),a(w,-2.011,.154*d),.152,.178,'443021');
 }
 // The east cheek drains into the lower storage canal, set back from the
 // bank used by the carrier. The northern fastening ends on its tie plank.
 const mouth=[-18.727,-.711,31.709],tail=[-18.368,-.728,36.211];
 beam([-18.76,-.663,30.27],mouth,.214,.233,'624429');
 beam(mouth,tail,.245,.271,'493a2e');
 beam(tail,[-18.395,-.684,37.089],.188,.191,'674933');
 cord(mouth,tail,.346,.083,'836039');
}

// The coarse reed screens have a broken selvedge and a tide mark where
// they are left to soften. Both halves hang from one sagging line. The
// dark ends gather at the cheeks when the keeper takes up the free end.
function mat(b,w,i){
 const {beam,face}=carpentry(b);
 for(const s of [-1,1]){
  function pick(t,j){
   const u=.039+t*(w*.5-.086);
   const wave=.066*sin(22*t+.379*i)+.034*cos(15*t+.18);
   const cut=.078*sin(13*t+.818*i)+.024*cos(29*t);
   const x=s===1?u:w-u;
   const h=3.235-.356*(x/w)*(1-x/w);
   const y=[h,h*.965,2.273+wave,.664+cut,.519+cut,.439+cut,.027+wave,-.189+wave][j];
   return [x,y,wave*(1-.216*(y-1))+.022*(3.16-y)*sin(11*t+.127*j+i)];
  }
  const n=11;
  for(let k=0;k<n;k++){
   const a=k/n,t=(k+1)/n;
   for(let j=0;j<7;j++){
    const tone=['735233','88734d','a08350','75613e','b79b61','4d513e','28382f'][j];
    if(j===6&&(k+3*i)%5===1)continue;
    face([pick(a,j),pick(t,j),pick(t,j+1),pick(a,j+1)],tone,0,.852+.113*sin(k*2.23+s));
   }
   beam(pick(a,2),pick(t,2),.054,.073,'5d4427');
   if(k%3===1)beam(pick(a,0),pick(a,2),.052,.049,'b69354');
  }
  for(let k=0;k<7;k++)beam(pick(1,k),pick(1,k+1),.071,.057,k<5?'ba9257':'5a5335');
 }
}

function gather(mesh,w,i){
 const p=mesh.geometry.attributes.position,rest=p.array.slice();
 let previous=0;
 return progress=>{
  const amount=ease((progress-.118*i)/.875);
  if(previous===amount)return;
  previous=amount;
  for(let k=0;k<rest.length;k+=3){
   const x=rest[k],y=rest[k+1],z=rest[k+2],left=x<w/2;
   const u=left?x:w-x;
   const f=ease((amount-(left?.021:.123))/.876);
   const drop=3.235-y;
   const scale=1-f*(.638+.144*ease(drop*.4));
   const lift=f*(.805+.047*u);
   p.array[k]=left?u*scale:w-u*scale;
   p.array[k+1]=y+drop*lift;
   p.array[k+2]=z*(1+f*.52)+.143*sin(drop*7.18)*f+.17*sin(f*Math.PI)*drop*.32;
  }
  p.needsUpdate=true;
  mesh.geometry.computeVertexNormals();
 };
}

export function rigCurtains(piece){
 piece('RopewalkFalls',blocks);
 const pulls=ends.map(([[x,z],[u,v]],i)=>{
  const w=hypot(u-x,v-z);
  const cloth=piece(i?'RopewalkSouthMat':'RopewalkNorthMat',b=>mat(b,w,i));
  cloth.position.set(x,0,z);
  cloth.rotation.y=-atan2(v-z,u-x);
  return gather(cloth,w,i);
 });
 return (s,f)=>{
  const rise=loosen(s,f.reduced);
  for(const pull of pulls)pull(rise);
 };
}
