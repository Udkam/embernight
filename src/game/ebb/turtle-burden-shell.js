import {BufferGeometry,Float32BufferAttribute,Mesh} from '../../vendor/three.min.js';
import {stain} from './festival-joinery.js';

// The original three buildings are part of BackCityTurtleBody. Preserve
// the source geometry for old scenes and separate whole triangles on the
// actor clone, once per GLB. Positions below are local to its crown.
export const homes=[
 {name:'Lantern',x:-.728,z:.374,w:.343,d:.403},
 {name:'Rice',x:.732,z:.321,w:.318,d:.448},
 {name:'Paper',x:.032,z:-.558,w:.524,d:.348}
];
export const shelf=1.043;
const built=new WeakMap();
const {abs,max,hypot,sin,cos,PI}=Math;
const homePigment={
 0x491310:'40545d',0x290306:'66332b',0x25190e:'ad7536',0x0d1b18:'554539',
 0x102324:'466267',0x412112:'70533f',0x673817:'ab8356'
};
function timber(){
 const position=[],normal=[],color=[],uv=[];
 const add=(x,y,z,a,b,c,tone,r,g)=>{
  position.push(x,y,z);normal.push(a,b,c);
  color.push(((tone>>16)&255)/255,((tone>>8)&255)/255,(tone&255)/255,1);
  uv.push(r,g);
 };
 function panel(points,shade,lit=0){
  const a=points[0];
  for(let i=2;i<points.length;i++){
   const p=points[i-1],q=points[i];
   const [u,h,v]=p.map((x,j)=>x-a[j]),[k,l,m]=q.map((x,j)=>x-a[j]);
   const nx=h*m-v*l,ny=v*k-u*m,nz=u*l-h*k,d=hypot(nx,ny,nz);
   if(d<.00001)continue;
   for(const t of [a,p,q])add(...t,nx/d,ny/d,nz/d,stain(shade),.62,1-lit);
  }
 }
 function finish(){
  const g=new BufferGeometry();
  for(const [key,values,n] of [['position',position,3],['color',color,4],['normal',normal,3],['uv',uv,2]])
   g.setAttribute(key,new Float32BufferAttribute(values,n));
  return g;
 }
 return {add,panel,finish};
}
function seats(b){
 for(const {x,z,w,d} of homes){
  const at=(u,h,v)=>[x+u*w,h,z+v*d];
  const edge=[[-.972,-.763],[-.692,-1],[.774,-1],[1,-.68],[1,.87],[-.87,1]];
  const row=(r,h)=>edge.map(([u,v])=>at(r*u,h,r*v));
  const floor=row(1.03,.851),foot=row(1.075,1.055),rim=row(.939,1.069);
  for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length;
   b.panel([floor[i],floor[j],foot[j],foot[i]],'302e2a');
   b.panel([foot[i],foot[j],rim[j],rim[i]],'856844');
  }
  b.panel(rim,'1f3537');
  for(const u of [-.61,.32]){
   b.panel([at(u,1.071,-.73),at(u+.31,1.071,-.69),at(u+.31,1.071,.662),at(u,1.071,.704)],'544332');
  }
 }
}
function traces(id,b){
 if(id===0){
  // A low lamp bowl sits under the broken corner of the tiled eave.
  const bowl=(a,r,y)=>[-.264+cos(a)*r,y,.494+sin(a)*r];
  for(let i=0;i<10;i++){
   const a=i*PI*.2,d=a+PI*.2;
   b.panel([bowl(a,.094,.101),bowl(d,.094,.101),bowl(d,.157,.187),bowl(a,.157,.187)],'98683b');
   b.panel([bowl(a,.155,.19),bowl(d,.155,.19),bowl(d,.104,.288),bowl(a,.104,.288)],'fbbb54',.34);
   b.panel([bowl(a,.104,.288),bowl(d,.104,.288),bowl(0,0,.329)],'ffe7a3',.21);
  }
 }else if(id===1){
  // Two dark lashings cross the ochre cover and follow its pitched roof.
  for(const t of [-.17,.212])for(const side of [-1,1]){
   const point=(d,z)=>[side*d,.93-.473*d+.207*z,z];
   const u=t+.066;
   b.panel([point(0,t),point(.353,t),point(.353,u),point(0,u)],'432e27');
  }
 }else{
  // A folded leaf lies across the rear roof. It stays below the mast.
  b.panel([[-.471,.513,-.077],[-.071,.671,-.073],[-.089,.607,-.403],[-.473,.451,-.406]],'e2cc96');
  b.panel([[-.471,.513,-.077],[-.473,.451,-.406],[-.563,.347,-.315],[-.542,.359,-.112]],'a79772');
 }
}

const pigment=(c,j)=>(Math.round(c.getX(j)*255)<<16)|(Math.round(c.getY(j)*255)<<8)|Math.round(c.getZ(j)*255);
function separate(source){
 const p=source.attributes.position,c=source.attributes.color,n=source.attributes.normal,u=source.attributes.uv;
 const body=new BufferGeometry(),huts=homes.map(timber),bed=timber(),shell=[];
 for(const [key,value] of Object.entries(source.attributes))body.setAttribute(key,value);
 const index=source.index;
 for(let i=0;i<index.count;i+=3){
  const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2);
  const top=max(p.getY(j),p.getY(k),p.getY(l));
  const ink=pigment(c,j);
  // The long hemp binding crosses the crown at 1.111. Only the three
  // rice sacks higher up share its pigment. Neither cut touches a scute.
  if(top<1.044||ink===0xad7a42&&top<1.115){shell.push(j,k,l);continue;}
  const x=p.getX(j),z=p.getZ(j);
  const leaf=ink===0x102324||ink===0x412112||ink===0x110909||
   ink===0xd89c45&&z<0||ink===0x673817&&abs(x)<.15;
  const id=leaf?2:x<0?0:1,home=homes[id],coat=homePigment[ink];
  for(const a of [j,k,l]){
   let X=p.getX(a)-home.x,Y=p.getY(a)-shelf,Z=p.getZ(a)-home.z;
   // The west eave lost a corner. Keep the underlying wall and both
   // lamp hooks, and expose the socket so it reads even from above.
   if(ink===0x491310&&X<-.129&&Z>.239){
    const bend=max(0,(-X-.129)*(Z-.239))*2.14;
    X+=bend*.51;Y-=bend*.71;Z-=bend;
   }
   huts[id].add(X,Y,Z,n.getX(a),n.getY(a),n.getZ(a),coat?stain(coat):ink,u.getX(a),u.getY(a));
  }
 }
 body.setIndex(shell);
 seats(bed);
 return {body,bed:bed.finish(),houses:huts.map((b,id)=>{traces(id,b);return b.finish();})};
}

// Hinge the lower three rings of the original face. Keep the eyes, neck,
// brow and dark upper lip on the skull and seal the two cut surfaces.
const hinge=[0,-.11553,.24102];
function mouth(source){
 const {position:p,normal:n,color:c,uv}=source.attributes;
 const lid=timber(),chin=timber(),throat=timber(),seam=new Map();
 for(let i=0;i<source.index.count;i+=3){
  const row=[0,1,2].map(k=>source.index.getX(i+k)),ink=pigment(c,row[0]);
  const lower=ink===0x091c1e&&row.every(j=>p.getY(j)<-.11);
  for(const j of row){
   let x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   if(lower&&y>-.12)seam.set(Math.atan2(z-.713,x),[x,y,z]);
   // A paler face separates the living animal from the blue shell in a
   // head-on view. The tiny eye inlays retain their original dark sockets.
   const eye=ink===0xd89c45;
   if(eye){
    x+=.27*(x-Math.sign(x)*.343);y+=.21*(y-.232);z+=.013;
   }
   const tone=eye?stain('ffe4a3'):ink===0x091c1e?stain(lower?'526655':'78866c'):ink;
   (lower?chin:lid).add(x,y,z,n.getX(j),n.getY(j),n.getZ(j),tone,uv.getX(j),uv.getY(j));
  }
 }
 const rim=[...seam.keys()].sort((a,b)=>a-b).map(a=>seam.get(a));
 const lip=([x,y,z])=>[1.108*x,y-.023,.713+(z-.713)*1.157];
 const base=([x,y,z])=>[.982*x,y-.166,.713+(z-.713)*.987];
 const edge=([x,y,z])=>[.827*x,y-.017,.711+(z-.713)*.864];
 const pit=([x,y,z])=>[.583*x,y-.112,.682+(z-.713)*.589];
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length];
  lid.panel([a,b,[0,-.114,.713]],'281d22');
  chin.panel([b,a,edge(a),edge(b)],'c79b68');
  chin.panel([edge(b),edge(a),pit(a),pit(b)],a[2]+b[2]>1.52?'904e35':'5e352f');
  chin.panel([pit(b),pit(a),[0,-.264,.671]],'382731');
  if(a[2]+b[2]<1.1)continue;
  chin.panel([a,b,lip(b),lip(a)],'ebc078');
  chin.panel([lip(a),lip(b),base(b),base(a)],'946332');
 }
 // A short arched beak hooks outside the lower rim when the jaws meet.
 // Its cant is readable in profile as well as in the raised three-quarter pose.
 const curve=t=>{
  const k=1-t*t;
  return [[.281*t,.039+.159*k,.971+.153*k],[.29*t,.015+.081*k,1.064+.197*k],
   [.251*t,-.077+.063*k,1.1+.226*k],[.236*t,-.074-.099*k,1.097+.193*k],
   [.206*t,-.091-.042*k,1.045+.133*k]];
 };
 for(let i=0;i<8;i++){
  const a=curve(i/4-1),b=curve((i+1)/4-1);
  for(const [j,shade] of ['a38958','d2aa69','f1d89a','7d5536'].entries())
   lid.panel([a[j],b[j],b[j+1],a[j+1]],shade);
 }
 // The throat is a folded membrane on the same hinge. Each pair of
 // attachment points is equally far from the axis on the two jaw plates.
 const cheek=([x,d],k)=>[x,k*d,d];
 const fold=[[-.414,.649],[-.355,.594],[-.224,.552],[0,.533],[.224,.552],[.355,.594],[.414,.649]];
 for(let i=1;i<fold.length;i++){
  const a=fold[i-1],b=fold[i];
  throat.panel([cheek(a,-1),cheek(a,1),cheek(b,1),cheek(b,-1)],i===1||i===6?'6b3e30':'321f24');
 }
 return {lid:lid.finish(),chin:chin.finish().translate(...hinge.map(x=>-x)),throat:throat.finish()};
}

function tiller(){
 // A blunt bronze steering blade on the existing narrow rudder stock.
 const blade=timber();
 const profile=[[-.073,.581],[-.196,.857],[-.242,1.193],[-.187,1.442],[.089,1.391],[.186,1.169],[.087,.645]];
 const side=k=>profile.map(([x,d])=>[x,-.296-.124*d+k,-d]);
 const top=side(.059),sole=side(-.087);
 blade.panel(top,'bc874c');blade.panel(sole,'60412d');
 for(let i=0;i<profile.length;i++){
  const j=(i+1)%profile.length;
  blade.panel([top[i],top[j],sole[j],sole[i]],'e1ab5a');
 }
 return blade.finish();
}

export function seatTurtle(root){
 const shell=root.getObjectByName('BackCityTurtleBody'),source=shell.geometry;
 const head=root.getObjectByName('BackCityTurtleHead'),rudder=root.getObjectByName('BackCityTurtleTailR');
 let parts=built.get(source);
 if(!parts){parts={...separate(source),...mouth(head.geometry),blade:tiller()};built.set(source,parts);}
 shell.geometry=parts.body;
 head.geometry=parts.lid;
 const add=(key,geometry,parent=shell)=>{
  const m=new Mesh(geometry,shell.material);m.name='BackCityTurtle'+key;parent.add(m);return m;
 };
 add('Seats',parts.bed);
 for(const [i,h] of homes.entries())add(h.name,parts.houses[i]).position.set(h.x,shelf,h.z);
 add('Chin',parts.chin,head).position.set(...hinge);
 add('Throat',parts.throat,head).position.set(...hinge);
 add('Blade',parts.blade,rudder);
}
