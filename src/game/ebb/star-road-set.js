import {starMapPoint,starRoadPlan,starRoadRoom,lookAtStarRoad,mayflyStars} from './star-road.js';

// The five original destinations follow the already-owned bridge survey.
// Etching is flush. There is deliberately no new blocking volume or card.
export function mountStarRoad(o,batch,mat,group){
 if(o.id!==starRoadRoom)return ()=>{};
 const [cx,cy]=starMapPoint,b=batch(),a=.21;
 const plate=[[-2.98,-2.11],[2.69,-2.18],[3.04,-1.81],[3.04,1.79],[2.64,2.12],
  [-2.68,2.15],[-3.02,1.75],[-3.02,-1.8]].map(([x,y])=>[x+cx,y+cy]);
 b.cap(plate,.031,'30282b',0,.95);
 for(let i=0;i<plate.length;i++)b.line(plate[i],plate[(i+1)%plate.length],.097,.036,'8a6243',.12);
 b.ring([cx,cy],.255,.079,.043,'b9a17a',18,.17);
 for(const [x,y] of mayflyStars())for(const [u,v] of [[.16,0],[-.16,0],[0,-.16],[0,.16]])
  b.ring([x+u,y+v],.096,.048,.039,'dcbd7e',12,.33);
 const base=b.bake(mat);group.add(base);
 const records=[];
 for(const {slug,points,to,gate} of starRoadPlan()){
  const ink=batch(),colour=to==='Mayfly'?'f2d395':'d6c5aa';
  for(let i=1;i<points.length;i++){
   if(!gate)ink.line(points[i-1],points[i],.072,.058,colour,.43);
   else for(let j=0;j<4;j++){
    const p=points[i-1],q=points[i],at=r=>p.map((v,k)=>v+(q[k]-v)*r);
    ink.line(at(.25*j),at(.25*j+.157),.062,.061,'c4b6e2',.36);
   }
  }
  const [x,y]=points.at(-1);
  if(to==='Mayfly'){
   for(const [dx,dy] of [[a,0],[-a,0],[0,a],[0,-a]])ink.ring([x+dx,y+dy],.128,.064,.058,colour,12,.44);
  }else ink.ring([x,y],.151,.059,.058,colour,16,.34);
  const mesh=ink.bake(mat);mesh.visible=false;group.add(mesh);records.push({slug,mesh});
 }
 return s=>{
  const near=lookAtStarRoad(s),owned=near?new Set(starRoadPlan(s).map(x=>x.slug)):null;
  base.visible=s.id===starRoadRoom&&!s.fight&&!!s.done[starRoadRoom];
  for(const {slug,mesh} of records)mesh.visible=!!owned?.has(slug);
 };
}
