import * as T from '../../vendor/three.min.js';
import {beastCrossing,beastEarth,beastNeckLive,buildBeastShoulder} from './beast-apron.js';
import {groveBank,groveAllowed,groveStone,buildRootOverlook} from './grove-bank.js';
import {groveRidgePaint} from './grove-wash.js';
import {stain} from '../ebb/festival-joinery.js';
import {areas,inside} from '../land.js';
import {contourSkin} from '../terrain-skin.js';
import {oilFloorMaterial} from './oil-surface.js';
import {beam} from './upper-craft.js';
import {quayWash} from '../shore-pigment.js';
import {tubePose} from './pipe-echo.js';
import {freightRoad,marketRoad,townBounds,section,townFreight,freightGate,marketHall,marketPosts} from './town-layout.js';

const {sin,cos,hypot,abs,min,max}=Math;
const terra={FreightCut:['544f44','676655','444b45'],EaveLane:['706252','8c7f66','554c42'],GroveRootBank:['514d3e','645e4b','4c493e'],BeastEarthenNeck:['44554b','526157','444d46']};
export function buildTownSurface(to,way){
 const [bank,skin,foot]=terra[way.id],b=townBounds(way);
 // The old through-road has no parapet inside either of the adjoining
 // rooms. A vertical skirt there used to leave a dotted seam in the mud.
 const surface=way!==groveBank?to:{facet(points,colour,up,glow,shade){
  if(!up){
   const [x,,y]=points[0];
   if(inside(areas.Grove,{x,y},-.071)||inside(areas.Ink,{x,y},-.071))return;
  }
  to.facet(points,colour,up,glow,shade);
 }};
 contourSkin(surface,{bounds:[b[0]-.17,b[1]+.18,b[2]-.17,b[3]+.18],pitch:way===groveBank?.132:.19,
  // Shared skins use a 35 mm setback. Let this crest overlap the
  // contiguous basin slightly, so neither rim cuts a line through it.
  sample(x,y){
   const q=section(way,x,y);
   // The level inside bend settles under the existing runnel at the
   // bell. Its dye stain must remain visible over the ridge material.
   if(way===groveBank)q.floor+=x> -51&&y>21&&inside(areas.Grove,{x,y},.25)?.009:.039;
   return q;
  },
  footer:way===groveBank?stain('293b34'):foot,drop:way===groveBank?5.88:way.guard?1.61:2.22,
  paint(points){
   const p=points[0];
   // Fine mottling, never area-sized checkerboard tiles or lane arrows.
   if(way===groveBank)return groveStone(p);
   if(way===beastCrossing)return beastEarth(p);
   return {colour:p.edge>.53?skin:bank,shade:.962+.036*sin(p.x*.682+p.y*.492)+.021*cos(p.y*1.884)};
  },
 });
}
const quad=(b,a,u,v,w,c,shade=1,lit=0)=>b.facet([a,u,v,w],c,true,lit,shade);
function post(b,x,y,f,top,rx,ry,col){
 const p=[[x-rx,y-ry],[x+rx,y-ry],[x+rx,y+ry],[x-rx,y+ry]];
 b.cap(p,top,col);p.forEach((a,i)=>b.side(a,p[(i+1)%4],f,top,col,.89+(i%3)*.055));
}
function ledge(b,way,sign){
 // The retaining wall is assembled in the land's own footprint; its face
 // does not claim a second playable floor or cross the interior at seams.
 const p=way.points;
 for(let i=3;i<p.length-1;i++){
  const a=p[i-1],z=p[i],l=hypot(z[0]-a[0],z[1]-a[1]);
  const normal=[sign*(z[1]-a[1])/l,sign*(a[0]-z[0])/l];
  const q=(p,h)=>[p[0]+normal[0]*(p[3]+h),p[1]+normal[1]*(p[3]+h)];
  const f=q(a,.07),t=q(z,.07),ff=q(a,.43),tt=q(z,.43);
  const aH=a[2]+.15,zH=z[2]+.15;
  quad(b,[f[0],aH,f[1]],[t[0],zH,t[1]],[tt[0],zH+.16,tt[1]],[ff[0],aH+.16,ff[1]],'5f5e50',.94);
  b.facet([[f[0],a[2]-1.11,f[1]],[t[0],z[2]-1.11,t[1]],[t[0],zH,t[1]],[f[0],aH,f[1]]], '494f46',false,0,.93);
 }
}
// Follow the actual grade at every edge, including the uneven seams to
// the old quay. The course crowns remain flush with the foot survey.
function courses(b,way){
 const path=way.points;
 const tiles=way===marketRoad?['6f6a57','756552','736757','786a57']:['40524b','48554d','46514c','48544d'];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],q=path[i],dx=q[0]-a[0],dz=q[1]-a[1],d=hypot(dx,dz);
  const count=Math.ceil(d/(way.guard?1.23:.69));
  const point=(u,v)=>{
   const w=(((1-u)*a[3]+u*q[3])-.151)*v;
   const x=a[0]+u*dx+w*dz/d,z=a[1]+u*dz-w*dx/d;
   return [x,section(way,x,z).floor+.006,z];
  };
  for(let j=0;j<count;j++){
   const start=(j+.014)/count,end=(j+.986)/count;
   const cut=.267*sin(1.373*i+2.12*j);
   for(const [k,m] of [[-1,cut-.009],[cut+.009,1]]){
    const p=point(start,k),r=point(start,m),s=point(end,m),u=point(end,k);
    quad(b,p,r,s,u,tiles[(i+j+(m===1?2:0))%4],1+.031*sin(i+j*2.64));
   }
  }
 }
}
function freightSet(frame,leaf){
 ledge(frame,freightRoad,1);
 const {x,y,floor,half}=freightGate;
 for(const v of [-half-.16,half+.16]){
  post(frame,x,y+v,floor-.24,floor+1.815,.253,.166,'483930');
  post(frame,x,y+v,floor+1.443,floor+1.621,.291,.202,'b6874c');
 }
 // A sliding grille stows in the north wall. Keep the lintel out of this
 // oblique sightline; seen edge-on it hid even the open passage.
 const pocket=y-half-.295;
 post(frame,x,pocket,floor-.081,floor+1.841,.421,.297,'34453f');
 for(const v of [-1.423,-.949,-.474,0,.474,.949,1.423])
   post(leaf,x,y+v,floor+.072,floor+1.467,.092,.069,'463528');
 for(const h of [.132,1.36])post(leaf,x,y,floor+h,floor+h+.152,.149,half,'b88142');
 for(const j of [-1,1]){
  beam(leaf,[x+.097,floor+.842,y],[x+.097,floor+1.373,y+j*1.47],.087,'bf8e52',.093,5);
  frame.line([x+j*.168,y-half],[x+j*.168,y+half],.083,floor+.013,'4c4030');
 }
 post(leaf,x,y,floor+.618,floor+1.497,.281,.326,'534338');
 post(leaf,x,y,floor+1.485,floor+1.557,.318,.366,'ad7040');
 leaf.ring([x,y],.224,.129,floor+1.563,'ebbf79',9,.229);
 // Lanterns belong on the pin and entrance, not ad hoc line markers.
 for(const [px,py,h] of [[-11.78,30.74,-1.675],[-15.81,36.89,-2.37]]){
  post(frame,px,py,h-.2,h+.038,.129,.107,'4f4c40');
  frame.cap([[px-.089,py-.08],[px+.089,py-.08],[px+.089,py+.08],[px-.089,py+.08]],h+.044,'d7a97b',.569);
 }
}
const hall=(x,k,h)=>[marketHall.x+.906*x+.423*k,h,marketHall.y-.423*x+.906*k];
function hallSet(frame,roof){
 // Packed-earth porch under locally supported timber bents. One continuous
 // asymmetric tile roof distinguishes the market from the sluice.
 const ends=[-2.76,2.64],crest=4.92,eave=3.42;
 for(const {x:px,y:py,k,u:x} of marketPosts){
  const grade=section(marketRoad,px,py).floor;
  post(frame,px,py,grade-.16,3.61,.121,.124,'514038');
  post(frame,px,py,grade-.04,grade+.24,.174,.179,'716353');
  const p=hall(x,k,3.21),a=hall(x*.73,k,3.64),b=hall(x*.72,k+.11,3.64),q=hall(x,k+.14,3.31);
  quad(frame,p,a,b,q,'735a46');
 }
 for(const [n,c] of [[-1,'675546'],[1,'7b6650']]){
   const p0=hall(n*2.64,ends[0],eave),p1=hall(n*2.64,ends[1],eave);
   const e0=hall(.22,ends[0],crest),e1=hall(.22,ends[1],crest);
   quad(roof,p0,p1,e1,e0,c);
   // Tapered overlapping standing ridges; not separate high-contrast lines.
   for(let i=0;i<=15;i++){
      const k=ends[0]+(ends[1]-ends[0])*i/15,u=hall(n*2.67,k,eave+.026),v=hall(.22,k,crest+.061),
       vv=hall(.22,k+.026,crest+.059),uu=hall(n*2.65,k+.052,eave+.018);
      quad(roof,u,v,vv,uu,n<0?'756151':'897258',.93);
   }
 }
 for(const k of ends){
  const A=hall(-2.13,k,3.54),B=hall(2.13,k,3.54);
  // A deep open gable with three missing ribs frames a real see-through
  // exit. Its shadow leads toward the existing soup stall, not an arrow.
  for(let i=0;i<10;i++){
   const u=-1.96+i*.405,b=.087,top=3.59+1.13*(1-abs(u-.22)/2.18);
   if(i>=4&&i<=6)continue;
   quad(roof,hall(u,k,3.58),hall(u+b,k,3.58),hall(u+b,k,top),hall(u,k,top),'584d43',.949);
  }
  quad(roof,[A[0],A[1]-.1,A[2]],A,B,[B[0],B[1]-.1,B[2]],'4e4035');
 }
 for(const x of [-2.02,2.02]){
  beam(frame,hall(x,-2.553,3.49),hall(x,2.55,3.49),.111,'553928',.134,5);
  beam(roof,hall(x*1.32,-2.813,eave),hall(x*1.32,2.815,eave),.132,'462f24',.137,6);
 }
 beam(roof,hall(.22,-2.967,crest),hall(.22,2.976,crest),.162,'483c35',.149,6);
 for(const [x,k] of [[-1.624,2.11],[1.635,-1.974]]){
  beam(frame,hall(2.021*Math.sign(x),k,3.227),hall(x,k,3.227),.082,'735239');
  beam(frame,hall(x,k,3.283),hall(x,k,2.784),.032,'71583f');
  beam(frame,hall(x,k,2.828),hall(x,k,2.42),.192,'f1b661',.172,8,.651);
  for(const h of [2.423,2.823])beam(frame,hall(x,k,h-.052),hall(x,k,h+.039),.207,'694628',.192,7);
 }
}
export function mountTown(scene,light,batch){
 const root=new T.Group(),mat=light.material(),shade=light.material();
 root.name='UpperThroughStreets101';root.visible=false;scene.add(root);
 mat.uniforms.bakedClay.value=.154;shade.uniforms.bakedClay.value=.155;
 shade.transparent=true;shade.depthWrite=false;shade.side=T.DoubleSide;
 const freight=new T.Group(),market=new T.Group(),grove=new T.Group();const beast=new T.Group();root.add(freight,market,grove,beast);
 let neckBuilt=false;
 let woodBuilt=false;
 let gate=null,roof=null;
 function build(group,way,shape){
   const ground=batch(),superstructure=batch(),moving=batch();
   buildTownSurface(ground,way);shape(superstructure,moving);
   const piece=moving.bake(way.guard?mat:shade);
   const lined=way===marketRoad||way===freightRoad;
   if(lined)courses(ground,way);
   const cedar=way===groveBank?groveRidgePaint(light):null;
   const surface=cedar?.ground??(way===beastCrossing?oilFloorMaterial(light,true):lined?light.material():mat);
   if(lined)quayWash(surface,false);
   const feet=ground.bake(surface),body=superstructure.bake(cedar?.tree??mat);
   if(cedar){feet.name='MoonGroveRidge';body.name='MoonGroveCedar';}
   if(lined)for(const mesh of [feet,body,piece]){
    const rgb=mesh.geometry.attributes.color.array;
    for(let i=0;i<rgb.length;i++)if(i%4!==3)rgb[i]=rgb[i]**2.2;
   }
   group.add(feet,body,piece);
   return piece;
 }
 return (s,t,f,lights)=>{
   const c=f.center,p=s.p,live=s.run&&s.tide?.voyage&&!f.wardrobe&&f.mode!=='title'&&!s.cut;
   root.visible=!!live;
   if(!live)return;
   freight.visible=abs(c.x+13)<c.w*.5+10&&abs(c.z-38)<c.depth+12;
   market.visible=abs(c.x-7.5)<c.w*.5+9&&abs(c.z-12.4)<c.depth+7;
   if(freight.visible){
     if(!gate)gate=build(freight,freightRoad,freightSet);
     const signal=townFreight(s);
     // Follow the actual third knock, including after a frame skip.
     // At the turn into the gate and on restore the gate is already clear.
     const opening=!signal?0:f.reduced||p.x< -8?1:tubePose(s)?.leaves[2]??1;
     gate.scale.z=1-.954*opening;
     gate.position.z=(freightGate.y-freightGate.half-.295)*(1-gate.scale.z);
     if(p.floor<-1.27&&hypot(p.x+11.8,p.y-29)<8)
       lights.push({x:-11.78,y:30.74,z:-1.675,w:.94},{x:-15.81,y:36.89,z:-2.37,w:.73});
   }
   grove.visible=groveAllowed(s)&&abs(c.x+57.6)<c.w*.5+12&&abs(c.z-19.5)<c.depth+12;
   if(grove.visible&&!woodBuilt){
     build(grove,groveBank,(b)=>buildRootOverlook(b,(x,y)=>section(groveBank,x,y)));woodBuilt=true;
   }
   beast.visible=beastNeckLive(s,f)&&abs(c.x+39.3)<c.w*.5+11&&abs(c.z-3.4)<c.depth+11;
   if(beast.visible&&!neckBuilt){
     build(beast,beastCrossing,b=>buildBeastShoulder(b,(x,y)=>section(beastCrossing,x,y)));neckBuilt=true;
   }
   if(market.visible){
     if(!roof)roof=build(market,marketRoad,hallSet);
     const dx=p.x-marketHall.x,dy=p.y-marketHall.y;
     const cross=abs(.906*dx-.423*dy),along=abs(.423*dx+.906*dy);
     const cut=max(0,1-max(cross-1.46,along-1.84,0)/1.12);
     shade.uniforms.fade.value=1-.86*cut;
     if(hypot(dx,dy)<8)for(const [u,k] of [[-1.624,2.11],[1.635,-1.974]]){
      const [x,z,y]=hall(u,k,2.651);
      lights.push({x,y,z,w:1.168});
     }
   }
 };
}
