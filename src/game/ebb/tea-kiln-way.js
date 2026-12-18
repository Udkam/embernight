import {surveyWay,gradeProfile} from './graded-path.js';
import {contourSkin} from '../terrain-skin.js';
import * as T from '../../vendor/three.min.js';

export const glassFreight='FritToFlue';
export const teaKilnHigh='ShardgateToTeaBarges',teaKilnLow='VitrifyToTeaBarges';
export const teaKilnRooms=Object.freeze(['Shardgate','Vitrify','TeaBarges']);
export function teaKilnWay(slug,points,width){
 if(slug===glassFreight)return surveyWay({kind:'glass freight landing',rise:[
  [0,0,0],[4.28,0,0],[6.28,.40,1.18],[7.20,.43,1.59],[8.12,.39,1.34],
  [10.49,0,0],[25.5,0,0]
 ]},points,width);
 const raised=slug===teaKilnHigh;
 const rise=raised?[
  [0,0,0],[8.71,0,0],[10.37,.54,.26],[13.93,1.35,1.02],
  [15.78,1.37,1.58],[17.35,1.09,1.31],[20.89,0,0],[26,0,0]
 ]:slug===teaKilnLow?[
  [0,0,0],[7.32,0,0],[10.43,-.76,.46],[11.84,-.99,1.02],
  [14.78,-.96,1.19],[16.06,-.69,.72],[19.22,0,0],[24,0,0]
 ]:null;
 return rise?surveyWay({kind:raised?'tea firing causeway':'sunken tea crates',rise},points,width):null;
}
const {abs,hypot,sin,cos}=Math;
const mixed=(a,b,t)=>a+(b-a)*t;
function survey(o,a,b,u,v){
 const dx=b[0]-a[0],dy=b[1]-a[1],r=hypot(dx,dy);
 const x=mixed(a[0],b[0],u)+dy*v/r,y=mixed(a[1],b[1],u)-dx*v/r;
 return {x,y,...gradeProfile(o,x,y)};
}
function border(o,b,high){
 const path=o.points;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],q=path[i],len=hypot(q[0]-a[0],q[1]-a[1]);
  const count=Math.ceil(len/.36);
  for(let j=1;j<=count;j++){
   const s=(j-1)/count,t=j/count;
   if(abs(mixed(a[2],q[2],(s+t)*.5))<.14)continue;
   const side=high?1:-1;
   const rim=(f,k)=>survey(o,a,q,f,side*(mixed(a[3],q[3],f)+k));
   const f=(a,h)=>[a.x,a.floor+h,a.y];
   const l=rim(s,-.31),r=rim(t,-.31),a1=rim(s,-.49),a2=rim(t,-.49);
   if([l,r,a1,a2].every(v=>v.edge>.088))
    b.facet([f(l,.008),f(r,.008),f(a2,.008),f(a1,.008)],high?'9d7658':'424f48',true,0,.92);
  }
 }
}
function shelterBasis(o){
 const rows=o.points;
 // One continuous crate canopy spanning the lowest unchanged main line.
 // Its feet are beyond the surveyed edge; there are no invisible posts.
 const a=rows.reduce((u,v)=>v[2]<u[2]?v:u),i=rows.indexOf(a);
 const p=rows[i-1],q=rows[i+2],dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy);
 if(!d)return null;
 return {a,ux:dx/d,uy:dy/d};
}
export function teaRoofCut(o,p,phi,theta=0){
 const q=shelterBasis(o);
 if(!q||!p||Math.abs(p.x-q.a[0])>8.5||Math.abs(p.y-q.a[1])>9.4)return false;
 const x=p.x-q.a[0],y=p.y-q.a[1];
 if(abs(x*q.ux+y*q.uy)<3.5&&abs(x*q.uy-y*q.ux)<2.85&&(p.floor??0)<-.31)return true;
 const lift=(q.a[2]+3.24)-(p.floor??0),lean=cos(phi)/Math.max(.22,sin(phi));
 for(const body of [.28,1.04,1.68]){
  if(lift<body)continue;
  const ray=(lift-body)*lean,dx=p.x+sin(theta)*ray-q.a[0],dy=p.y+cos(theta)*ray-q.a[1];
  if(abs(dx*q.ux+dy*q.uy)<3.48&&abs(dx*q.uy-dy*q.ux)<3.69)return true;
 }
 return false;
}
function shelter(o,b,roof,eaves){
 const q=shelterBasis(o);if(!q)return;
 const {a,ux,uy}=q;
 const base=(u,v)=>[a[0]+u*ux+v*uy,a[1]+u*uy-v*ux];
 const map=(u,v,h)=>{const [x,y]=base(u,v);return [x,a[2]+h,y];};
 const left=[[-3.1,-3.82,2.65],[-2.37,-3.82,2.58],[2.38,-3.82,2.58],[3.24,-3.82,2.74]];
 const hip=u=>[u,0,3.87+.077*abs(u)];
 for(const side of [-1,1]){
  for(let i=1;i<left.length;i++){
   const [u,v,h]=left[i-1],[U,V,H]=left[i];
   const piece=[map(u,side*v,h),map(U,side*V,H),map(...hip(U,side*V)),map(...hip(u,side*v))];
   roof.facet(piece,side>0?'66524a':'344d42',false,0,.96);
   roof.facet(piece.toReversed(),'4a4f43',false,0,.88);
   const hAt=(x,v,l)=>mixed(hip(x)[2],l,Math.abs(v)/3.82);
   const cut=-side*3.17;
   const lip=[...piece.slice(0,2),map(U,cut,hAt(U,cut,H)),map(u,cut,hAt(u,cut,h))];
   eaves?.facet(lip,side>0?'66524a':'344d42',false,0,.96);
   eaves?.facet(lip.toReversed(),'4a4f43',false,0,.88);
   eaves?.facet([map(u,cut,hAt(u,cut,h)),map(U,cut,hAt(U,cut,H)),
     map(U,cut,hAt(U,cut,H)-.093),map(u,cut,hAt(u,cut,h)-.093)],'9d7358',false,0,.91);
   const rim=(f,k)=>map(mixed(u,U,f),side*(v+k),mixed(h,H,f)+.028);
   b.facet([rim(0,.096),rim(1,.096),rim(1,.21),rim(0,.21)],'87735b',true,0,.9);
   const steps=Math.ceil((U-u)/.40);
   for(let n=1;n<steps;n++){
    const x=mixed(u,U,n/steps);
    roof.facet([map(x,side*v,mixed(h,H,n/steps)+.02),map(x+.065,side*v,mixed(h,H,n/steps)+.02),
      map(...hip(x+.065,side*v)).map((n,i)=>n+(i===1?.021:0)),map(...hip(x,side*v)).map((n,i)=>n+(i===1?.021:0))],
      side>0?'564c40':'344742',false,0,.9);
   }
  }
 }
 for(const u of [-2.43,2.34])for(const sign of [-1,1]){
  let v=3.19;
  while(v<5&&gradeProfile(o,...base(u,sign*v)).edge>-.25)v+=.075;
  const top=map(u,sign*v,2.68);
  if(v>3.91)continue;
  for(let i=0;i<8;i++){
   const a=2*Math.PI*i/8,c=2*Math.PI*(i+1)/8;
   const P=(a,h)=>[top[0]+.152*cos(a),h,top[2]+.152*sin(a)];
   b.facet([P(a,top[1]),P(c,top[1]),P(c,-2.72),P(a,-2.72)],
     i%4<2?'6e5a42':'4b4838',false,0,.94);
  }
 }
 for(let i=1;i<left.length;i++){
  const u=left[i-1][0],v=left[i][0],h=x=>hip(x)[2]+.01;
  for(const side of [-1,1])
   roof.facet([map(u,side*.09,h(u)-.022),map(v,side*.09,h(v)-.022),
    map(v,0,h(v)+.072),map(u,0,h(u)+.072)],'706450',true,0,.874);
 }
}

const rate=(x,from,to)=>{
 const t=Math.min(1,Math.max(0,(x-from)/(to-from)));return t*t*(3-2*t);
};
const stoneMix=(a,b,t)=>a.map((v,i)=>mixed(v,b[i],t));
const asHex=rgb=>rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
export function glassFreightStone(q){
 // Follow the continuous shore, not map labels. The load-bearing crown
 // gets a little kiln stain; both level joins take their adjoining stone.
 const kiln=rate(q.x,447,427),work=rate(q.floor,0,.37);
 const stone=stoneMix([76,109,112],[111,91,74],kiln);
 const fired=stoneMix(stone,[118,94,78],work*.43);
 const edge=(1-rate(q.edge,.033,.82))*(.15+.18*work);
 const mortar=(1-rate(abs(sin((q.x*.95-q.y*.31)*2.06)),.025,.18))*(.08+.09*work);
 return {colour:asHex(stoneMix(fired,[62,65,64],Math.max(edge,mortar))),
  shade:.992+.025*sin(q.y*1.39+q.x*.42)};
}

export function teaKilnMesh(b,way,roof=b,eaves=null){
 const o=way.supply,high=way.slug===teaKilnHigh,glass=way.slug===glassFreight;
 const [x,u,y,v]=o.bounds;
 contourSkin(b,{bounds:[x-.22,u+.22,y-.22,v+.22],pitch:.195,
  sample:(x,y)=>{const p=gradeProfile(o,x,y);return {...p,floor:p.floor+.027};},
  footer:glass?'4a4543':high?'685344':'4b5850',drop:high?1.28:1.7,
  paint(row){
   const q=row[0],edge=q.edge<.46,breaks=abs(sin((q.x*.86-q.y*.50)*3.42));
   const north=Math.max(0,Math.min(1,(101-q.y)/15));
   const seam=abs(sin((q.y*.81+q.x*.54)*2.44))<.19;
   const kiln=abs(sin((q.x-.625*q.y)*.74))<.086;
   if(glass)return glassFreightStone(q);
   return {colour:high?(edge?'625247':seam?'6b594b':kiln?'987054':north>.5?'87634d':'80745d'):
      (edge?'48554a':seam?'4a564c':north>.48?'656355':'647762'),
    shade:.999+.072*sin(q.y*1.94+q.x*.68)-.053*(breaks<.076)};
  }
 });
 if(glass)return;
 border(o,b,high);
 if(!high)shelter(o,b,roof,eaves);
}
export function mountTeaKiln(way,batch,light){
 const b=batch(),roof=batch(),eaves=batch(),root=new T.Group();root.name=way.slug;
 teaKilnMesh(b,way,roof,eaves);const mat=light.material();
 root.add(b.bake(mat));
 if(way.slug===teaKilnLow){
  const shell=roof.bake(mat),cut=eaves.bake(mat);root.add(shell,cut);
  root.userData.drawTea=(s,f)=>{
   cut.visible=teaRoofCut(way.supply,s.p,f.phi??.70,f.theta??0);
   shell.visible=!cut.visible;
   return [];
  };
 }
 return root;
}
