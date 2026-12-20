import {Group} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {islands} from './delta.js';
import {clearSkin,fit,quaySkin} from './ink-quay-paint.js';
const {cos,sin,max,min,hypot,abs}=Math;
const unit=([x,z])=>[x/hypot(x,z),z/hypot(x,z)];
const delta=(a,z)=>[z[0]-a[0],z[1]-a[1]];
const wedge=(a,b)=>a[0]*b[1]-a[1]*b[0];

// Work in metres along the surveyed centre. A perpendicular across the
// bisector, shared by both legs, closes the gap visible at the old elbows.
export function haulingSpan(link){
 const [a,k,z]=link.points,span=link.width*.5;
 const west=unit(delta(a,k)),east=unit(delta(k,z));
 const dot=1+west[0]*east[0]+west[1]*east[1];
 const join=[-(west[1]+east[1])/dot,(west[0]+east[0])/dot];
 const crossing=u=>[k[0]+join[0]*u,k[1]+join[1]*u];
 const measure=(id,dir)=>{
   const shore=islands[id];
   const edge=shore.edge.map(([x,y])=>[x+shore.x,y+shore.y]);
   const lip=u=>{
     const p=crossing(u);let hit=Infinity;
     for(const [i,q] of edge.entries()){
       const line=delta(q,edge[(i+1)%edge.length]),origin=delta(p,q);
       const div=wedge(dir,line);
       if(abs(div)<.0001)continue;
       const t=wedge(origin,line)/div,r=wedge(origin,dir)/div;
       if(t>0&&r>=0&&r<=1)hit=min(t,hit);
     }
     return hit;
   };
   const edgeAt=[-span,0,span].map(lip);
   return {length:max(...edgeAt)+.65,edgeAt,lip};
 };
 const start=measure(link.street,[-west[0],-west[1]]),end=measure(link.end,east);
 const from=start.length,to=end.length;
 const at=(v,u,h=.024)=>{
   const m=crossing(u),d=v<0?west:east;
   const ends=v<0?start.edgeAt:end.edgeAt;
   const overlap=abs(v)-ends[1]+(ends[1]-ends[u<0?0:2])*min(1,abs(u)/span);
   const sink=min(1,max(0,(overlap-.05)/.54));
   const x=m[0]+d[0]*v-k[0],y=m[1]+d[1]*v-k[1];
   // Outside a sharp elbow both projected feet have passed the ends
   // of their segments. The actual path ends on a round cap here.
   const cap=x*west[0]+y*west[1]>0&&x*east[0]+y*east[1]<0;
   const trim=cap?abs(u)/hypot(x,y):1;
   return [k[0]+x*trim,h-.049*sink,k[1]+y*trim];
 };
 return {at,span,from,to,lip:(d,u)=>(d<0?start:end).lip(u)};
}
function pierToe(b,span,arch){
 const {at,from,to,span:w}=span,{face}=carpentry(b);
 for(const side of [-1,1]){
   let past;
   for(const sign of [-1,1]){
     const distance=sign<0?from:to,count=Math.ceil(distance/.57);
     for(let j=sign<0?0:1;j<=count;j++){
       const v=distance*(j/count-(sign<0?1:0)),phase=v*.81+side*1.3;
       const t=abs(v)/distance,wet=.037*sin(phase*3.77);
       const rough=sin(phase*1.31)*.131+cos(phase*3.39)*.033;
       const foot=.67+.34*rough+2.1*t*t;
       const p=(r,h)=>at(v,(w+r)*side,h);
       const reveal=arch?.48*(1-min(1,(v/4.61)**2)):0;
       const row=[p(0,.019),p(.063,-.14),p(.159,-.64+reveal),
         p(rough+foot*.26,-.745+wet+reveal),p(.763*foot,-1.057+rough),p(1.12*foot,-1.84)];
       const wetArch=arch&&abs(v-sign*distance/count*.5)<3.43;
       if(past)for(let n=1;n<(wetArch?2:row.length);n++)face([past[n-1],row[n-1],row[n],past[n]],['','807364','594b41','49413a','54524a','374042'][n]);
       past=row;
     }
   }
 }
}
function hauledStone(b,span){
 const {face}=carpentry(b),{at,from,to,span:w}=span;
 for(const direction of [-1,1]){
   const d=direction<0?from:to,n=Math.ceil(d/1.31);
   for(let i=0;i<n;i++){
     const begin=i*d/n*direction,end=(i+1)*d/n*direction;
     const cut=(j,z)=>[-w,-.947+.217*sin(z*3.816),.799+.187*sin(z*4.867),w][j];
     for(let j=0;j<3;j++){
       const p=at(begin,cut(j,begin)),q=at(begin,cut(j+1,begin)),c=at(end,cut(j+1,end)),d=at(end,cut(j,end));
       const top=[p,q,c,d],mid=interp(p,c,.5);
       face(top,'4b443a');
       const lip=top.map(q=>{const v=interp(q,mid,.018);v[1]=.029;return v;});
       face(lip,j===1?'958578':'796d64',0,.91+.129*sin(i*31.13+j));
     }
     for(const side of [-1,1]){
       const pos=(t,u)=>at(t,u+side*1.044+.071*cos(t*.781),.034);
       face([pos(begin,-.081),pos(end,-.081),pos(end,.082),pos(begin,.082)],'594e4a');
       face([pos(begin,.087),pos(end,.087),pos(end,.117),pos(begin,.117)],'a09178');
     }
   }
 }
}
function lattice(b,span,tow){
 const {face,beam}=carpentry(b),{at,from,to,span:w}=span;
 for(const side of [-1,1]){
   const d=side<0?from:to,n=Math.ceil(d/.586);
   for(let i=0;i<n;i++){
     const a=i*d/n*side,z=(i+1)*d/n*side;
     const top=[at(a,-w),at(a,w),at(z,w),at(z,-w)];
     face(top,'47322c');
     const tint=tow?(i%3?'865c40':'836345'):(i%3?'7e573d':'785440');
     face([at(a,-w,.03),at(a,w,.03),at(z-side*.016,w,.03),at(z-side*.016,-w,.03)],tint,0,.941+.08*cos(i*7.3));
     if(i%5===1)for(const t of [-1,1]){
       const tie=(v,u)=>at(v,(w-u)*t,.038);
       face([tie(a,.07),tie(z,.07),tie(z,.383),tie(a,.384)],'bc9568');
     }
   }
   for(const t of [-1,1]){
     const rail=(v,h)=>at(v,t*(w-.207),h);
     for(let i=0;i<n;i++)beam(rail(d*side*i/n,.041),rail(d*side*(i+1)/n,.041),.153,.031,'5d402f');
     beam(rail(0,-.112),rail(d*side,-.112),.417,.31,'4b382e');
   }
 }
}
// The old work route carried damp sheets over this narrow neck. Leave an
// actual arched water channel under the stone threshold, without a railing
// between the viewer and the traveller's feet.
function lintel(b,span){
 const {face,beam}=carpentry(b),{at,span:w}=span;
 for(const side of [-1,1]){
   const arch=(a,r,z=side*(w+.19))=>at(cos(a)*r*1.4,z,-1.462+sin(a)*r*.49);
   const end=(v,h)=>at(v,side*(w+.106),h);
   for(let i=0;i<15;i++){
     const u=i*Math.PI/15,v=(i+.978)*Math.PI/15;
     face([arch(u,2.16),arch(v,2.16),arch(v,2.79),arch(u,2.79)],i%3?'776654':'806e57');
     face([arch(u,2.79),arch(v,2.79),end(2.79*1.4*cos(v),-.135),end(2.79*1.4*cos(u),-.135)],'504636');
     face([arch(u,2.16),arch(v,2.16),arch(v,2.16,0),arch(u,2.16,0)],'413932');
   }
   beam(end(-4.72,-.095),end(4.72,-.095),.247,.193,'64462e');
   for(const d of [-1,1]){
     beam(end(d*4.19,-1.65),end(d*4.19,-.081),.416,.37,'43352b');
     beam(end(d*4.19,-.864),end(d*2.863,-.091),.213,.166,'56402e');
   }
 }
}
// The raised drying screen unrolls into a compressed stack of bamboo
// mats. The first six panels carry parts of the same printed arch.
function backPages(b,span){
 const {at,span:w,from,to}=span,{face,beam}=carpentry(b);
 for(const d of [-1,1]){
   const length=d<0?from:to,n=Math.ceil(length/1.06);
   for(let i=0;i<n;i++){
     // Meet each side of the oblique sill on its actual room edge.
     const p=(u,r,h=.024)=>at(d*(span.lip(d,r*w)+.196)*(i+u)/n,r*w,h);
     const light=.885+.081*cos(i*4.883+d);
     face([p(0,-1),p(0,1),p(1,1),p(1,-1)],'593d28');
     const ends=[-1,-.798,.366,.829,1];
     for(let k=0;k<4;k++){
       const a=ends[k],z=ends[k+1];
       const c=k===1?'996334':k===2?'ad7952':'754e32';
       face([p(.009,a,.032),p(.009,z,.032),p(.991,z,.032),p(.991,a,.032)],c,0,light);
     }
     if(d<0&&i>2&&i<9){
       const trace=(u,h)=>p(u,.493-.144*(i+u-6)**2+h,.04);
       face([trace(0,0),trace(1,0),trace(1,.096),trace(0,.096)],'5c4029');
       if(i%2)face([trace(.037,.09),trace(.104,.09),trace(.104,.221),trace(.037,.221)],'68402d');
     }
     for(const t of [-1,1]){
       const u=t*.86;
       face([p(.041,u-.029,.036),p(.041,u+.034,.036),p(.966,u+.034,.036),p(.966,u-.029,.036)],'bda275');
       beam(p(.001,t,-.12),p(1,t,-.12),.197,.226,'60412b');
       if(i%4===2){
         beam(p(.218,t,-1.56),p(.218,t,-.249),.243,.232,'493b32');
         beam(p(.2,t,-.838),p(.952,t,-.213),.128,.154,'69472e');
       }
     }
   }
   for(const sign of [-1,1]){
     const cap=(u,v,h)=>at(d*(span.lip(d,u)+v),u,h);
     const edge=w*sign;
     face([cap(0,-.333,.04),cap(edge,-.333,.04),cap(edge,.289,.066),cap(0,.289,.066)],'8f6441');
     face([cap(0,.282,.067),cap(edge,.282,.067),cap(edge,.631,.017),cap(0,.631,.017)],'75543a');
   }
 }
}
export function inkQuayRoad(link,batch,light){
 if(link.slug==='PaperBackWalk'){
   const b=batch(),joint=haulingSpan(link);
   backPages(b,joint);
   const deck=b.bake(clearSkin(light));deck.name='UnrolledPaperWay';
   return deck;
 }
 const tow=link.slug==='BlotterToAlbum',stone=link.slug==='BlotterToRegistry';
 if(!tow&&!stone&&link.slug!=='AlbumToProof')return;
 const group=new Group(),skin=batch(),land=batch(),joint=haulingSpan(link);
 group.name=link.slug;
 pierToe(land,joint,tow);
 if(stone)hauledStone(skin,joint);
 else lattice(skin,joint,tow);
 if(tow)lintel(land,joint);
 fit(group,land,quaySkin(light,true),'WaterFooting');
 fit(group,skin,stone?quaySkin(light,true):clearSkin(light),stone?'SledgeBed':'DrierSills');
 return group;
}
