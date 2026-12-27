import {Mesh,BufferGeometry,BufferAttribute,DynamicDrawUsage} from '../../vendor/three.min.js';
import {profile} from './quill.js';
import {penAngle} from './strokes.js';

const {abs,ceil,min,max,cos,sin}=Math;
const pitch=.348,level=.005,guard=pitch*Math.SQRT2+.005;

export function ease(a,b,x){
 const k=max(0,min(1,(x-a)/(b-a)));
 return k*k*(3-2*k);
}

// Share the master's physical cross-section. At either aperture set back
// the raised grain by one cell diagonal. Interpolation cannot close a gap.
export function scrollDip(z,x,y){
 if(x<0||x>z.reach||abs(y)>z.r*3.4)return 0;
 const dry=min(z.aperture?abs(x-z.margin)-z.aperture:Infinity,
  z.bridgeAt!=null?abs(x-z.bridgeAt)-z.bridgeW:Infinity);
 if(dry<guard)return 0;
 const cut=profile(z,x),d=abs(y-cut.c)/max(.01,cut.r);
 if(d>=1)return 0;
 const head=z.reach*min(1,z.t/z.wind*1.483);
 const gain=ease(guard,.91,dry)*ease(0,.73,head-x)*ease(0,.22,z.life-z.t)*ease(0,.43,x);
 return gain*((ease(.53,.83,d)-ease(.83,1,d))*.105-.319*(1-ease(.19,.74,d)));
}

// The line of the escarpment continues onto the print. The four last
// shoulders end at the surveyed solid sockets, with a little trailing
// ink towards the valley. Coordinates are local metres, then half width.
const spurs=[
 [[-19.8,-8.5,4.1],[-15.6,-6.7,3.2],[-13.1,-4.2,3.1],[-9.9,-2.6,2.74],[-5.7,-1.71,.34]],
 [[-15.9,-13.5,3.5],[-13.9,-8,2.2],[-10.8,-5.6,1.61],[-7.6,-4.36,.31]],
 [[-17.8,4.5,3.1],[-14.7,4.17,2.2],[-12.3,3.04,1.42],[-9.9,3.26,1.83],[-6.87,4.27,.31]],
 [[-17.2,6.37,1.98],[-14.12,6.47,1.69],[-10.63,3.52,1.14]],
 [[20,-8.6,3.86],[16.71,-6.92,3.43],[13.97,-7.12,2.85],[10.2,-4.2,2.13],[5.48,-2.48,.42]],
 [[13.8,-15,3.38],[12.26,-10.32,2.26],[9.77,-8.6,1.87],[7.85,-5.55,.45]],
 [[18.8,7.12,2.13],[15.3,7.52,2.81],[12.9,5.48,2.19],[8.8,4.4,2.47],[6.34,2.91,.41]],
 [[15.14,10.28,1.61],[10.88,7.56,2.03],[8.8,4.4,1.37]]
];
const slopes=spurs.flatMap(path=>path.slice(1).map(([u,v,r],i)=>{
 const [x,z,w]=path[i],dx=u-x,dz=v-z;
 return {x,z,w,dx,dz,dw:r-w,length2:dx*dx+dz*dz};
}));
function foothill(x,z){
 if(abs(x)<4.7)return 0;
 const t=x-.25*z;
 const dx=.22*sin(1.79*z)+.086*cos(3.42*t);
 const dz=.36*sin(1.22*t)+.13*sin(3.81*x+z);
 let d=1;
 for(const a of slopes){
  const u=x+dx-a.x,v=z+dz-a.z;
  const h=max(0,min(1,(u*a.dx+v*a.dz)/a.length2));
  d=min(d,((u-h*a.dx)**2+(v-h*a.dz)**2)/(a.w+h*a.dw)**2);
 }
 return (1-ease(.01,1,d))*(.883+.117*sin(3.7*z+.81*x+2.76*dz));
}

function trim(poly,axis,limit,sign){
 const out=[];
 for(let j=0;j<poly.length;j++){
  const a=poly[j],b=poly[(j+1)%poly.length];
  const v=sign*(a[axis]-limit),w=sign*(b[axis]-limit);
  if(v>=0)out.push(a);
  if(v<0&&w>0||v>0&&w<0){
   const t=v/(v-w);
   out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
  }
 }
 return out;
}

// Clip the last cells to the surveyed shore. The paper and the water
// underneath it never extend the playable outline, even at a sharp tip.
function tessellate(edge){
 const pos=[],ids=[],uv=[],color=[],index=new Map();
 const z=edge.map(p=>p[1]),lo=min(...z),hi=max(...z);
 function point([x,z]){
  const key=Math.round((x+40)*100000)*10000000+Math.round((z+40)*100000);
  if(index.has(key))return index.get(key);
  const k=pos.length/3;
  index.set(key,k);pos.push(x,level,z);uv.push(.78,1);color.push(.49,.48,.39,1);
  return k;
 }
 for(let j=0;j<ceil((hi-lo)/pitch);j++){
  const h=lo+j*pitch;
  const strip=trim(trim(edge,1,h,1),1,h+pitch,-1);
  const xx=strip.map(p=>p[0]),left=Math.floor(min(...xx)/pitch),right=ceil(max(...xx)/pitch);
  for(let i=left;i<right;i++){
   const cell=trim(trim(strip,0,i*pitch,1),0,(i+1)*pitch,-1);
   for(let k=2;k<cell.length;k++){
    const [a,b,c]=[cell[0],cell[k-1],cell[k]];
    const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(abs(area)<1e-7)continue;
    const u=point(a),v=point(b),w=point(c);
    if(u!==v&&u!==w&&v!==w)ids.push(u,area>0?w:v,area>0?v:w);
   }
  }
 }
 const g=new BufferGeometry();
 const attr=(k,a,n)=>g.setAttribute(k,new BufferAttribute(new Float32Array(a),n));
 attr('position',pos,3);attr('color',color,4);attr('uv',uv,2);
 g.attributes.position.setUsage(DynamicDrawUsage);
 g.setIndex(ids);
 g.computeVertexNormals();
 g.computeBoundingSphere();
 g.boundingSphere.radius+=.4;
 return g;
}

// Re-sample in world metres. Freeze the surface below the two actual
// actors, the old prop sockets and the bridge abutments. No simulation
// value, held input or camera coordinate participates in the brush.
export function paperSurface(o,material){
 const geometry=tessellate(o.edge);
 const mesh=new Mesh(geometry,material);
 mesh.name='ScrollGround';
 return {mesh,draw:scrollRelief(o,geometry)};
}

export function scrollRelief(o,geometry,continuous=false){
 const plan=prepareScrollRelief(o,geometry,continuous);
 let step=plan.next();
 while(!step.done)step=plan.next();
 return step.value;
}

// The artist's page also uses this displacement, but has continuous
// valley colours and raised borders instead of a clipped waterfront.
export function* prepareScrollRelief(o,geometry,continuous){
 const position=geometry.attributes.position,p=position.array;
 const free=new Float32Array(position.count),grain=new Float32Array(position.count);
 const rest=new Float32Array(position.count);
 const edges=o.edge.map(([x,z],k)=>{
  const [u,v]=o.edge[(k+1)%o.edge.length],l=Math.hypot(u-x,v-z);
  return [x,z,(z-v)/l,(u-x)/l];
 });
 for(let i=0;i<position.count;i++){
  if(continuous&&i%2048===0)yield;
  const x=p[3*i],z=p[3*i+2];
  rest[i]=p[3*i+1];
  let margin=Infinity;
  for(const a of edges)margin=min(margin,(x-a[0])*a[2]+(z-a[1])*a[3]);
  if(continuous&&margin<guard)continue;
  const shore=ease(0,2.49,margin);
  let toe=Infinity;
  for(const [u,v,r] of o.props){
   const dx=x-u,dz=z-v;
   const gap=Math.sqrt(dx*dx+dz*dz)-r;
   margin=min(margin,gap);
   if(!continuous&&gap<1)toe=min(toe,gap+.13*sin(4.7*dx+2.91*dz)+.087*cos(6.2*dz-1.33*dx));
  }
  const slope=continuous?geometry.attributes.color.getZ(i):foothill(x,z);
  if(!continuous)geometry.attributes.color.setXYZ(i,shore,ease(-.24,.62,toe),slope);
  free[i]=ease(guard,1.13,margin);
  grain[i]=free[i]*slope*(.024+.013*cos(4.74*z+1.03*x));
 }
 let folded=false;
 const still=(x,z,q,r)=>q?ease(r*r,(r+.78)**2,(x-q.x)**2+(z-q.y)**2):1;
 function draw(s,q){
  const wave=!q.quiet&&q.turn>0&&q.turn<1;
  const active=q.strokes.length>0||wave;
  if(!active&&!folded)return;
  folded=active;
  const pens=q.strokes.map(mark=>{
   const a=penAngle(mark);
   return {mark,u:cos(a),v:sin(a)};
  });
  const hero=(s.p.r||.377)+guard,master=(q.master?.r||.81)+guard;
  for(let j=1,i=0;j<p.length;j+=3,i++){
   if(!active||!free[i]){p[j]=rest[i];continue;}
   const x=p[j-1]+o.x,z=p[j+1]+o.y;
   let depth=0;
   for(const {mark,u,v} of pens){
    const dx=x-mark.x,dz=z-mark.y;
    const y=scrollDip(mark,u*dx+v*dz,u*dz-v*dx);
    // A raised lip on one stroke must not fill the other ink channel.
    if(y<0?y<depth:depth>=0&&y>depth)depth=y;
   }
   // The soft, travelling paper buckle belongs to the phase cut alone.
   // Once writing starts, both apertures stay absolutely level.
   const rise=wave&&!pens.length?grain[i]*ease(5.85,.32,abs(45*q.turn-22-p[j-1])):0;
   const relief=rise+depth*free[i]*(q.quiet?.24:1);
   p[j]=rest[i]+(relief?relief*still(x,z,s.p,hero)*still(x,z,q.master,master):0);
  }
  position.needsUpdate=true;
 }
 return draw;
}
