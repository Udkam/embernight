import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {axleRim,lungTrench,ribHaul,lungRimHeight} from './iron-lung-way.js';
import {kettleStone,kettleYard} from './kettle-yard.js';
import {haulingCoat} from './wolf-cairn-finish.js';
import {slideKnees} from './wolf-cairn-spurs.js';
const {hypot,sin,cos,abs,min,max}=Math;
const mix=(a,b,t)=>a+(b-a)*t;

export function axleRimTread(q,landing){
 const warm=min(1,max(0,(q.x-354)/24)),border=q.edge<.27;
 const coast=[border?58:82,border?65:89,border?60:79].map((c,i)=>c+warm*[35,15,2][i]);
 if(landing?.id!==kettleYard)return coast.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
 const dx=q.x-landing.x,dy=q.y-landing.y;
 const t=min(1,max(0,(24-dy)/9)),blend=t*t*(3-2*t);
 const stone=kettleStone(dx,dy).match(/../g).map(x=>parseInt(x,16));
 return coast.map((c,i)=>Math.round(mix(c,stone[i],blend)).toString(16).padStart(2,'0')).join('');
}
export function lungMesh(b,way,landing=null){
 const o=way.lung,low=way.slug===lungTrench,cargo=way.slug===ribHaul,axle=way.slug===axleRim,[x,u,y,v]=o.bounds;
 contourSkin(b,{bounds:[x-.23,u+.23,y-.23,v+.23],pitch:.192,drop:cargo?.93:low?1.3:1.9,
  footer:axle?'544944':cargo?'4e5359':low?'3e504d':'534d3d',
  sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.021};},
  paint([q]){
   // Ripples live in the water, not on walkable metal. The trough is made
   // of matched broad rolled plates; the high winch deck uses narrow oak.
   const join=abs(sin(low?(q.x-.12*q.y)*.81:(q.y+.125*q.x)*3.51));
   const glaze=.03*sin(q.x*4.75+q.y*1.73)+.041*cos(q.x*1.29-q.y*.73);
   if(axle){
    // High end: weathered flagstone leading to the tea vats. Low end:
    // material darkens at waterline. Broad courses avoid the night-lock's
    // fine iron hatching, which denotes its arena rather than this passage.
    const hue=axleRimTread(q,landing);
    const seam=abs(sin((q.y+.5*q.x)*2.63))<.074;
    return {colour:hue,shade:.95+glaze-(seam?.23:0)};
   }
   if(cargo){
    const f=min(1,max(0,(301.5-q.x)/20)),edge=q.edge<.31;
    const a=edge?[64,77,87]:[119,128,132],z=edge?[79,64,51]:[121,97,79];
    const hue=a.map((c,i)=>Math.round(mix(c,z[i],f)).toString(16).padStart(2,'0')).join('');
    const coarse=abs(sin((q.x+q.y*.066)*4.77)),stagger=abs(sin((q.y+Math.trunc((q.x+42)*1.52)*.29)*1.031));
    return {colour:hue,shade:.91+glaze-(coarse<.216?.32:0)-(stagger<.070?.157:0)};
   }
   return {colour:low?(q.edge<.34?'4a5c58':join<.101?'405750':'72776a'):
     (q.edge<.42?'645746':join<.175?'655040':'997653'),
     shade:.94+glaze};
  }
 });
 const rows=o.points;
 for(let k=1;k<rows.length;k++){
  const a=rows[k-1],z=rows[k],dx=z[0]-a[0],dy=z[1]-a[1],n=hypot(dx,dy);
  if(n<.035)continue;
  const count=Math.ceil(n/.266);
  const point=(j,d)=>[a[0]+dx*j-dy*d/n,a[1]+dy*j+dx*d/n];
  function located(j,side,off){
   const width=mix(a[3],z[3],j),rise=mix(a[2],z[2],j);
   let d=width;
   for(let k=0;k<45&&gradeProfile(o,...point(j,d*side)).edge>-.10;k++)d+=.036;
   const [x,y]=point(j,(d+off)*side);
   return {x,y,rise};
  }
  const at=(p,h)=>[p.x,p.rise+h,p.y];
  for(let i=1;i<=count;i++){
   const p=(i-1)/count,q=i/count;
   if(Math.max(abs(mix(a[2],z[2],p)),abs(mix(a[2],z[2],q)))<.052)continue;
   if(cargo){
    // Two shallow drag lanes connect both working ends without looking
    // like a warning or a wall. Each face rides the signed support, never
    // the height at the centre copied outwards.
    for(const side of [-1,1]){
     const trace=(j,d)=>{const [x,z]=point(j,d*side);return [x,gradeProfile(o,x,z).floor+.014,z];};
     const thickness=.109;
     b.facet([trace(p,.86),trace(q,.86),trace(q,.86+thickness),trace(p,.86+thickness)],'564746',false,.02,.88);
    }
   }
   for(const side of [-1,1]){
    const A=located(p,side,.073),B=located(q,side,.073),C=located(q,side,.30),D=located(p,side,.30);
    const wall=cargo?.205:.44;
    // Fade the coaming near both flat landings; no facade crosses the old gates.
    const h=p=>low?lungRimHeight(p.rise):wall*min(1,abs(p.rise)*1.55);
    b.facet([at(A,.02),at(B,.02),at(B,h(B)),at(A,h(A))],low?'526761':'5f6659',false,0,.94);
    b.facet([at(A,h(A)),at(B,h(B)),at(C,h(C)-.051),at(D,h(D)-.051)],low?'9a7953':'8d7554',true,0,.94);
    b.facet([at(D,h(D)-.051),at(C,h(C)-.051),at(C,low?-1.45:-1.96),at(D,low?-1.45:-1.96)],low?'425b59':'54594a',false,0,.95);
    if(!cargo&&!low&&i===Math.floor(count*.56)&&A.rise>.51){
     // A single exposed gusset where the steep deck loads its outward leg.
     // Thick upper edge, taper into the submerged foundation; no tread face.
     const Q=located(Math.min(1,q+.092),side,.263),R=located(Math.max(0,p-.092),side,.263);
     const X=located(q,side,.85),Y=located(p,side,.88);
     b.facet([at(R,.119),at(Q,.119),at(X,-1.43)],'7c7560',false,0,.87);
     b.facet([at(Q,.119),at(Y,-1.43),at(X,-1.43)],'5b665d',false,0,.84);
    }
    if(!cargo&&i===Math.floor(count*.57)&&Math.abs(A.rise)>.32){
     // Remnant of each actual strap outside the sidewall, never in the reach of a walking foot.
     const E=located(p,side,.43),F=located(q,side,.43);
     b.facet([at(D,h(D)),at(C,h(C)),at(F,h(C)-.074),at(E,h(D)-.074)],low?'bb9161':'b89160',true,0,1);
     b.facet([at(E,h(D)-.074),at(F,h(C)-.074),at(F,-1.98),at(E,-1.98)],low?'6e715f':'787059',false,0,.93);
    }
   }
  }
 }
}
export function mountLung(way,batch,light,landing){
 const b=batch(),root=new T.Group();
 root.name=way.slug;lungMesh(b,way,landing);
 root.add(b.bake(way.slug===ribHaul?haulingCoat(light):light.material()));
 if(way.slug===ribHaul)root.add(slideKnees(way,batch,light));
 return root;
}
