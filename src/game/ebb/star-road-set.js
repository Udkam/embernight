import {starRoadPlan,starRoadRoom,lookAtStarRoad,mayflyStars} from './star-road.js';

// Small brass courses let the player inspect all the open roads at once.
// Cut directly into the stone, with no rectangular backing over the inlet.
import {puzzle,ritePosts} from './lantern-rite.js';
import {stain,frame,carpentry} from './festival-joinery.js';
import {cache} from './delta.js';

const palette=[['31504c','68937a','bfcca3'],['6d3a37','b5674b','e3b67a'],['705630','b7894d','dbc289']];
const round=(b,p,r,y,c,l=.04)=>b.ring(p,r,r,y,stain(c),18,l);

function witness(b,p,k,pressed){
 const [x,z]=p,at=frame(x,0,z,[.06,.351,-.534][k]),c=palette[k];
 const {lathe}=carpentry(b),h=pressed?.024:.062;
 lathe(at,[[.019,.872],[.044,.836,'191c26'],[.065,.752,'534638'],[.074,.712,'a98b5b'],[.079,.664,'433032'] ],16);
 lathe(at,[[.045,.578],[h+.065,.623,c[0]],[h+.094,.554,c[1]],[h+.097,.514,pressed?c[1]:c[0],pressed?.047:0]],20);
 // The one-, two- and three-notch valves can be read even without colour.
 for(let i=0;i<=k;i++){
  const xx=(i-k/2)*.243,w=.271-.036*k;
  b.line([x+xx,z-w],[x+xx,z+w],.106,h+.103,stain(pressed?'342e36':c[2]),pressed?0:.094);
 }
 for(const dir of [-1,1]){
  const point=(t,v)=>[x+dir*(.643+t),z+v];
  b.cap([point(0,-.22),point(.457,-.139),point(.484,.062),point(.017,.198)],.092,stain('a18863'));
  round(b,point(.26,.017),.069,.096,'473538');
 }
}

export function mountStarRoad(o,batch,mat,group){
 if(o.id!==starRoadRoom)return ()=>{};
 const b=batch();
 for(const [x,y] of mayflyStars())for(const [u,v] of [[.12,0],[-.12,0],[0,-.12],[0,.12]])
  round(b,[x+u,y+v],.052,.046,'cdac74',.107);
 const base=b.bake(mat);group.add(base);
 const plates=ritePosts(o.id).map(p=>[0,1].map(pressed=>{
  const ring=batch();
  witness(ring,[p.x-o.x,p.y-o.y],p.k,pressed);
  const disk=ring.bake(mat);
  disk.visible=false;group.add(disk);return disk;
 }));
 const records=starRoadPlan().map(({slug,points,to,gate})=>{
  // Leave a spoke-size depression on one side of each brass filament.
  const ink=batch(),colour=stain(to==='Mayfly'?'d2b678':'a99a83');
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i];
   ink.line(p,q,.144,.039,stain('212127'));
   if(!gate)ink.line(p,q,.039,.045,colour,.081);
   else for(let j=0;j<4;j++){
    const at=r=>p.map((v,k)=>v+(q[k]-v)*r);
    ink.line(at(.25*j),at(.25*j+.157),.053,.05,stain('c4b6a4'),.134);
   }
  }
  const [x,y]=points.at(-1);
  if(to==='Mayfly'){
   for(const [dx,dy] of [[.144,0],[-.144,0],[0,.144],[0,-.144]])round(ink,[x+dx,y+dy],.082,.051,'dcc17c',.164);
  }else ink.ring([x,y],.153,.057,.055,colour,16,.135);
  const mesh=ink.bake(mat);
  mesh.visible=false;group.add(mesh);return {slug,mesh};
 });
 return s=>{
  const near=lookAtStarRoad(s),owned=near?new Set(starRoadPlan(s).map(x=>x.slug)):null;
  base.visible=s.id===starRoadRoom&&!s.fight&&!!s.done[starRoadRoom];
  const mark=base.visible&&puzzle(s);
  const closed=base.visible&&cache(s,o.book);
  for(const [i,[up,down]] of plates.entries()){
   down.visible=!!(closed||mark&&mark.order.indexOf(i)<mark.step);
   up.visible=!!(mark&&!down.visible);
  }
  for(const {slug,mesh} of records)mesh.visible=!!owned?.has(slug);
 };
}
