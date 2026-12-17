import * as T from '../../vendor/three.min.js';
import {beastCrossing,beastEarth,beastNeckLive,buildBeastShoulder} from './beast-apron.js';
import {groveBank,groveAllowed,groveStone,buildRootOverlook} from './grove-bank.js';
import {contourSkin} from '../terrain-skin.js';
import {freightRoad,marketRoad,townBounds,section,townFreight,freightGate,marketHall,marketPosts} from './town-layout.js';

const {sin,cos,hypot,abs,min,max}=Math;
const terra={FreightCut:['544f44','676655','444b45'],EaveLane:['706252','8c7f66','554c42'],GroveRootBank:['514d3e','645e4b','4c493e'],BeastEarthenNeck:['44554b','526157','444d46']};
export function buildTownSurface(to,way){
 const [bank,skin,foot]=terra[way.id],b=townBounds(way);
 contourSkin(to,{bounds:[b[0]-.17,b[1]+.18,b[2]-.17,b[3]+.18],pitch:.19,
  sample:(x,y)=>section(way,x,y),footer:foot,drop:way.guard?1.61:2.22,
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
function freightSet(frame,leaf){
 ledge(frame,freightRoad,1);
 const {x,y,floor,half}=freightGate;
 for(const v of [-half-.16,half+.16]){
  post(frame,x,y+v,floor-.24,floor+3.218,.32,.346,'675b49');
  post(frame,x,y+v,floor+.71,floor+.91,.343,.377,'796d55');
 }
 post(frame,x,y,floor+2.91,floor+3.331,.41,half+.44,'584d42');
 // Real rack and rolled chain housing. The tread gate lifts along the rack,
 // never swings through anyone standing at the mouth.
 post(frame,x-.086,y-1.90,floor+2.51,floor+3.39,.145,.254,'715c44');
 post(frame,x+.048,y-1.90,floor+3.27,floor+3.46,.20,.26,'877254');
 for(const v of [-1.44,-1.074,-.718,-.36,0,.36,.718,1.074,1.44])
   post(leaf,x,y+v,floor+.105,floor+2.724,.085,.073,'655343');
 for(const h of [.22,1.21,2.61])post(leaf,x,y,floor+h,floor+h+.106,.115,half,'7d654c');
 // Lanterns belong on the pin and entrance, not ad hoc line markers.
 for(const [px,py,h] of [[-11.78,30.74,-1.22],[-15.81,36.89,-2.37]]){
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
 const [px,,py]=hall(-1.45,1.46,0);
 post(frame,px,py,2.56,2.79,.11,.11,'c38b60');
}
export function mountTown(scene,light,batch){
 const root=new T.Group(),mat=light.material(),shade=light.material();
 root.name='UpperThroughStreets101';root.visible=false;scene.add(root);
 mat.uniforms.bakedClay.value=.154;shade.uniforms.bakedClay.value=.155;
 shade.transparent=true;shade.depthWrite=false;shade.side=T.DoubleSide;
 const freight=new T.Group(),market=new T.Group(),grove=new T.Group();const beast=new T.Group();root.add(freight,market,grove,beast);
 let neckBuilt=false;
 let woodBuilt=false;
 let gate=null,roof=null,newGate=0,priorSignal=null;
 function build(group,way,shape){
   const ground=batch(),superstructure=batch(),moving=batch();
   buildTownSurface(ground,way);shape(superstructure,moving);
   const piece=moving.bake(way.guard?mat:shade);
   group.add(ground.bake(mat),superstructure.bake(mat),piece);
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
     if(signal&&!priorSignal&&priorSignal!=null)newGate=t;
     // The grille stacks to the lintel inside the bank. Stowing a solid
     // three-metre leaf up through the deck would block the upper crossing.
     const settle=!f.reduced&&signal&&priorSignal!=null&&newGate>0?max(0,1-(t-newGate)/.54):0;
     gate.scale.y=signal?.065+.017*settle*sin(settle*15.7):1;
     gate.position.y=(freightGate.floor+2.724)*(1-gate.scale.y);
     priorSignal=signal;
     if(p.floor<-1.27&&hypot(p.x+11.8,p.y-29)<8)
       lights.push({x:-11.78,y:30.74,z:-1.22,w:.94},{x:-15.81,y:36.89,z:-2.37,w:.73});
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
     if(hypot(dx,dy)<8)lights.push({x:7.43,y:13.06,z:2.73,w:.94});
   }
 };
}
