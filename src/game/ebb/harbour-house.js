// A local building is drawn from a dry sill and an eave, both in metres.
// The roof has thickness, lifted corners and a concave rain run. A gable
// shows the timber truss that takes this load instead of another window.
import * as T from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';

const {max,min,abs,ceil,floor,sin}=Math;
const select=(a,i)=>a[(i%a.length+a.length)%a.length];
export const charcoal=['273339','29383c','253037','27353c','253339'];
export const celadon=['364a49','344949','344645','394c4b','334542'];
export const ink=['20252a','21282c','24282d','21282a','1f272d'];

export function construction(b){
 const tool=carpentry(b);
 const {beam,face}=tool;
 // Width, depth and height describe an occupied solid in its local frame.
 function body(at,W,D,F,H,coat='624234'){
  const x=W/2,z=D/2;
  const course=(d,k)=>
   [[-x-k,d,-z-k],[x+k,d,-z-k],[x+k,d,z+k],[-x-k,d,z+k]].map(q=>at(...q));
  let old=course(F,.02);
  for(const [y,w,c] of [[-.887,.021,'263337'],[-.74,.032,'354340'],[-.27,.062,'403d38'],[.06,.083,'574d42'],[.23,.01,'3f302b'],[H-.24,0,coat],[H+.03,.051,'302526']]){
   if(y<=F)continue;
   const next=course(y,w);
   for(let j=0;j<4;j++)face([old[j],old[(j+1)%4],next[(j+1)%4],next[j]],j===1?'332c29':c,0,j===3?.66:1);
   old=next;
  }
  face(old,'362728');
  for(const side of [-1,1]){
   const edge=side*z;
   beam(at(-x,.34,edge),at(x,.34,edge),.15,.17,'322321');
   beam(at(-x,H-.3,edge),at(x,H-.3,edge),.19,.24,'39211f');
  }
 }
 // Timber shutters, translucent mullions or a work opening. The outer
 // framing is common to the building, the internal rhythm is not.
 function bay(at,x,z,lo,hi,w,kind){
  const left=x-w/2,right=x+w/2;
  const warm=kind==='lit',closed=kind==='closed',cloth=kind==='silk';
  const hud=(u,h,v=.012)=>at(u,h,z+v);
  const band=(l,r,h,y,t=.026)=>[hud(l,h,t),hud(l,y,t),hud(r,y,t),hud(r,h,t)];
  face(band(left,right,lo,hi),'211d20');
  if(closed){
   const n=ceil(w/.354);
   for(let j=0;j<n;j++){
    const q=left+j*w/n;
    face(band(q,q+w/n-.018,lo+.09,hi-.08,.038),select(['483531','513b32','584134','473530'],j));
   }
   for(const y of [lo+.23,hi-.29])beam(hud(left,y,.074),hud(right,y,.074),.096,.127,'322423');
   beam(hud(left+.13,hi-.36,.076),hud(right-.13,lo+.31,.076),.063,.098,'47302b');
  }else if(kind!=='open'){
   const n=ceil(w/(cloth?.56:.45)),sill=lo+.14,top=hi-.13;
   for(let j=0;j<n;j++){
    const l=left+.059+j*(w-.118)/n,r=left+.059+(j+1)*(w-.118)/n,half=(l+r)*.5;
    const tinted=warm?select(['d89549','efac57','eb9e4a','e3a350'],j):
      cloth?select(['724337','8a5740','895039'],j):select(['52554b','544f43','4a4b47'],j);
    const lit=warm?.255:.008;
    face(band(l,r-.033,sill,top,.034),tinted,lit,1-.065*sin(j*3.74+.32*x));
    if(!cloth){
     const m=top-(top-sill)*.299;
     face(band(l,r,m-.059,m,.048),'402925');
     if(j%2===0)face(band(half-.012,half+.012,sill,m,.049),'3a2928');
     beam(hud(l,m,.051),hud(half,top-.045,.051),.044,.04,'462d27');
     beam(hud(half,top-.045,.051),hud(r,m,.051),.044,.04,'462d27');
    }
   }
  }
  for(const u of [left,right])beam(hud(u,lo,.051),hud(u,hi,.051),.113,.117,'332122');
  for(const y of [lo,hi])beam(hud(left-.089,y,.08),hud(right+.089,y,.08),.061,.15,'462b22');
  beam(hud(left-.111,lo-.045,.154),hud(right+.111,lo-.045,.154),.318,.093,'624333');
 }
 function roof(at,W,D,H,rise,{wing=.73,run=.91,swatch=charcoal,lift=.48,cap='655049',ridge=true,rear=1}={}){
  const e=W*.5+wing,r=D*.5+run;
  const n=max(6,ceil(e/.284)),vmax=4;
  function height(u,v){
   const s=abs(u/e);
   return H+rise*(1-v)*(1-v*.59)+lift*s**4*(.41+.69*v*v)+.126*(v**9);
  }
  const skin=(u,v,d=0)=>at(u,height(u,abs(v))+d,v*r);
  for(const side of [1,-1]){
   if(side<0&&!rear)continue;
   for(let j=0;j<n;j++){
    const a=(2*j/n-1)*e,l=(2*(j+1)/n-1)*e;
    const paint=select(swatch,(j*7+floor(H*7)));
    for(let k=0;k<vmax;k++){
     const p=k/vmax,q=(k+1)/vmax;
     const edge=side*q,start=side*p;
     face([skin(a,start),skin(l,start),skin(l,edge),skin(a,edge)],paint,0,.86+.04*k);
     if(side>0){
      const v=.058;
      face([skin(a,start,.049),skin(a+v,start,.049),skin(a+v,edge,.049),skin(a,edge,.049)],select(swatch,j+1),0,1.322);
      face([skin(a,start,.049),skin(a,start),skin(a,edge),skin(a,edge,.049)],'172327');
     }
    }
    face([skin(a,side),skin(l,side),skin(l,side,-.191),skin(a,side,-.191)],'171f25');
    face([skin(a,side,-.191),skin(l,side,-.191),skin(l,side*.71,-.38),skin(a,side*.71,-.38)],'281f21');
    beam(skin(a,side,-.205),skin(l,side,-.205),.112,.091,cap);
    if(ridge&&side===1)beam(skin(a,0,.064),skin(l,0,.064),.332,.244,'3c4442');
   }
   for(const x of [-W*.5,W*.5]){
    for(let j=0;j<vmax;j++){
     const lo=j/vmax,hi=(j+1)/vmax;
     face([at(x,H-.182,lo*side*r),at(x,H-.182,hi*side*r),skin(x,side*hi),skin(x,side*lo)],'3c302d');
     const u=Math.sign(x)*e;
     beam(skin(u,lo*side),skin(u,hi*side),.174,.199,cap);
    }
   }
   const m=max(1,Math.round(W/2.56));
   for(let i=0;i<=m;i++){
    const u=W*(i/m-.5),z=D/2*side;
    const o=(v,h)=>at(u,H+h,z+v*side);
    beam(o(-.03,-.77),o(.52,-.19),.131,.176,'603a27');
    beam(o(-.02,-.27),o(.713,-.27),.241,.136,'482619');
    beam(at(u-.425,H-.172,z+.26*side),at(u+.425,H-.172,z+.26*side),.17,.136,'805332');
   }
  }
 }
 return {...tool,body,bay,roof};
}

// The edge of a cut roof must clear a character *and* the walking
// surface in front of them. Use a capsule in camera space so reversing
// through a door or lowering the camera cannot restore the same roof.
// Depth and shadow are generated by the actual building, never a decal.
export function openEaves(light){
 const m=light.material(),root=new T.Vector3(),radius={value:1};
 m.uniforms.printGain={value:0};
 m.uniforms.passenger={value:root};
 m.uniforms.clearance=radius;
 m.transparent=true;
 m.depthWrite=true;
 const cut=`
    vec3 towardsEye=(viewMatrix*vec4(world-passenger,0.)).xyz;
    float top=clamp(towardsEye.y,-.36,1.51);
    vec2 axis=vec2(towardsEye.x*.77,towardsEye.y-top);
    float window=length(axis);
    float nearSide=smoothstep(-.13,.22,towardsEye.z-world.y*.15);
    float clear=smoothstep(.13,.46,world.y-passenger.y);
    cutaway*=1.-(1.-smoothstep(1.32*clearance,2.57*clearance,window))*nearSide*clear;
    if(cutaway<.045)discard;
 `;
 if(m.fragmentShader?.includes('float cutaway=1.;')){
  m.fragmentShader='uniform vec3 passenger;uniform float clearance;\n'+
    m.fragmentShader.replace('float cutaway=1.;','float cutaway=1.;'+cut);
 }
 return {material:m,update(s,f){
  const p=s.p;
  root.set(p.x,p.floor||0,p.y);
  radius.value=s.fight?1.61:f.portrait?1.13:1.03;
 }};
}
