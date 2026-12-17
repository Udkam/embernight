import * as T from '../../vendor/three.min.js';
import {coldBench,kilnAt,kilnFloor} from './kiln-way.js';
import {draftDoor,draftLever,draftPhase,draftHalf,yardHalf,kilnTower} from './kiln-spine.js';

const {abs,atan2,ceil,cos,sin,PI,hypot,min,max}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;

function cross(a,b){
 const x=b.x-a.x,y=b.y-a.y,n=hypot(x,y)||1;
 return [-y/n,x/n];
}
function edges(points){
 const n=points.slice(1).map((p,i)=>cross(points[i],p));
 return points.map((p,i)=>{
  const a=n[i-1]||n[i],b=n[i]||a,x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
  const len=max(.71,x*b[0]+y*b[1]);
  return {...p,u:x/len,v:y/len};
 });
}
const fly=(p,w,h=0)=>[p.x+p.u*w,p.h+h,p.y+p.v*w];
const xyz=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),h:lerp(a.h,b.h,t),u:lerp(a.u,b.u,t),v:lerp(a.v,b.v,t)});
const silt={
 vault:['716257','827466','554b46','423a35','88715b','aa8f72'],
 cold:['7b7968','878573','576051','3b4542','8b835d','ad986b'],
 rise:['9d6d52','ac7b58','774d39','493331','b28456','c09b6c'],
 service:['8e7158','987a5c','644f40','493934','9d7354','af9676'],
};
function strata(b,paths,w,kind){
 const [floor,slip,seam,bed,skirt,chalk]=silt[kind],p=edges(paths);
 const ridge=kind==='rise'||kind==='service',cold=kind==='cold';
 for(let i=1;i<p.length;i++){
  const a=p[i-1],z=p[i],len=hypot(z.x-a.x,z.y-a.y),n=ceil(len/(cold?1.62:2.14));
  for(let j=0;j<n;j++){
   const q=xyz(a,z,j/n),r=xyz(a,z,(j+1)/n);
   const shape=(k,h)=>[fly(q,k,h),fly(r,k,h),fly(r,-k,h),fly(q,-k,h)];
   b.facet(shape(w,-.034),floor,true,0,.92+.15*sin(i*2.71+j*1.53));
   // Long hand-dragged slip and darker foot-worn margins, not a road stripe.
   for(const side of [-1,1]){
    const off=(w-.22+(ridge?.061:.074)*sin(i+j*1.12))*side;
    const band=[fly(q,off,.002),fly(r,off+side*.021,.004),fly(r,off*.69,.002),fly(q,off*.71,.002)];
    b.facet(band,side>0?slip:seam,true,0,.81+.18*cos(j+i));
    const a1=fly(q,side*w,-.024),b1=fly(r,side*w,-.024);
    const foot=q2=>[q2[0]+(q2===a1?q.u:r.u)*side*(ridge?.63:.19),q2[1]-(ridge?2.19:1.43),
      q2[2]+(q2===a1?q.v:r.v)*side*(ridge?.63:.19)];
    let face=[a1,b1,foot(b1),foot(a1)];
    if(side<0)face.reverse();
    b.facet(face,bed,false,0,.79+.158*sin(i*.91+j*.51));
    const rail=(h,stretch)=>[fly(q,side*(w+stretch),h),fly(r,side*(w+stretch*.96),h)];
    if(cold||ridge||j%2===0){
     let ledge=[...rail(-.036,.025),...rail(-.166,.028).reverse()];
     if(side<0)ledge.reverse();
     b.facet(ledge,skirt,false,0,ridge?.93:.78);
    }
   }
   if((j+i)%3===0){
    const m=xyz(q,r,.39),v=xyz(q,r,.436),s=j%2?1:-1;
    b.facet([fly(m,-w*.83*s,.005),fly(v,-w*.82*s,.004),fly(v,w*.29*s,.004),
      fly(m,(w*.28-.115)*s,.004)],chalk,true,0,.71);
   }
  }
 }
}
function rockBank(b,way){
 const v=way.kind==='vault',len=way.len;
 const steps=v?[6.91,9.45,12.13,14.91,17.94,20.91,24.41]:[6.82,8.76,11.12,13.81,16.45,18.81,20.19];
 const margins=v?[.81,1.73,2.33,2.63,2.75,1.91,.71]:[.63,1.43,2.39,2.79,2.80,1.54,.67];
 const hand=edges(steps.map(d=>kilnAt(way,min(len,d))));
 // Tall far-bank strata fall away from the walk. On the front face only the
 // raised flue has additional projecting ribs; the cold vault's side stays open.
 for(const side of v?[-1]:[-1,1]){
  const ribs=hand.map((p,i)=>{
   const u=way.half*side,m=margins[i],h=(v?1.14:.66)*m-(side===1?.44:0);
   return [
    fly(p,u+.061*side,-.132),fly(p,u+side*m*.52,.31+h*.51),
    fly(p,side*(way.half+m),.042+h),
    fly(p,side*(way.half+m+(v?1.12:1.01)),.086+h*.92+.17*cos(i*1.19)),
    fly(p,side*(way.half+m+(v?2.76:1.84)),-.24+h*.71),
    fly(p,side*(way.half+m+2.55+.42*cos(i*1.76)),-2.78),
   ];
  });
  for(let i=1;i<ribs.length;i++)for(let layer=1;layer<ribs[i].length;layer++){
   const a=[ribs[i-1][layer-1],ribs[i][layer-1],ribs[i][layer],ribs[i-1][layer]];
   if(side===1)a.reverse();
   b.facet(a, (v?['695749','796048','725843','65483b','483731']:['926a49','8b6243','7d4b3c','683e35','51433a'])[layer-1],
     layer<5,0,1-.126*abs(sin(i*1.42+layer*.34)));
  }
 }
}
function mountainCut(b,trail,half,side,crest,bank){
 const p=edges(trail),ridges=p.map((t,i)=>{
  const a=crest[i],w=bank[i],near=side*half;
  return [
   fly(t,near+.024*side,-.14),
   fly(t,near+.41*side,.34+min(.91,a*.37)),
   fly(t,near+side*w*.57,.61+a*.73),
   fly(t,near+side*w,a),
   fly(t,near+side*(w+1.79+(i%2)*.41),a-.78),
   fly(t,near+side*(w+3.34+.65*cos(i*1.78)),-2.29),
  ];
 });
 const pigment=['654e41','8c634a','a57756','816047','60493e'];
 for(let i=1;i<ridges.length;i++){
  const r=ridges[i-1],s=ridges[i];
  for(let j=1;j<r.length;j++){
   const face=[r[j-1],s[j-1],s[j],r[j]];
   if(side>0)face.reverse();
   b.facet(face,pigment[j-1],j<5,0,.82+.14*cos(j+1.15*i));
  }
 }
}
function coldWall(b){
 const p=[
  [391.13,46.09,-.29],[392.76,47.73,.04],[394.85,48.38,.38],[396.70,49.02,.202],
  [398.54,48.15,.49],[399.97,46.57,.29],[400.76,44.25,-.04],
 ];
 for(let i=1;i<p.length;i++){
  const a=p[i-1],z=p[i],wrap=(q,o,h)=>[q[0]+o*.38,h,q[1]+o*.51];
  for(const [low,high,paint] of [[-1.40,-.65,'483e37'],[-.65,-.18,'766952'],[-.18,.18,'9c8368']]){
   const l0=wrap(a,0,min(low,a[2])),l1=wrap(z,0,min(low,z[2])),
     h0=wrap(a,.07,min(high,a[2])),h1=wrap(z,.07,min(high,z[2]));
   b.facet([l0,l1,h1,h0],paint,false);
   b.facet([h0,h1,wrap(z,1,min(high,z[2])-.047),wrap(a,1,min(high,a[2])-.039)],paint,true);
  }
 }
}
export function mountKilnWay(way,batch,light,parts){
 const group=new T.Group(),q=way.kiln,b=batch(),beads=[];
 const clay=light.material();clay.uniforms.bakedClay.value=q.cold?.62:.86;
 group.name=q.kind==='vault'?'冷窑拱腹':'窑脊升道';
 strata(b,q.deck,q.half,q.kind);
 if(q.cold){
  strata(b,q.cold,1.92,'cold');
  strata(b,q.yard,yardHalf,'cold');
  const apron=edges(q.yard);
  // South of the actual yard the clay cuts steeply down to water.
  mountainCut(b,apron,yardHalf,1,[.12,.19,.32,.48,.57],[.61,1.54,2.05,1.68,.88]);
  coldWall(b);
  rockBank(b,q);
 }else{
  strata(b,q.draft,draftHalf,'service');
  // The front edge is the deep face of the same kiln, rather than two
  // platforms. The back serves as the carved shoulder next to the old court.
  mountainCut(b,q.draft,draftHalf,1,[.12,.81,1.55,2.02,1.97,1.52,.74],[1.48,2.82,3.24,3.97,3.48,2.93,1.92]);
  mountainCut(b,q.draft,draftHalf,-1,[.24,1.01,2.38,2.089,1.63,1.18,.72],[.53,1.08,2.02,2.49,2.64,1.82,.78]);
  // This steep shoulder ties the west loading terrace into the east hill.
  // It stays below the edges of the two actual walking strips.
  const spur=[[397.77,48.91,-.61],[401.72,48.29,.42],[405.52,50.08,.95],
    [405.91,53.38,.48],[402.55,54.03,.19],[399.52,51.9,-.72]];
  const rock=[402.7,1.18,51.10];
  for(let i=0;i<spur.length;i++){
    const a=spur[i],z=spur[(i+1)%spur.length];
    b.facet([[a[0],a[2],a[1]],[z[0],z[2],z[1]],rock],
      i%2?'785d49':'87674e',true,0,.88+.07*cos(i));
  }
  const main=q.deck.slice(1,-1);
  mountainCut(b,main,q.half,1,[.11,.29,.73,1.34,.51],[1.03,1.25,1.62,1.55,.71]);
 }
 group.add(b.bake(clay));
 const object=(id,x,y,h,yaw=0,scale=1,material=clay)=>{
  const n=parts[id].clone(true);n.position.set(x,h,y);n.rotation.y=PI*.5-yaw;n.scale.setScalar(scale);
  n.visible=true;n.traverse(o=>{if(o.isMesh)o.material=material;});
  group.add(n);return n;
 };
 let roof=null,veil=null,door=null,leaf=null,lever=null,dial=null;
 if(q.kind==='vault'){
  const mouth=kilnAt(q,12.82),end=kilnAt(q,19.08),mid=kilnAt(q,15.95);
  object('KilnPortal99',mouth.x,mouth.y,mouth.h,mouth.yaw);
  object('KilnPortal99',end.x,end.y,end.h,end.yaw,.996);
  veil=light.material();veil.uniforms.bakedClay.value=.57;veil.transparent=true;veil.depthWrite=false;
  roof=object('KilnBarrel99',mid.x,mid.y,mid.h,atan2(end.y-mouth.y,end.x-mouth.x),1,veil);
  object('KilnColdBowl99',coldBench.x,coldBench.y,coldBench.floor,-.53);
  beads.push({x:mouth.x-.41,y:mouth.y+.45,z:mouth.h+2.62,w:.51},
    {x:coldBench.x,y:coldBench.y,z:-.34,w:.49});
 }else{
  object('KilnSpineTower100',kilnTower.x,kilnTower.y,kilnTower.h,kilnTower.yaw,1.11);
  door=object('KilnDraftFrame100',draftDoor.x,draftDoor.y,draftDoor.h,draftDoor.yaw);
  leaf=door.getObjectByName('KilnDraftLeaf100');
  lever=object('KilnDraftWheel100',draftLever.x,draftLever.y,draftLever.floor,.064,.86);
  dial=lever.getObjectByName('KilnDraftDial100');
  beads.push({x:kilnTower.x,y:kilnTower.y,z:kilnTower.h+2.51,w:.81},
   {x:draftDoor.x,y:draftDoor.y,z:draftDoor.h+1.73,w:.41});
 }
 group.userData.drawKiln=(s,f)=>{
  const at=kilnFloor([way],s.p,.01,s.p.floor);
  if(roof){
   const inside=at&&(at.lane==='cold'||s.p.x>391.5&&s.p.x<399.92);
   veil.uniforms.fade.value=inside?.14:1;
   // Write depth normally when seen from outside; the roof is a solid object.
   veil.depthWrite=!inside;
   roof.renderOrder=inside?2:0;
  }
  const draft=draftPhase(s),op=draft*draft*(3-2*draft);
  if(leaf)leaf.position.y=op*2.83;
  if(dial)dial.rotation.z=-op*1.763;
  group.userData.receipt={kind:q.kind,foot:at?.floor??null,lane:at?.lane??null,
    roof:veil?.uniforms.fade.value??null,door:leaf?.position.y??null,draft:lever?draft:null};
  return beads;
 };
 return group;
}
