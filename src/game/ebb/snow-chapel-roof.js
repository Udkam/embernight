import * as T from '../../vendor/three.min.js';
import {areas} from '../land.js';
import {contourSkin} from '../terrain-skin.js';
import {crossings} from './delta.js';
import {gradeProfile,surveyWay} from './graded-path.js';
import {carpentry,stain} from './festival-joinery.js';
import {chapelPaint} from './snow-chapel-paint.js';

const {hypot,min,sin,cos}=Math;
const tiles=['47565b','3c5259','506165','374b52','4d5759'];
const wood=['654833','57422e','66533c','73583c','514032'];
const lerp=(a,b,t)=>a+(b-a)*t;

// A roof split by the lock keeper's working quay. The southern stretch
// is hinged timber, with a slate spine under the chapel on the north.
// Find both cuts along every rib, rather than carrying the roof through
// the quay at the bend or putting mooring posts inside either room.
function stretch(b,a,z,width,quay,north){
 const {face,beam}=carpentry(b);
 const l=hypot(z[0]-a[0],z[1]-a[1]),dx=(z[0]-a[0])/l,dz=(z[1]-a[1])/l;
 const at=(u,v,h)=>[a[0]+u*dx+v*dz,h,a[1]+u*dz-v*dx];
 const aisle=(x,y)=>min(...areas.Crystal.bounds.map(q=>(x-q.x)*q.nx+(y-q.y)*q.ny));
 const edge=v=>{
  const quayAt=d=>{
   const [x,,y]=at(d,v,0);
   return gradeProfile(quay,x,y).edge;
  };
  const cut=(from,to,f,level)=>{
   for(let i=0;i<19;i++){
    const mid=(from+to)*.5;
    if(f(mid)<level)from=mid;else to=mid;
   }
   return (from+to)*.5;
  };
  const bank=north?cut(l,0,t=>{
   const [x,,y]=at(t,v,0);
   return aisle(x,y);
  },0):(176.84-a[1]+v*dx)/dz;
  const meet=cut(north?0:l,north?l:1.98,quayAt,0);
  return north?[bank,meet]:[meet,bank];
 };
 const cache=new Map();
 const pos=(t,v,h,trim=0)=>{
  if(!cache.has(v))cache.set(v,edge(v));
  const [from,to]=cache.get(v);
  return at(lerp(from+trim,to-trim,t),v,h);
 };
 const half=width*.5;
 const shade=(t,v,h)=>pos(t,v,h,.078);
 for(const s of [-1,1]){
  const v=half*s;
  const side=(t,h)=>pos(t,v,h,-.301);
  face([side(0,-.036),side(1,-.036),side(1,-1.79),side(0,-1.79)],'243738');
  beam(side(0,-.283),side(1,-.283),.259,.399,north?'393b36':'473423');
  beam(side(0,-.556),side(1,-.556),.396,.137,'5f5240');
  beam(side(0,-.929),side(1,-.929),.211,.298,'38332a');
 }
 if(north){
  // Broken hip tiles lap in the direction of run-off. Their curved
  // edges fall below the deck, into the ice-cold shade on the water.
  const rows=12;
  for(const s of [-1,1]){
   for(let i=0;i<rows;i++){
    const u=i/rows,v=(i+1)/rows;
    const span=t=>.626+.206*sin(7.3*t+s)+.061*cos(2.31*t*rows);
    const course=(k,t)=>pos(t,s*(half+k*span(t)),-.037-.471*k-.156*k*k,.317+.487*k);
    for(let k=0;k<3;k++)face([course(k/3,u),course(k/3,v),course((k+1)/3,v),course((k+1)/3,u)],tiles[(i+k)%5]);
    beam(course(0,u),course(1,u),.131,.111,'54696b');
    if(i%2===0)beam(shade(u,s*half,-.79),course(.887,u),.155,.193,'543f2c');
   }
   // Each run is broken into overlapping clay pans, with an ice lip
   // against the varnished surround and a narrow copper rain cap.
   for(let j=0;j<4;j++){
    const lo=.069+.399*j,hi=lo+.398;
    const slab=(t,d,h)=>shade(t,s*d,h);
    for(let i=0;i<rows;i++){
     const u=i/rows,v=(i+1)/rows;
     const shadeIndex=(j*13+i+(s<0?2:0))%tiles.length;
     const high=.028-.006*j,low=-.009-.003*j;
     face([slab(u,lo,low),slab(u,hi,low),slab(v,hi,high),slab(v,lo,high)],tiles[shadeIndex]);
     face([slab(v,lo,high),slab(v,hi,high),slab(v,hi,low),slab(v,lo,low)],'2d3a3c');
     if(j>=2&&sin(i*.491+s+j)>.25){
      const lip=hi-.292*(.61+.36*cos(i*2.1));
      face([slab(u,lip,low+.005),slab(u,hi,low+.006),slab(v,hi,high+.007),
       slab(v,lip+.031,high+.009)],'8fa3a5');
     }
    }
    beam(slab(0,hi,.013),slab(1,hi,.013),.069,.063,'5f7371');
   }
   beam(shade(0,s*1.695,.026),shade(1,s*1.695,.026),.107,.087,'655842');
  }
  beam(shade(0,0,.039),shade(1,0,.039),.179,.091,'876c43');
  beam(shade(.016,.019,.087),shade(.983,.019,.087),.046,.024,'be9858');
  for(const t of [.079,.32,.77,.94])beam(shade(t,-.139,.096),shade(t,.139,.096),.062,.043,'634d37');
 }else{
  const rows=23;
  for(let i=0;i<rows;i++){
   const u=i/rows,v=(i+.971)/rows;
   const h=i===rows-1?-.021:.002+.006*cos(i*2.362);
   const joist=(t,s)=>shade(t,1.587*s,h);
   face([joist(u,-1),joist(u,1),joist(v,1),joist(v,-1)],wood[(i*11+(i%3===1?2:0))%5]);
   if(i%6===0)beam(joist(u,-1),joist(u,1),.094,.059,'725435');
  }
  for(const s of [-1,1]){
   const x=s*1.626;
   beam(shade(0,x,-.031),shade(.966,x,-.031),.232,.138,'583e2e');
   beam(shade(.026,x,.037),shade(.94,x,.037),.076,.041,'8c7149');
   for(const t of [.09,.483,.863]){
    beam(shade(t,x,.057),shade(t,x-s*.556,.057),.123,.056,'53493b');
    beam(shade(t,x,-.741),shade(t,x,.041),.192,.222,'665134');
   }
  }
 }
}
export function roofLanding(way,batch,light){
 const {points,width}=crossings.WatchHandoffWalk;
 const quay=surveyWay({kind:'handoff',rise:[[0,0,0],[60,0,0]]},points,width);
 const root=new T.Group(),b=batch();
 const [pier,bend,hall]=way.points;
 // The turn at the lock lies just under the timber. Close the two small
 // triangular shoulders using the original plan instead of a mitred box.
 const plan=surveyWay({kind:'roof',rise:[[0,0,0],[60,0,0]]},way.points,way.width);
 contourSkin(b,{bounds:[324.6,338,146.9,177.81],pitch:.267,drop:1.858,footer:stain('293532'),
  sample(x,y){
   const path=gradeProfile(plan,x,y),lane=gradeProfile(quay,x,y);
   return {edge:min(path.edge,.188-lane.edge,y-147.12,177.36-y),floor:.002};
  },
  paint:()=>({colour:stain('283a3d'),shade:1})
 });
 stretch(b,hall,bend,way.width,quay,true);
 stretch(b,bend,pier,way.width,quay,false);
 const mesh=b.bake(chapelPaint(light));
 mesh.name='ChapelRoofTiles';
 root.name='SnowIntake_'+way.slug;
 root.add(mesh);
 return root;
}
