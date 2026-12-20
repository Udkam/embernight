import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {mountSkyBridge} from './sky-sight-set.js';
import {skyMarker} from './sky-survey.js';
import {moonCrest,umbraCut,turnQuay,eclipseSill} from './observatory-way.js';
import {netWalk,netOpen} from './mayfly-net.js';
import {reedRise} from './mayfly-silt.js';
import {openWaterEdge} from './moon-pool-plan.js';
import {causewayMesh} from './sky-causeway.js';
import {buildSilverCrest,silverCrestMesh} from './silver-basin-path.js';
const {sin,cos,abs,PI,hypot}=Math;
function gallery(b,o){
 const at=(r,y,h)=>{
   const p={x:skyMarker.x+r*cos(y),y:skyMarker.y+r*sin(y)};
   return [p.x,gradeProfile(o,p.x,p.y).floor+h,p.y];
 };
 // One imperfect small sighting ring in the stone at the tally, not a
 // competing whole-screen symbol; the plate is the only interactive object.
 for(let n=0;n<26;n++){
  if(n===6||n===7||n===20||n===21)continue;
  const a=n*PI/13,z=(n+1)*PI/13;
  b.facet([at(1.27,a,.047),at(1.27,z,.047),at(1.198,z,.048),at(1.198,a,.048)],'a59871',true,0,.935);
 }
}
// A continuous earth crest. The reeds belong to the floodplain side,
 // not the play area; empty the roll-over shoulder for the real route.
function reedEdge(b,o){
 const q=o.points,side=-1;
 for(let j=2;j<q.length-3;j++){
  const [x,y,h,w]=q[j],v=q[j+1],n=hypot(v[0]-x,v[1]-y);
  if(n<.63)continue;
  const dx=(v[0]-x)/n,dy=(v[1]-y)/n;
  const pt=(u,k,height)=>{
   const px=x+u*dx+dy*k,py=y+u*dy-dx*k;
   const g=gradeProfile(o,px,py);
   return [px,g.floor+height,py];
  };
  for(let i=0;i<4;i++){
   const f=.12+i*.212,u=n*f,actual=w+(v[3]-w)*f,k=side*(actual-.227-.113*sin(i*.794+j));
   const h=.092+.083*sin(i*1.78+j*2.04);
   const a=pt(u-.058,k,.028),z=pt(u+.064,k,.028),tip=pt(u+.165,k+.086,h+.034);
   b.facet([a,z,tip],'495d48',false,0,.86);b.facet([tip,z,a],'495d48',false,0,.83);
  }
 }
}
function moonMeridian(b,o){
 // A worn angle scale cut in the load-bearing shoulder. It is not a
 // separate ledge or interactable mark; every vertex samples the same tread.
 const at=(angle,r)=>{
  const x=254.25+r*cos(angle),y=-54.12+r*sin(angle),g=gradeProfile(o,x,y);
  return {x,y,g,v:[x,g.floor+.041,y]};
 };
 const a0=.18,a1=3.01,n=32;
 for(let i=0;i<n;i++){
  const a=a0+(a1-a0)*i/n,c=a0+(a1-a0)*(i+1)/n;
  const p=[at(a,2.16),at(c,2.16),at(c,2.205),at(a,2.205)];
  if(p.every(q=>q.g.edge>.53))b.facet(p.map(q=>q.v),'a3a097',true,0,.89);
 }
 for(let i=0;i<=8;i++){
  const a=a0+(a1-a0)*i/8,r=i%4===0?1.88:2.04;
  const p=[at(a-.012,r),at(a+.012,r),at(a+.012,2.225),at(a-.012,2.225)];
  if(p.every(q=>q.g.edge>.53))b.facet(p.map(q=>q.v),'a3a097',true,0,.91);
 }
}
function eclipseWall(b,o){
 // Dressed retaining shoulders rise from the lip of the real scored
 // descent. Open overhead: neither the player nor the camera enters brick.
 const q=o.points,side=1;
 for(let j=1;j<q.length-1;j++){
  const a=q[j],z=q[j+1],ux=z[0]-a[0],uy=z[1]-a[1],len=hypot(ux,uy);
  if(len<.32||a[2]>-.30||z[2]>-.29)continue;
  const mix=(x,y,t)=>x+(y-x)*t;
  const at=(t,d,h)=>{
   const w=(mix(a[3],z[3],t)+d)*side;
   return [mix(a[0],z[0],t)+uy/len*w,mix(a[2],z[2],t)+h,mix(a[1],z[1],t)-ux/len*w];
  };
  let d=.20;
  while(d<1.2&&[0,.21,.48,.72,1].some(t=>{const p=at(t,d,0);return gradeProfile(o,p[0],p[2]).edge>-.09;}))d+=.12;
  if(d>=1.2)continue;
  const top=t=>.29+.94*Math.min(1,Math.abs(mix(a[2],z[2],t)));
  const mud='474b59',stone='686470';
  b.facet([at(0,d-.40,-.44),at(1,d-.40,-.44),at(1,d+.29,-.44),at(0,d+.29,-.44)],mud,true,0,.80);
  b.facet([at(0,d,-.59),at(1,d,-.59),at(1,d,top(1)),at(0,d,top(0))],mud,false,0,.91);
  b.facet([at(0,d,top(0)),at(1,d,top(1)),at(1,d+.31,top(1)+.08),at(0,d+.31,top(0)+.08)],stone,true,0,.95);
  const cut=.28+.11*cos(j*1.65);
  b.facet([at(.04,d-.012,cut),at(.96,d-.012,cut),at(.96,d-.012,cut+.035),at(.04,d-.012,cut+.035)],'737080',false,0,.84);
 }
}
// A solid viewing threshold occupies the very short gap between the
// two existing observatory banks. It stays flat to preserve their shared
// floor; the wider stone shoulder reads as somewhere a person may stand.
const sillTones=Array.from({length:13},(_,i)=>[.37+.083*i/12,.389+.065*i/12,.454+.06*i/12].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''));
function eclipseThreshold(b,o){
 const a=o.points[0],z=o.points.at(-1),dx=z[0]-a[0],dy=z[1]-a[1],n=hypot(dx,dy);
 const at=(s,k,z=.006)=>[a[0]+(dx*s+dy*k)/n,z,a[1]+(dy*s-dx*k)/n];
 const sample=(s,k)=>{
  const p=at(s,k);return gradeProfile(o,p[0],p[2]).edge;
 };
 function strip(d,e,l,r,tone,shade){
  if([[d,l],[d,r],[e,l],[e,r]].every(([t,k])=>sample(t,k)>.24))
   b.facet([at(d,l),at(e,l),at(e,r),at(d,r)],tone,true,0,shade);
 }
 // Modest inlaid brass meridian, not another screen-wide medallion over
 // either courtyard. The compass line is old work, never a destination.
 for(let d=4.85;d<7.45;d+=.13){
  for(const w of [-1.24,1.24])strip(d,d+.13,w-.035,w+.035,'a69380',.96);
  if(Math.abs(d-6.21)<.57)strip(d,d+.13,-1.15,1.15,'79747b',.88);
 }
 for(const y of [4.86,5.07,7.31,7.49])for(let k=-1.57;k<1.54;k+=.31)
  strip(y,y+.049,k,k+.31,'747b8a',.90);
 for(const sign of [-1,1]){
  // The retaining rim is outside the entire signed support—including
  // the newly usable shoulder—and only stands over the exposed reach.
  let previous=null;
  for(let s=4.86;s<=7.54;s+=.205){
   let k=2.2;
   while(k<5.6&&sample(s,sign*k)>-.102)k+=.073;
   const lip=at(s,sign*k,.255),toe=at(s,sign*k,-1.61),cap=at(s,sign*(k+.24),.312);
   const q={lip,toe,cap};
   if(previous){
    const p=previous;
    b.facet([p.toe,q.toe,q.lip,p.lip],'474653',false,0,.91);
    b.facet([p.lip,q.lip,q.cap,p.cap],'807781',true,0,.91);
   }
   previous=q;
  }
 }
}
export function buildObservatory(b,way){
 const o=way.observatory,[a,c,d,e]=o.bounds,net=way.slug===netWalk,moon=way.slug===moonCrest,cut=way.slug===umbraCut,quay=way.slug===turnQuay,sill=way.slug===eclipseSill;
 if(moon){buildSilverCrest(b,way);moonMeridian(b,o);return;}
 contourSkin(b,{bounds:[a-.18,c+.18,d-.18,e+.18],pitch:.17,footer:sill?'45445a':net?'4e5b56':cut?'424651':quay?'3b4758':'4c4961',drop:net?1.11:quay?2.41:3.18,
  sample:(x,y)=>{
   const q=gradeProfile(o,x,y);
   // The buried circular survey cap of the moon ramp once projected
   // through the movement below the ship's glass. Cut only the part
   // hidden inside the deck, well before its exposed lip.
   const underDeck=quay?y-way.points.at(-1)[1]-.361:Infinity;
   const edge=(quay||sill||cut)?Math.min(q.edge,openWaterEdge(x,y),underDeck):q.edge;
   return {...q,edge,floor:q.floor+.033};
  },
  paint(tri){
   const p=tri[0],seam=abs(sin((p.x*.782+p.y*.62)*3.481));
   return {colour:sill?(p.edge<.52?'525663':sillTones[Math.max(0,Math.min(12,Math.round((p.x-234.77)*3.57)))]):net?(p.edge<.53?'4c6259':'566452'):cut?(p.edge<.64?'626171':p.floor<-.8?'565964':'656a70'):quay?(p.edge<.32?'4e5661':p.edge<.64?'656872':p.floor>.60?'5e6878':'5d6976'):p.edge<.58?'827666':p.floor>1.15?'756d73':'726e67',
      shade:quay?
       .91+.078*cos(Math.floor((p.y-p.x*.43)/1.41)*1.77+Math.floor((p.x+p.y*.62)/2.96)*2.104)
        -(Math.abs(Math.sin((p.y-p.x*.43)*PI/1.41))<.10?.12:0)
       :.92+.054*cos(p.x*1.17+p.y*.85)-(seam<.028?.094:0)};
  }
 });
 if(sill)eclipseThreshold(b,o);else if(net)reedEdge(b,o);else if(cut)eclipseWall(b,o);else if(!quay)gallery(b,o);
}
export function mountObservatory(way,batch,light,parts,mat){
 const root=new T.Group(),b=batch();root.name=way.slug;
 buildObservatory(b,way);
 const bank=way.slug===netWalk,seed=bank?way.observatory.points[6]:null;
 let lamp=null;
 if(seed){
   const [x,y,h,w]=seed,[k,v]=way.observatory.points[7],n=hypot(k-x,v-y);
   const p=[x-(v-y)/n*(w+.51),y+(k-x)/n*(w+.51)];
   const cap=(width)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[p[0]+u*width,p[1]+v*width]);
   const foot=cap(.282),face=cap(.222);
   const bracket=(a,f,w)=>[p[0]+(k-x)*a/n+(v-y)*w/n,h+f,p[1]+(v-y)*a/n-(k-x)*w/n];
   // A single deep stone corbel joins the lamp to its quay edge, rather
   // than drawing scenery slabs alongside the other, original bridge.
   for(const z of [-.246,.246]){
    const f=[bracket(z,-.57,.83),bracket(z,-.08,.83),bracket(z,-.08,-.294),bracket(z,-.27,-.294)];
    b.facet(f,'4c514c',false,0,.89);b.facet(f.toReversed(),'4f5148',false,0,.93);
   }
   b.facet([bracket(-.246,-.08,.83),bracket(.246,-.08,.83),bracket(.246,-.08,-.294),bracket(-.246,-.08,-.294)],'6b6655',true,0,.94);
   for(let i=0;i<4;i++){
    b.side(foot[i],foot[(i+1)%4],h-.52,h+.29,'554b43',.92);
    b.side(face[i],face[(i+1)%4],h+.29,h+.511,'7b6c57',.95);
   }
   b.cap(face,h+.514,'9f8e72',.14,.92);
   const wick=parts.MayflySixLamps91?.getObjectByName('MayflyWick91_5')?.clone(true);
   if(wick){wick.traverse(q=>{if(q.isMesh)q.material=mat;});
     wick.scale.setScalar(1.25);wick.position.set(p[0],h+.519,p[1]);root.add(wick);
   }
   lamp={x:p[0],y:p[1],z:h+.998,w:.29};
 }
 root.add(way.slug===moonCrest?silverCrestMesh(b,light.material(),way):causewayMesh(b,bank?reedRise(light.material()):light.material(),way));
 const find=mountSkyBridge(way,root,parts,mat);
 root.userData.drawObservatory=(s)=>{
   find(s);
   if(way.slug!==netWalk||!netOpen(s))return [];
   return lamp?[lamp]:[];
 };
 return root;
}
