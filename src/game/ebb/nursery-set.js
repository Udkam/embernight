import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {mountSeedhouse} from './seedhouse.js';
import {mountGardenRoot} from './garden-root.js';
import {mountSeedRun} from './petal-seedway.js';
import {dawnEarth,dawnSlope} from './petal-landing.js';
import {dawnLanding} from './aurora-water.js';
import {catchSeeds,dewMouth,setDewWash} from './dew-inlet.js';
import {stain} from './festival-joinery.js';
import {seedReturn,seedTerrace,rainTerrace,starSeedCourse} from './nursery-way.js';
const {sin,cos,abs,hypot}=Math;

export function nurserySurface(b,way){
 const o=way.nursery,seed=way.slug===seedTerrace,rain=way.slug===rainTerrace,low=way.slug===seedReturn||rain;
 if(way.slug===starSeedCourse){starSeedSurface(b,o);return;}
 const [a,c,d,e]=o.bounds;
 contourSkin(b,{bounds:[a-.23,c+.23,d-.23,e+.23],pitch:.149,drop:low?1.17:2.71,
  footer:low?'4c5544':'66574e',sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.032};},
  paint(tri){
   const q=tri[0],m=(q.x+q.y)*.28,v=q.edge;
   const edge=v<.64,seam=abs(sin((q.x*.79-q.y*.62)*3.83));
   if(seed||rain){
    const waterline=rain&&v<1.45,bed=seed&&v>2.38;
    return {colour:edge?'56685e':waterline?'607f71':bed?q.edge>3.81?'c7ab85':'756e54':rain?'8b8980':'ad9171',shade:.907+.115*sin(q.x*.49+q.y*.931)+.042*cos(q.y*3.26)-.057*(seam<.087)};
   }
   return {colour:low?(edge?'616851':'6c7055'):(edge?'76614e':'938077'),
    shade:.914+.051*sin(m+q.x*.761)-.053*(seam<.089)+.065*cos(q.y*.284)};
  }
 });
 // The rain channel carries its own continuous wet margins down both
 // slopes. A second strip here would cut a shelf across that surface.
 if(rain)return;
 // Mud-softened irrigation marks on the low footway; two sharply cut
 // folds under the archive route. These are inset in the walking plane,
 // not beams, additional bridge parts or glowing route arrows.
 const trace=(p,q,side,c,alpha=.95)=>{
  const d=hypot(q[0]-p[0],q[1]-p[1]);
  if(d<.19)return;
  const ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d;
  const at=(s,w)=>{
   const x=p[0]+ux*s+uy*w,y=p[1]+uy*s-ux*w,v=gradeProfile(o,x,y);
   return v.edge>.115?[x,v.floor+.009,y]:null;
  };
  const cover=low?.16:.115;
  const band=[at(.055,side-cover),at(d-.05,side-cover),at(d-.05,side+cover),at(.055,side+cover)];
  if(band.every(Boolean))b.facet(band,c,true,0,alpha);
 };
 const land=o.points;
 for(let j=2;j<land.length-2;j++){
  const p=land[j],q=land[j+1];
  if(low){
   const v=1.02+.17*sin(j*.94);
   trace(p,q,v,'455a4e',.86);trace(p,q,v+.19,'819479',.94);
  }else{
   trace(p,q,-.44,'ae9877',.92);trace(p,q,.51,'705b54',.88);
  }
 }
 if(seed||rain){slopeNursery(b,o,seed);return;}
 const ab=o.points;
 // Bark/stone cap on the far side of the real platform, never on its
 // playable part. Gap at each end leaves both original approaches visible.
 for(let i=2;i<ab.length-3;i++){
  const p=ab[i],q=ab[i+1],n=hypot(q[0]-p[0],q[1]-p[1]);
  if(n<.4)continue;
  const x=(q[0]-p[0])/n,y=(q[1]-p[1])/n,k=low?1:-1;
  const at=(j,r,h)=>{
   const v=p[3]+(q[3]-p[3])*j;
   const point=u=>({x:p[0]+(q[0]-p[0])*j+y*k*(v+u),y:p[1]+(q[1]-p[1])*j-x*k*(v+u)});
   const z=point(r);
   return [z.x,p[2]+(q[2]-p[2])*j+h,z.y];
  };
  const near=.26,far=low?.82:1.02,high=low?.28:.41;
  b.facet([at(.08,near,-.37),at(.92,near,-.37),at(.92,near,high),at(.08,near,high)],
    low?'56634d':'6e594d',false,0,.91);
  b.facet([at(.08,near,high),at(.92,near,high),at(.92,far,high-.066),at(.08,far,high-.13)],
    low?'6b7659':'91755e',true,0,.97);
  if(!low)continue;
  for(const t of [.17,.49,.83]){
   const r=far+.119*sin(11*t+i),h=.38+.17*cos(i*2+t*7);
   const w=[at(t-.028,r,.11),at(t+.084,r,.13),at(t+.15,r+.1,h)];
   b.facet(w,'69745b',false,0,.91);b.facet(w.toReversed(),'637455',false,0,.85);
  }
 }
}
function starSeedSurface(b,o){
 const [a,c,d,e]=o.bounds;
 contourSkin(b,{bounds:[a-.15,c+.15,d-.15,e+.15],pitch:.219,drop:1.75,footer:'414b4d',
  sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.032};},
  paint(tri){
   const q=tri[0],seed=q.y< -99.3,wet=q.floor<-.32,edge=q.edge<.63+(seed?.22:0);
   const bed=wet?(edge?'4e5962':'5e686e'):seed?(edge?'65705b':'746a54'):(edge?'606468':'646c77');
   const seam=abs(sin((q.x*.38+q.y*.92)*Math.PI/(wet?1.28:1.71)))<.102;
   return {colour:bed,shade:.89+.097*cos(q.x*.82+q.y*.44)+.04*sin(q.x*2.19-q.y*.61)-(seam?.124:0)};
  }
 });
 // A low, attached retaining shelf makes the water passage read as stone
 // cut and silt, not another suspension bridge. All shelf faces are
 // outside the walking centre and slope down from the visible stone skin.
 const rows=[],P=o.points;
 for(let i=1;i<P.length;i++){
  const p=P[i-1],q=P[i],dx=q[0]-p[0],dy=q[1]-p[1],len=hypot(dx,dy);
  if(len<.2)continue;
  for(let j=0;j<Math.ceil(len/.641);j++){
   const t=j/Math.ceil(len/.641),x=p[0]+dx*t,y=p[1]+dy*t;
   if(y> -77.4||y< -106.5)continue;
   const crown=Math.min(1,(-77.4-y)*.38,(y+106.5)*.24),w=p[3]+(q[3]-p[3])*t;
   const at=(u,h)=>{
    const pn={x:x+dy/len*(w+u),y:y-dx/len*(w+u)};
    const v=gradeProfile(o,pn.x,pn.y);
    return [pn.x,v.floor+h,pn.y];
   };
   rows.push({x,y,a:at(-.037,-.068),m:at(.53*crown,-.25*crown-.063),
    b:at(1.42*crown,-.39*crown-.065),bottom:at(1.68*crown,-.91*crown-.11),crown});
  }
 }
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  b.facet([p.a,q.a,q.m,p.m],'59666a',true,0,.81+.13*sin(i*.71)**2);
  b.facet([p.m,q.m,q.b,p.b],q.y< -98.13?'53614f':'434f59',true,0,.91);
  b.facet([p.b,q.b,q.bottom,p.bottom],'46514e',false,0,.82);
  if(q.crown<.81||q.y> -92.82||i%4!==1)continue;
  const [x,h,y]=q.b;
  for(let k=0;k<5;k++){
    const u=k*.112-.238,a=[x+u,h+.044,y+u*.27],root=[x+u+.048,h+.055,y+u*.27+.077],
      tip=[x+u+.21,h+.38+.42*cos(i*.93+k*1.83)**2,y-.142+u*.65];
    b.facet([a,root,tip],'5b704e',false,0,.89);b.facet([tip,root,a],'597354',false,0,.82);
  }
 }
}
function slopeNursery(b,o,seed){
 const q=o.points,rows=[],start=seed?6.8:7.2,end=seed?21.1:20.2;
 let at=0;
 for(let j=1;j<q.length;j++){
  const p=q[j-1],z=q[j],d=hypot(z[0]-p[0],z[1]-p[1]);
  if(d<.035)continue;
  const dx=(z[0]-p[0])/d,dy=(z[1]-p[1])/d;
  const steps=Math.max(1,Math.ceil(d/.562));
  for(let k=1;k<=steps;k++){
   const t=k/steps,s=at+d*t;if(s<start||s>end)continue;
   const crown=Math.max(0,Math.min(1,(s-start)*.37,(end-s)*.39));
   const x=p[0]+dx*d*t,y=p[1]+dy*d*t,h=p[2]+(z[2]-p[2])*t,w=p[3]+(z[3]-p[3])*t;
   const sign=seed?1:-1;
   const xy=u=>[x+dy*sign*(w+u),y-dx*sign*(w+u)];
   let rim=.019;
   for(let n=0;n<22;n++){
    const v=xy(rim);
    if(gradeProfile(o,...v).edge<-.052)break;
    rim+=.072;
   }
   const lerpHeight=(delta,height)=>{
    const [u,v]=xy(rim+delta*crown);
    return [u,h+height*crown-.033,v];
   };
   rows.push({s,crown,a:lerpHeight(-.15,-.08),b:lerpHeight(.39,-.34),
    c:lerpHeight(.97,-.37),d:lerpHeight(1.42,-.58),e:lerpHeight(2.165,-.63),
    foot:lerpHeight(2.51,-1.41)});
  }
  at+=d;
 }
 const layer=seed?['687558','867d55','5b6846','7d7853','4c5d4a']:['576f61','77806a','4e6b62','6d7d70','43594e'];
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],z=rows[j],segments=['a','b','c','d','e','foot'];
  for(let k=1;k<segments.length;k++){
   const p=segments[k-1],q=segments[k];
   b.facet([a[p],z[p],z[q],a[q]],layer[k-1],true,0,.935+.05*cos(z.s*.74+k));
  }
  if(seed&&z.crown>.82&&z.s>11.8&&z.s<16.48&&j%4===2){
   const [x,h,y]=z.e,span=.77+.20*cos(z.s*.82);
   // A composed group of trained young stems goes on the same terraced
   // bed, below/outside the surveyed shoulder. Not a row of collideables.
   for(const [k,dx,dy] of [[0,0,0],[1,.17,.118],[2,-.16,.091]]){
    const lift=span*(k?.77:1.17),wind=(k===1?.172:-.10);
    const at=(u,a=0,v=0)=>[x+dx+wind*u+a,h+u*lift,y+dy+.128*u+v];
    const root=at(0),ankle=at(0,.068),mid=at(.66,.031),head=at(1);
    for(const poly of [[root,ankle,mid,head],[root,head,mid,ankle]])b.facet(poly,'3f604d',false,0,.91);
    for(let p=0;p<3;p++){
     const d=p%2?-1:1,u=.28+p*.216,left=at(u),right=at(u+.07,d*.239,.02),tip=at(u+.21,d*.426,.072),vein=at(u+.107,d*.227,-.089);
     const leaf=[left,right,tip,vein];
     b.facet(leaf,p%2?'566b46':'6e8750',false,0,.94);
     b.facet(leaf.toReversed(),'596e49',false,0,.88);
    }
   }
  }
  if(z.crown<.58||j%3===0)continue;
  // Flora joins the dark wet face and stays below or beyond actual walking.
  // A small repeated sedge bed, not a row of independent decorative props.
  const [x,h,y]=z.d;
  for(let k=0;k<5;k++){
   const u=k*.117-.24,v=k*.098-.19,a=.24+.266*Math.sin(j*.64+k*1.18)**2;
   const p=[x+u,h+.008,y+v],stem=[x+u+.025,h+.013,y+v+.061],tip=[x+u+.184,h+a,y+v+.142];
   const c=seed?(k%2?'77894d':'687f55'):(k%2?'6d8f68':'5e7a59');
   b.facet([p,stem,tip],c,false,0,.91);b.facet([tip,stem,p],c,false,0,.89);
  }
 }
}
const terracePlan=way=>{
 const q=way.nursery.points;
 const j=q.findIndex(v=>Math.abs(v[2])>=.7&&v[3]>3.8);
 if(j<0)return null;
 const f=q[j],s=q[j+1],d=hypot(s[0]-f[0],s[1]-f[1]),dx=(s[0]-f[0])/d,dy=(s[1]-f[1])/d;
 const u=way.slug===seedTerrace?-2.43:2.34;
 return {x:f[0]+dy*u,y:f[1]-dx*u,grade:way.nursery};
};
export function seedRelief(b,way,warm){
 const p=terracePlan(way);
 if(!p)return;
 if(way.slug===rainTerrace)return catchSeeds(b,p,warm);
 const at=(r,a,h=.014)=>{
   const x=p.x+r*cos(a),y=p.y+r*sin(a),q=gradeProfile(p.grade,x,y);
   return q.edge>.12?[x,q.floor+h,y]:null;
 };
 for(let i=0;i<7;i++){
  const a=2*Math.PI*i/7;
  const row=[at(.28,a-.18),at(.62,a-.29),at(1.14,a-.12),at(1.28,a),at(1.14,a+.12),at(.62,a+.29),at(.28,a+.18)];
  if(row.every(Boolean))b.facet(row,warm?'b6ac7c':'746b55',true,0,warm?1.04:.90);
 }
 // Slender, repeated irrigation marks lie on the recess, not on the
 // only walkable line. One old circular well remains readable beyond.
 for(let i=0;i<35;i++){
  const a=2*Math.PI*i/35,g=2*Math.PI*(i+1)/35,p=[at(1.56,a),at(1.56,g),at(1.501,g),at(1.501,a)];
  if(p.every(Boolean))b.facet(p,warm?'a4a178':'4a5447',true,0,.94);
 }
}
export function mountNursery(way,batch,light,pool){
 if(way.slug===starSeedCourse)return mountSeedRun(way,batch,light,nurserySurface);
 const root=new T.Group(),b=batch();
 root.name=way.slug;
 nurserySurface(b,way);
 const floor=light.material();
 if(way.slug===seedTerrace){
  const bank=batch();dawnSlope(way.nursery,bank);dawnEarth(floor);
  root.add(bank.bake(light.material()));
 }
 const bank=way.slug===rainTerrace?batch():null;
 dawnLanding(floor,way,bank,pool);
 dewMouth(floor,way);
 if(bank)root.add(bank.bake(light.material()));
 root.add(b.bake(floor));
 if([seedTerrace,rainTerrace].includes(way.slug)){
  const grave=batch(),visible=batch();seedRelief(grave,way,false);seedRelief(visible,way,true);
  const dull=grave.bake(light.material()),awake=visible.bake(light.material());root.add(dull,awake);
  const roots=way.slug===seedTerrace?mountGardenRoot(root,batch,light):null;
  root.userData.drawNursery=(s,f)=>{
   const done=s.tide.arc?.workshops?.includes('Petals');
   dull.visible=!done;awake.visible=!!done;
   roots?.(s);setDewWash(floor,s,f?.reduced);return [];
  };
 }
 if(way.slug===seedReturn)root.userData.drawNursery=(s,f)=>{setDewWash(floor,s,f?.reduced);return [];};
 const timber=()=>{const b=batch();return {facet:(p,c,...args)=>b.facet(p,stain(c),...args),bake:m=>b.bake(m)};};
 const house=mountSeedhouse(way,way.slug===seedTerrace?timber:batch,light);if(house)root.add(house);
 return root;
}
