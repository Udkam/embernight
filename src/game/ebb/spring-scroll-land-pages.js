import {BufferGeometry,BufferAttribute,DynamicDrawUsage,Mesh} from '../../vendor/three.min.js';
import {scrollSize as size,scrollBed,scrollSpines,scrollReach,scrollRidge,passHalfWidth,scrollAt} from './spring-scroll-terrain.js';
import {prepareScrollRelief} from './spring-scroll-sheet.js';
import {cragVertices,crags,cragPine} from './spring-scroll-land-crags.js';
import {creaseRidge,ridgeFoldTime} from './spring-scroll-land-crease.js';

const {abs,hypot,min,max,round,sin,cos,PI}=Math;
const half=size/2,row=size+1,skirt=row+2,level=.005;
const square=row*row;
const indices=[];
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const a=i+j*row;
 indices.push(a,a+row,a+row+1,a,a+row+1,a+1);
}

// One extra sample around every tile gives the two independently resident
// sides of an edge identical normals, even after a diagonal shift.
export function pageBuffer(){
 return {height:new Float32Array(skirt*skirt),color:new Float32Array(4*square),flow:new Float32Array(3*square)};
}
export function surveyPage(data,seed,i,j){
 const {height,color,flow}=data,spines=scrollSpines(seed,i,j);
 const west=i*size-half,north=j*size-half;
 for(let z=-1;z<=row;z++){
  const reach=scrollReach(seed,north+z);
  for(let x=-1;x<=row;x++){
   const edge=x<0||x>=row||z<0||z>=row;
   const q=scrollBed(seed,west+x,north+z,edge?null:spines,reach);
   height[(z+1)*skirt+x+1]=q.floor+level;
   if(edge)continue;
   const k=4*(z*row+x);
   color[k]=q.ink;color[k+1]=q.water;color[k+2]=q.rock;color[k+3]=1;
   const n=3*(z*row+x);
   flow[n]=q.flow.x;flow[n+1]=q.flow.z;flow[n+2]=q.depth;
  }
 }
 data.seed=seed;data.i=i;data.j=j;data.spines=spines;
 return data;
}
function geometry(xyz,normals,paint,uv,triangles){
 const g=new BufferGeometry();
 for(const [name,array,stride] of [['position',xyz,3],['normal',normals,3],['color',paint,4],['uv',uv,2]]){
  const a=new BufferAttribute(array instanceof Float32Array?array:new Float32Array(array),stride);
  if(name!=='uv')a.setUsage(DynamicDrawUsage);
  g.setAttribute(name,a);
 }
 g.setIndex(triangles);
 g.computeBoundingSphere();
 g.boundingSphere.center.set(0,.5,0);
 g.boundingSphere.radius=35;
 return g;
}
export function paperPage(material){
 const pos=new Float32Array(square*3),uv=new Float32Array(square*2);
 for(let k=0;k<square;k++){
  pos[k*3]=k%row-half;pos[k*3+2]=Math.floor(k/row)-half;
  uv[k*2]=.78;uv[k*2+1]=1;
 }
 const normal=new Float32Array(square*3),color=new Float32Array(square*4);
 const g=geometry(pos,normal,color,uv,indices),mesh=new Mesh(g,material);
 const flow=new BufferAttribute(new Float32Array(square*3),3).setUsage(DynamicDrawUsage);
 g.setAttribute('scrollCurrent',flow);
 mesh.name='ScrollLeaf';
 function print(data){
  const p=data.height;
  for(let z=0;z<row;z++)for(let x=0;x<row;x++){
   const i=3*(x+z*row),u=(z+1)*skirt+1+x;
   const a=p[u-1]-p[u+1],b=p[u-skirt]-p[u+skirt],k=1/hypot(a,b,2);
   pos[i+1]=p[u];
   normal[i]=a*k;normal[i+1]=2*k;normal[i+2]=b*k;
  }
  color.set(data.color);
  flow.array.set(data.flow);flow.needsUpdate=true;
  const m=g.attributes;
  m.position.needsUpdate=m.normal.needsUpdate=m.color.needsUpdate=true;
 }
 return {mesh,print};
}

// Subdivide only the flat writing area. Perimeter subdivisions collapse
// onto existing metre knots so there are no T-junctions or doubled sheets.
// Keep the original integer vertices in place, including the one-ring
// neighbours used by the outside edges.
export function writingPage(o,leaf,seed){
 const plan=weaveWritingPage(o,leaf,seed);
 let step=plan.next();
 while(!step.done)step=plan.next();
 return step.value;
}

export function* weaveWritingPage(o,leaf,seed){
 const {position,normal,color,uv,scrollCurrent}=leaf.geometry.attributes;
 const w=21,north=-17,south=15,cols=6*w,rows=(south-north)*3;
 const count=square+(cols-1)*(rows-1)-(cols/3-1)*(rows/3-1);
 const pos=new Float32Array(3*count),norm=new Float32Array(3*count);
 const paint=new Float32Array(4*count),tex=new Float32Array(2*count),flow=new Float32Array(3*count);
 // Copy the whole coarse page before yielding. Reversing at a seam can
 // reassign the original GPU slot while the writing net is being woven.
 pos.set(position.array);norm.set(normal.array);paint.set(color.array);
 tex.set(uv.array);flow.set(scrollCurrent.array);
 const ids=new Uint16Array(6*(count-1-2*size));
 let cursor=0,vertex=square;
 for(let k=0;k<indices.length;k+=6){
  const i=indices[k],x=pos[3*i],z=pos[3*i+2];
  if(x< -w||x>=w||z<north||z>=south)
   for(let l=0;l<6;l++)ids[cursor++]=indices[k+l];
 }
 const patch=new Uint16Array((cols+1)*(rows+1));
 for(let j=0,k=0;j<=rows;j++){
  if(j%16===0)yield;
  for(let i=0;i<=cols;i++,k++){
   const x=i/3-w,z=j/3+north;
   if(i===0||i===cols||j===0||j===rows||!(i%3||j%3)){
    patch[k]=(round(z)+half)*row+round(x)+half;
    continue;
   }
   const n=patch[k]=vertex++;
   pos[3*n]=x;pos[3*n+1]=level;pos[3*n+2]=z;
   norm[3*n+1]=1;tex[n*2]=.78;tex[n*2+1]=1;
   // Until the first stroke all samples lie on the original triangles.
   const a=(Math.floor(z)+half)*row+Math.floor(x)+half;
   const u=(i%3)/3,v=(j%3)/3,b=a+(u>v?1:row),d=a+row+1;
   const wa=1-max(u,v),wd=min(u,v),wb=abs(u-v);
   for(let l=0;l<3;l++){
    paint[4*n+l]=paint[4*a+l]*wa+paint[4*d+l]*wd+paint[4*b+l]*wb;
    flow[3*n+l]=flow[3*a+l]*wa+flow[3*d+l]*wd+flow[3*b+l]*wb;
   }
   paint[4*n+3]=1;
  }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=j*(cols+1)+i,a=patch[k],b=patch[k+1],c=patch[k+cols+1],d=patch[k+cols+2];
  if(a!==c&&c!==d&&a!==d){ids[cursor++]=a;ids[cursor++]=c;ids[cursor++]=d;}
  if(a!==d&&d!==b&&a!==b){ids[cursor++]=a;ids[cursor++]=d;ids[cursor++]=b;}
 }
 yield;
 const g=geometry(pos,norm,paint,tex,new BufferAttribute(ids,1));
 g.setAttribute('scrollCurrent',new BufferAttribute(flow,3));
 const mesh=new Mesh(g,leaf.material);
 mesh.name='ScrollWriting';
 const draw=yield* prepareScrollRelief(o,g,true);
 return {mesh,seed,draw};
}

// Across a fold: wet foot, split sediment, leaning crest, torn dry bevel
// and the steep reverse face. These are linear-light rock colours.
const bedding=[
 [.985,0,.021,.043,.054],[.949,.082,.046,.093,.101],[.821,.179,.067,.131,.126],
 [.594,.218,.136,.199,.173],[.559,.351,.054,.113,.124],[.469,.397,.088,.152,.174],
 [.369,.618,.059,.134,.147],[.295,.697,.158,.239,.217],[.198,.813,.084,.157,.171],
 [.073,.954,.128,.219,.238],[.037,.992,.376,.392,.318],[-.091,1,.217,.289,.268],
 [-.224,.813,.092,.166,.191],[-.436,.506,.043,.085,.115],[-.511,.367,.122,.184,.175],
 [-.836,.266,.084,.136,.134],[-.985,0,.021,.052,.069]
];
// Long spur with a broken top, overhanging table and a split fold. The
// crossing is cut into the shallow tail of the second, leaving the high
// shoulder against the opening view. Neither bank alters the hard rock.
const cuts=[
 [0,.34,.51,.78,.816,.968,.89,.56,.49,.581,.36,.28,.22,.138,0],
 [0,.15,.42,.467,.81,.839,.767,.924,.51,.496,.281,.194,.17,.062,0],
 [0,.16,.22,.63,.49,.37,.34,.29,.56,.668,.86,.65,.54,.21,0]
];
const slices=28,across=bedding.length,verts=(slices+1)*across;
const strip=(across-1)*6;
const ridgeIndices=[];
for(let m=0;m<4;m++)for(let j=0;j<slices;j++)for(let k=0;k<across-1;k++){
 const a=m*verts+j*across+k;
 ridgeIndices.push(a,a+across,a+across+1,a,a+across+1,a+1);
}
// Reserve one shoulder on the longest ridge. In metres at the game's
// scale the forward toes reach .825, the rear toes -.722 and the spread
// is .36 either side. They must stay on rock as the valley opens.
export function scrollPerch(seed,i,j){
 const spines=scrollSpines(seed,i,j),ridge=scrollRidge(seed,i,j,spines);
 if(!ridge)return null;
 const {x,y,z}=shelf({spines,seed,i,j},ridge);
 return {x,y,z};
}
export function scrollPine(seed,i,j){
 const spines=scrollSpines(seed,i,j),ridge=scrollRidge(seed,i,j,spines);
 if(!ridge)return null;
 const data={spines,seed,i,j};
 return cragPine(data,ridge,shelf(data,ridge));
}
function shelf(data,a){
 const peak=sculpt(data,a.index),sign=Math.sign(peak.u),east=a.ux<0?-1:1;
 const room=a.length*.5+a.r-passHalfWidth;
 const margin=max(0,room-2.07);
 const outer=room-.99,inner=.92+min(.94,.29*margin);
 const distance=min(outer,max(inner,abs(peak.u)-passHalfWidth+.05*east*sign));
 const u=sign*(passHalfWidth+distance)-east*.05,v=max(-.22,min(.22,peak.v));
 return {x:a.x+u*a.ux+v*a.nx,y:peak.y,z:a.z+u*a.uz+v*a.nz,u,v,east,sign};
}
// Unfold the already present top strata under the two feet. The bevels
// taper back into the ridge. No extra mesh, obstacle or walkable surface.
function seatCrest(data,a,xyz){
 const p=shelf(data,a),x=a.x-data.i*size,z=a.z-data.j*size;
 const m=a.index,span=a.length+1.994*a.r,b=data.spines[m];
 const phase=b.h*.71+b.x*.314+b.z*.19+(data.seed&255)*.213;
 const c=p.u+p.east*.05,limit=p.sign<0?0:slices/2;
 // Before the two halves open, a ridge knot behind the seat may be
 // higher than the roost itself. Bevel that particular strip beneath
 // the furled tail and breast. The flat toe patch is set last, so its
 // support and the hard plan of the cut are independent of the bevel.
 for(let k=3*m*verts;k<3*(m+1)*verts;k+=3){
  const dx=xyz[k]-x,dz=xyz[k+2]-z;
  const along=p.east*(dx*a.ux+dz*a.uz-p.u);
  const across=abs(dx*a.nx+dz*a.nz-p.v);
  const slope=max(0,-along-2.49,along-1.68,across-1.17);
  const roof=p.y-.135-.076*across+.82*slope*slope;
  xyz[k+1]=min(xyz[k+1],roof);
 }
 function knot(at,first,last){
  let error=Infinity,atRow=first;
  for(let k=first;k<=last;k++){
   const delta=abs((bendAt(k/slices,phase)-.5)*span-at);
   if(delta<error){error=delta;atRow=k;}
  }
  return atRow;
 }
 const low=knot(c-.91,limit+1,limit+10),high=knot(c+.91,low+2,limit+12);
 for(let k=low;k<=high;k++){
  const t=2*(k-low)/(high-low)-1;
  for(let l=6;l<=14;l++){
   const id=3*(m*verts+k*across+l),ac=(10-l)*.5;
   const step=max(0,abs(ac)-1),grain=sin(.47*l+.8*k+phase);
   const d=c+t*(.925+.042*grain+.086*step);
   const u=p.sign*max(passHalfWidth+.004,min(abs(d),span*.5-.016));
   const radius=Math.sqrt(max(0,a.r*a.r-max(0,abs(u)-a.length*.5)**2))*.992;
   const acrossRock=p.v+t*.108+(.46+.028*grain)*ac;
   const v=max(-radius,min(radius,acrossRock));
   const mix=step===1?.46:1;
   const y=p.y-step*(.21+.17*step+.072*grain);
   xyz[id]+=(x+a.ux*u+a.nx*v-xyz[id])*mix;
   xyz[id+1]+=(y-xyz[id+1])*mix;
   xyz[id+2]+=(z+a.uz*u+a.nz*v-xyz[id+2])*mix;
  }
 }
 return p;
}
const bendAt=(t,phase)=>t+.037*sin(PI*t)*sin(10*t+phase);
// Fan the original cross sections down to two unlike lips. Stay within
// the old capsule and stop exactly at the opening, even on a short spur.
function shoulder(sign,span,phase){
 const tip=sign<0?slices/2-1:slices/2;
 const run=min(sign<0?1.04:1.73,.47*(span*.5-passHalfWidth));
 let start=tip,depth;
 do {
  start+=sign;
  depth=sign*(bendAt(start/slices,phase)-.5)*span-passHalfWidth;
 }while(depth<run);
 return {tip,start,sign,depth};
}
function sculpt(data,m,xyz,paint,sides=0){
 const {spines,seed,i,j}=data,a=spines[m];
 const length=Math.sqrt(a.length2),dx=a.dx/length,dz=a.dz/length;
 const phase=a.h*.71+a.x*.314+a.z*.19+(seed&255)*.213;
 const type=i===0&&j===0?m%3:Math.floor((.5+.5*cos(phase))*2.999);
 const line=cuts[type],facing=type===1?-1:1,span=length+1.994*a.r;
 const mouth=!xyz||sides===3;
 const lower=mouth&&shoulder(-1,span,phase),upper=mouth&&shoulder(1,span,phase);
 let perch,score=-Infinity;
 for(let k=0;k<=slices;k++){
  const t=k/slices,bend=sin(PI*t),along=(bendAt(t,phase)-.5)*span;
  const lip=k<slices/2?lower:upper;
  const fan=lip&&(k-lip.start)*lip.sign<0;
  if(!xyz&&(fan||!k||k===slices))continue;
  const f=fan?(k-lip.tip)/(lip.start-lip.tip):1;
  const u=length*.5+(fan?lip.sign*(passHalfWidth+f*lip.depth):along);
  const x=a.x+u*dx,z=a.z+u*dz;
  const cap=max(0,-u,u-length),width=k===0||k===slices?0:Math.sqrt(max(0,a.r*a.r-cap*cap));
  const split=.72*sin(11.62*t+phase)+.29*cos(26*t-phase);
  const nick=.066*cos(19.71*t+phase)+.044*sin(2.17*k);
  const peak=k%2?.5*(line[k>>1]+line[(k+1)>>1]):line[k>>1];
  const rise=a.h*(peak+nick*bend);
  // Two eroded gullies take unequal bites out of the foot.
  const toe=.48+.25*sin(23.13*t-phase)+.27*cos(37.2*t+.61*phase);
  const height=d=>scrollBed(seed,x+size*i-dz*d,z+size*j+dx*d,spines).floor;
  const front=xyz&&height(width),back=xyz&&height(-width),top=height(0)+rise;
  if(!xyz&&top-.2*abs(along)<=score)continue;
  for(const [l,[offset,y,r,green,b]] of bedding.entries()){
   if(!xyz&&y!==1)continue;
   const v=m*verts+k*across+l;
   const lean=.246*split+.162*facing*(2*y-1)+.106*sin(.87*k-.94*l);
   const scour=(offset>0?toe:1-toe)*max(0,1-2.7*y);
   const rib=max(.003,.026+.032*cos(2.41*k-l*.4)+.028*sin(3.1*t+l*.54)+.192*scour);
   const side=offset*(1-rib)+(1-abs(offset))*lean;
   const sweep=width*side;
   if(!xyz){
    score=top-.2*abs(along);
    perch={u:along,v:sweep,y:top};
    break;
   }
   const grain=.91+.128*split+.106*cos(2.42*k+.37*l);
   const tier=y+(.11*split+.064*sin(12.8*t-.32*l+phase))*sin(PI*y);
   if(fan){
    // Slanted seams fork towards the toes. The last row tucks under
    // the actual printed triangles rather than diving to a flat datum.
    const seam=.36*lip.sign*offset+.26*sin(8*offset+phase)+.22*(2*y-1);
    const d=passHalfWidth+lip.depth*f*(1+(1-f)*seam);
    const bound=max(0,d-length*.5);
    const fanWidth=Math.sqrt(max(0,a.r*a.r-bound*bound));
    const axial=length*.5+lip.sign*d;
    // Uncurl the scalloped bedding where separate folds meet the
    // paper. A reversed pair here leaves a thin dark spike on the lip.
    const drawIn=max(0,abs(side)-.895*abs(offset));
    const toe=side-Math.sign(side)*drawIn*.87*(1-f)*min(1,max(0,(.91-y)/.28));
    const px=a.x+dx*axial-dz*fanWidth*toe,pz=a.z+dz*axial+dx*fanWidth*toe;
    const ground=scrollAt(data,px+i*size,pz+j*size).floor+level;
    const relief=f*f*(1+(1-f)*(.64+.49*sin(7.27*side-phase)+.29*split));
    xyz[v*3]=px;xyz[v*3+2]=pz;
    // The newly exposed toes run out obliquely below the waterline.
    // Keep the centre of the cut and the load-bearing upper rows fixed.
    const rim=max(0,(abs(offset)-.63)/.37);
    const wear=.19*rim*(1-y)*4*f*(1-f)*(.78+.22*sin(7*side+phase));
    const bevel=ground-.092+relief*(.11+max(0,top-ground)*tier)*(1-.34*scour)-wear;
    xyz[v*3+1]=y===0?ground-.19:max(ground-.166,bevel);
   }else{
    const bank=.5*(front+back+side*(front-back));
    // A single freed wing settles its face, keeping crest and toes fixed.
    const flank=sides===1?side:sides===2?-side:0;
    const settle=flank>0?.38*flank*max(0,1.51-abs(along)*.32)*sin(PI*y):0;
    xyz[v*3]=x-sweep*dz;xyz[v*3+2]=z+sweep*dx;
    xyz[v*3+1]=y===0?bank-.71:bank+(top-bank)*tier-.28*scour-settle;
   }
   paint[4*v]=r*grain;paint[4*v+1]=green*grain;paint[4*v+2]=b*grain;
  }
 }
 return perch;
}
export function valleyPage(stone){
 const count=4*verts+cragVertices,xyz=new Float32Array(count*3),uv=new Float32Array(count*2);
 // Keep the support triangle heights when a different page borrows
 // the survey buffer. Refolding the rock never resurveys the paper.
 const bank=new Float32Array(skirt*skirt);
 let bankSeed,bankI,bankJ;
 function paper(x,z){
  const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;
  const k=(half+1+b)*skirt+half+1+a;
  return bank[k]*(1-max(u,v))+bank[k+skirt+1]*min(u,v)+bank[k+(u>v?1:skirt)]*abs(u-v);
 }
 const paint=new Float32Array(count*4);
 for(let k=0;k<count;k++){
  uv[k*2]=.78;uv[k*2+1]=paint[k*4+3]=1;
 }
 const ids=new Uint16Array(ridgeIndices.length+cragVertices*6);
 ids.set(ridgeIndices);
 const g=geometry(xyz,new Float32Array(count*3),paint,uv,new BufferAttribute(ids,1).setUsage(DynamicDrawUsage));
 g.attributes.uv.setUsage(DynamicDrawUsage);
 const cliff=new BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);
 g.setAttribute('scrollCliff',cliff);
 const mesh=new Mesh(g,stone);mesh.name='ScrollEscarpment';
 let used=0,fold;
 // A CPU-only view onto the movable ridge. It shares the vertex arrays
 // so the fixed outer walls neither change normals nor cost a rescan.
 function localNormals(m){
  const part=new BufferGeometry();
  for(const key of ['position','normal']){
   const a=g.attributes[key].array.subarray(m*verts*3,(m+1)*verts*3);
   part.setAttribute(key,new BufferAttribute(a,3));
  }
  const index=new Uint16Array(ridgeIndices.slice(0,slices*strip));
  part.setIndex(new BufferAttribute(index,1));
  const cut=(slices/2-1)*strip;
  return ()=>{
   for(let k=cut;k<cut+strip;k++)index[k]=ids[m*slices*strip+k]-m*verts;
   part.computeVertexNormals();
   g.attributes.normal.needsUpdate=true;
  };
 }
 function strata(m,a){
  const length=Math.sqrt(a.length2),ux=a.dx/length,uz=a.dz/length;
  const from=3*m*verts,to=from+3*verts;
  let lo=Infinity,hi=-Infinity;
  for(let k=from;k<to;k+=3){
   const x=xyz[k]-a.x,z=xyz[k+2]-a.z;
   cliff.array[k]=ux*x+uz*z-length*.5;
   cliff.array[k+1]=ux*z-uz*x;
   lo=min(lo,xyz[k+1]);hi=max(hi,xyz[k+1]);
  }
  for(let k=from;k<to;k+=3)cliff.array[k+2]=(xyz[k+1]-lo)/max(.001,hi-lo);
 }
 // print(data,3) has already produced the final survey. Reconstruct
 // the previously pressed side once, including after a cold seek.
 function open(data,pass,x,z){
  const ridge=data.ridge,age=pass?.bird?.age;
  if(!(pass?.openAt>=0&&pass.sides===3&&pass.halfSide&&age>=0&&age<ridgeFoldTime)){
   if(fold)print(data,3);
   return;
  }
  if(fold&&(fold.openAt!==pass.openAt||fold.side!==pass.halfSide))print(data,3);
  const m=ridge.index,start=m*verts;
  if(!fold){
   const snapshot=()=>xyz.slice(start*3,(start+verts)*3);
   const end=snapshot();
   sculpt(data,m,xyz,paint,pass.offer?.from??(3-pass.halfSide));
   seatCrest(data,ridge,xyz);
   fold=creaseRidge({from:snapshot(),end,xyz,ids,ridgeIndices,slices,bedding,
    ridge,size,side:pass.halfSide,openAt:pass.openAt});
   fold.normals=localNormals(m);
  }
  if(!fold.step(age,x,z))return;
  strata(m,data.spines[m]);
  for(let k=start;k<start+verts;k++)uv[2*k+1]=xyz[3*k+1]-paper(xyz[3*k],xyz[3*k+2]);
  g.attributes.position.needsUpdate=cliff.needsUpdate=g.attributes.uv.needsUpdate=true;
  g.index.needsUpdate=true;
  fold.normals();
 }
 function print(data,sides=0){
  fold=null;
  const {spines,seed,i,j}=data;
  mesh.visible=!(i===0&&j===-1);
  if(!mesh.visible)return;
  if(seed!==bankSeed||i!==bankI||j!==bankJ){
   bank.set(data.height||surveyPage(pageBuffer(),seed,i,j).height);
   bankSeed=seed;bankI=i;bankJ=j;
  }
  const ridge=scrollRidge(seed,i,j,spines),target=ridge?.index;
  for(let m=0;m<spines.length;m++)sculpt(data,m,xyz,paint,target===m?sides:0);
  const perch=ridge&&seatCrest(data,ridge,xyz);
  for(let m=0;m<spines.length;m++)strata(m,spines[m]);
  const start=spines.length*verts,first=spines.length*slices*strip;
  ids.set(ridgeIndices);
  const {next,face}=ridge?
   crags(data,ridge,perch,xyz,paint,cliff.array,ids,start,first,paper):
   {next:start,face:first};
  ids.fill(0,face);
  // The stone shader uses uv.y for the actual rise above the paper,
  // in metres, not a normalized height or a horizontal water plane.
  for(let k=0;k<next;k++)uv[2*k+1]=xyz[3*k+1]-paper(xyz[3*k],xyz[3*k+2]);
  g.index.needsUpdate=cliff.needsUpdate=g.attributes.uv.needsUpdate=true;
  // Normals are computed over the fixed index buffer, including reserve
  // slots. A page with fewer peaks must not retain the previous crest.
  if(next<used){
   xyz.fill(0,next*3,used*3);
   cliff.array.fill(0,next*3,used*3);
   for(let k=next;k<used;k++){
    uv[2*k+1]=1;
    paint[4*k]=paint[4*k+1]=paint[4*k+2]=0;
   }
  }
  used=next;
  // Both central rows are inside the 3.2m cut on all generated spines.
  // Collapse their connecting strip so no below-ground face spans it.
  const skip=sides===3&&target!=null?(target*slices+slices/2-1)*strip:-1;
  if(skip>=0)ids.fill(target*verts+(slices/2-1)*across,skip,skip+strip);
  g.setDrawRange(0,face);
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;
  g.computeVertexNormals();
 }
 return {mesh,print,open};
}
