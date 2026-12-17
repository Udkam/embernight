import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {silverCrossing} from './silver-return.js';
const {hypot,cos,sin,abs}=Math;
const meet=silverCrossing;
const near=(x,y)=>hypot(x-meet.x,y-meet.y);

export function silverMesh(main,clearance,way){
 const deck=way.silver;
 const [x0,x1,y0,y1]=deck.bounds;
 const split={facet(poly,...color){
  const [x,,y]=poly[0].map((_,i)=>poly.reduce((n,p)=>n+p[i],0)/poly.length);
  (near(x,y)<6.01?clearance:main).facet(poly,...color);
 }};
 contourSkin(split,{bounds:[x0-.15,x1+.15,y0-.15,y1+.15],pitch:.163,drop:.165,
  footer:'534549',sample:(x,y)=>{const q=gradeProfile(deck,x,y);return {...q,floor:q.floor+.032};},
  paint(face){
   const p=face[0],edge=p.edge<.575,grain=abs(sin((p.x+p.y*1.15)*3.822)),
    hues=edge?'80766f':p.floor>1.65?'726878':'857767';
   return {colour:hues,shade:.94+.089*cos(p.x*1.46-p.y*.63)-(grain<.105?.088:0)};
  }
 });
 const steps=deck.points;
 // The bridge bends gently along the old coordinate frame. Exposed rail
 // panels are anchored outside the tested support area, not decorative walls
 // inside the travel lanes or columns through the lower bridge.
 for(let j=1;j<steps.length;j++){
  const a=steps[j-1],b=steps[j],d=hypot(b[0]-a[0],b[1]-a[1]);
  if(d<.23)continue;
  const x=(b[0]-a[0])/d,y=(b[1]-a[1])/d;
  for(const side of [-1,1]){
   const at=(u,offset,h)=>{
    const hx=a[0]+(b[0]-a[0])*u,hy=a[1]+(b[1]-a[1])*u,w=a[3]+(b[3]-a[3])*u;
    let r=w+.135;
    for(let n=0;n<8;n++){
     if(gradeProfile(deck,hx+y*side*r,hy-x*side*r).edge<-.08)break;
     r+=.086;
    }
    return [hx+y*side*(r+offset),a[2]+(b[2]-a[2])*u+h,hy-x*side*(r+offset)];
   };
   const p=at(.08,0,.445),q=at(.92,0,.445);
   if(Math.min(p[1],q[1])>.57){
    const shape=[p,q,at(.92,.128,.367),at(.08,.128,.367)];
    split.facet(shape,'a18966',true,0,.955);
   }
   const segments=d>2.3?2:1;
   for(let k=0;k<segments;k++){
    const u=(k+1)/(segments+1),p=at(u,0,0),n=near(p[0],p[2]);
    if(n<6.27||p[1]<.585)continue;
    const cap=[at(u-.045,-.066,.396),at(u+.045,-.066,.396),at(u+.045,.15,.396),at(u-.045,.15,.396)];
    const footing=cap.map(([x,,y])=>[x,-2.03,y]);
    for(let i=0;i<cap.length;i++)main.facet([cap[i],cap[(i+1)%4],footing[(i+1)%4],footing[i]],'696377',false,0,.84);
    main.facet(cap,'95886d',true,0,.94);
   }
  }
 }
}
export function silverOccluded(s){
 return s.p.floor<.92&&near(s.p.x,s.p.y)<7.22;
}
export function silverVisibility(s){
 if(!silverOccluded(s))return 1;
 const n=Math.min(1,(7.22-near(s.p.x,s.p.y))/4.1);
 return 1-.83*n*n*(3-2*n);
}
export function mountSilverReturn(way,batch,light){
 const g=new T.Group(),main=batch(),hole=batch();
 g.name=way.slug;silverMesh(main,hole,way);
 const veil=light.material(),solid=hole.bake(veil);
 veil.transparent=true;
 g.add(main.bake(light.material()),solid);
 g.userData.drawSilver=(s)=>{
  const opacity=silverVisibility(s),under=opacity<.99;
  veil.uniforms.fade.value=opacity;
  veil.depthWrite=!under;solid.renderOrder=under?2:0;
  return [];
 };
 return g;
}