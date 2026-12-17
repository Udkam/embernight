import * as T from '../../vendor/three.min.js';
import {gradeProfile} from './graded-path.js';
import {contourSkin} from '../terrain-skin.js';
const {sin,cos,abs,ceil,min,max,hypot}=Math;
export function headgateBank(ground,edge,way){
 const q=way.reed,[x0,x1,y0,y1]=q.bounds;
 const sample=(x,y)=>gradeProfile(q,x,y);
 // Render the foot surface from the exact carrier. Outside it the steep wet
 // bank is lower, rising from the river instead of a suspended floating cap.
 contourSkin(ground,{bounds:[x0-.21,x1+.21,y0-.21,y1+.21],pitch:.172,drop:.17,footer:'5f6053',
  sample(x,y){const p=sample(x,y);return {...p,floor:p.floor+.032};},
  paint(face){
   const p=face[0],b=p.edge<.42;
   const succession=sin(p.x*.63+p.y*.82)+.29*sin(p.x*2.13-p.y*.62);
   const grain=sin(p.x*3.81)*sin(p.y*5.93);
   return {colour:b?'6f7353':succession>.54?'a49b73':succession<-.50?'908665':'968c6b',
     shade:.912+.067*grain+.075*sin(p.y*.72-p.x*.49)};
  }
 });
 contourSkin(edge,{bounds:[x0-1.83,x1+1.83,y0-1.83,y1+1.83],pitch:.214,drop:.81,footer:'485052',
  sample(x,y){
   const p=sample(x,y),dist=max(0,-p.edge),skin=p.floor-.19-dist*.72-.093*dist**2;
   // Leave both genuine old flats free of authored mud and plants.
   const fade=min(1,max(0,p.floor*2.4));
   return {x,y,edge:p.edge+1.37*fade,floor:skin-.064};
  },paint(face){
   const p=face[0];
   return {colour:p.floor<-.48?'535c4b':p.floor<-.13?'665e50':'78715e',shade:.86+.11*cos(p.x*.69+p.y*.51)};
  }
 });
 const rows=[];
 let run=0;
 for(let j=1;j<q.points.length;j++){
  const p=q.points[j-1],r=q.points[j],l=hypot(r[0]-p[0],r[1]-p[1]);
  if(l<.035)continue;
  const u=(r[0]-p[0])/l,v=(r[1]-p[1])/l,n=max(1,ceil(l/.462));
  for(let k=1;k<=n;k++){
   const f=k/n,s=run+l*f;if(s<10.9||s>31.85)continue;
   const x=p[0]+(r[0]-p[0])*f,y=p[1]+(r[1]-p[1])*f,h=sample(x,y).floor;
   const taper=max(0,min(1,(s-10.9)*.473,(31.85-s)*.37)),w=p[3]+(r[3]-p[3])*f;
   const point=(t,z,along=0)=>[x+v*t+u*along,h+z,y-u*t+v*along];
   const sides=[-1,1].map(d=>{
    let t=w+.062;
    for(let a=0;a<38&&sample(x+v*d*t,y-u*d*t).edge>-.42;a++)t+=.075;
    return (r,h,a=0)=>point(d*(r+t),h,a);
   });
   rows.push({s,taper,sides,point});
  }
  run+=l;
 }
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  const make=(z,d,r,h)=>z.sides[d](r,h*z.taper);
  // One built curb on the lock side; the reed side is a continuous soft bank.
  const from=make(a,0,.069,.33),to=make(b,0,.069,.33);
  edge.facet([make(a,0,.069,-.26),make(b,0,.069,-.26),to,from],'53625e',false,0,.91);
  edge.facet([from,to,make(b,0,.232,.29),make(a,0,.232,.29)],'9c9480',true,0,.92);
  if(j%5!==1)continue;
  for(const [k,o] of [[0,-.2],[1,0],[2,.27]]){
   const u=.41+.13*cos(j*.76+k*.88),h=.50+.36*cos(j*.4+k*.65);
   const p1=b.sides[1](u,-.27,o),p2=b.sides[1](u+.069,-.22,o+.083),p3=b.sides[1](u+.29,h,o+.25);
   const blade=[p1,p2,p3];
   edge.facet(blade,k===1?'a19365':'6c805e',false,0,.91);
   edge.facet(blade.toReversed(),k===1?'a19365':'6c805e',false,0,.91);
  }
 }
}
export function mountHeadgate(way,batch,light){
 const g=new T.Group(),ground=batch(),edge=batch();
 g.name=way.slug;headgateBank(ground,edge,way);
 g.add(ground.bake(light.material()),edge.bake(light.material()));
 g.userData.drawReedBank=()=>[];
 return g;
}
