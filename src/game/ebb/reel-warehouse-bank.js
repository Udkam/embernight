import {carpentry,interp} from './festival-joinery.js';
import {storeBank,washCut,washDepth} from './reel-warehouse-yard.js';
import {ebbEstuarySurface} from './depth.js';

const {cos,sin,hypot,max,min,abs,ceil}=Math;
const direction=(p,q)=>{
 const dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy);
 return [dx/d,dy/d];
};
function corner(a,p,b){
 const f=direction(a,p),t=direction(p,b),u=max(.46,1+f[0]*t[0]+f[1]*t[1]);
 return [(f[1]+t[1])/u,(-f[0]-t[0])/u];
}
function edge(ring,i){
 const a=ring[i],z=ring[(i+1)%ring.length],n=ring.length;
 const u=corner(ring[(i+n-1)%n],a,z),v=corner(a,z,ring[(i+2)%n]);
 return (t,h,d)=>{
  const [x,y]=interp(a,z,t),r=interp(u,v,t);
  return [x+d*r[0],h,y+d*r[1]];
 };
}

// Layered, eroded slate. The support widens beneath the splashed end
// grain. Only the outboard stones rise; no rocks obstruct the surveyed
// shoulder, or suggest another strip of walkable dry land.
function crag(b,i){
 const {face}=carpentry(b),p=edge(storeBank,i),a=storeBank[i],z=storeBank[i+1];
 const n=ceil(hypot(z[0]-a[0],z[1]-a[1])/.97);
 const sample=t=>{
  const [x,,y]=p(t,0,0),h=washDepth(y,x);
  const sway=.5+.27*sin(.823*y+1.147*x)+.173*sin(3.217*x-.8*y);
  const side=x>488||y< -87||x<455;
  const head=side?.413:.031;
  const depth=side?2.837:1.787;
  const width=depth*(.441+.78*sway);
  const tide=ebbEstuarySurface;
  const e=min(h-.19,tide+.33+.49*sway);
  return [
   p(t,h-.062,-.013),p(t,min(h-.079,tide+.664+.26*sway),.183+.219*sway),
   p(t,min(h+head*sway,tide+.804+.494*sway),width*.515),
   p(t,e+.09*sway,width*.728),p(t,tide+.166+.162*sway,width*.826),
   p(t,tide+.049+.119*sway,width*1.272),p(t,tide-.553,width*1.413)
  ];
 };
 const strata=['352f29','696052','4c5149','3b4440','52544a','263835'];
 let row=sample(0);
 for(let j=0;j<n;j++){
  const next=sample((j+1)/n);
  for(const k of [0,1,2,3,4,5])
   face([row[k],next[k],next[k+1],row[k+1]],strata[k],0,.812+.188*sin(k+i+j));
  row=next;
 }
}
function bathLip(b){
 const {face,beam}=carpentry(b),keys=washCut.length;
 // A single canted stone coping inside the cut. Leave the dark liquid
 // exposed on the actual tide plane; ripples are drawn by the water pass.
 for(let i=0;i<keys;i++){
  const p=edge(washCut,i);
  const v=(t,delta,w)=>{
   const [x,,z]=p(t,0,0);
   return p(t,w+washDepth(z,x),-delta);
  };
  face([v(0,.014,.013),v(1,.014,.013),v(1,.127,.027),v(0,.127,.027)],'90735a');
  face([v(0,.127,.027),v(1,.127,.027),v(1,.162,-.577),v(0,.162,-.577)],'37382f');
  if(i===1||i===6)beam(v(.039,.077,.037),v(.961,.077,.037),.029,.009,'af7748',.096);
 }
}
function sedge(b,x,y,r,lean){
 const {face}=carpentry(b);
 for(let i=0;i<17;i++){
  const wave=i*2.398,stem=r*(.43+.52*abs(sin(4.722*i+1.2)));
  const point=(t,k)=>{
   const width=(1-t*t)*.036*r*k;
   const fall=.076+t*t*.593;
   return [x+cos(wave)*fall*stem+lean*t+width,ebbEstuarySurface-.14+stem*(t*1.411-t*t*.402),
    y+sin(wave)*fall*stem+sin(i)*width];
  };
  for(const t of [0,.5])face([point(t,-1),point(t,1),point(t+.5,1),point(t+.5,-1)],
   i%4?i%3?'6d693e':'828044':'4b5e42',.041);
 }
}

export function bankSection(b){
 for(let i=2;i<36;i++)if(i<14||i>18)crag(b,i);
 bathLip(b);
 for(const q of [[453.364,-83.701,1.303,.442],[452.527,-82.839,.942,.115],
  [450.927,-80.59,1.057,.144],[485.579,-74.345,.936,.129],
  [481.187,-71.341,.688,-.026],[473.467,-72.357,.767,.091],
  [490.389,-77.973,1.231,-.216],[492.28,-79.738,1.113,-.368]])sedge(b,...q);
}
