import {BufferGeometry,Float32BufferAttribute,Mesh,Vector3} from '../../vendor/three.min.js';
import {traceBough,ring} from './aurora-bough.js';
import {stain} from './festival-joinery.js';

const {PI,sin,cos,min,max,floor,abs}=Math,tau=2*PI;
const point=p=>new Vector3().fromArray(p);
const bark=['503833','654635','78553d','906947','966f53'];
const wet=['302832','453436','533e34','6d503c','7e6345'];

// The rings carry a second coordinate system around and along the growth.
// Fade the fine cuts at a grazing angle, before the ordinary spring light,
// shadows, returning pulse and mist are composited.
function woodInk(m){
 if(!m.vertexShader||!m.fragmentShader)return m;
 // Follow the arch from the near root to the turn behind the drying loft.
 // Keep this wash off the vertex colours shared with the pond image.
 const varyings='varying vec3 vWoodPath; varying float vWoodReach;\n';
 m.vertexShader='attribute vec3 woodPath; '+varyings+
  m.vertexShader.replace('world = q.xyz;',`
   world = q.xyz; vWoodPath=woodPath;
   vWoodReach=position.x+1.6*max(0.,-position.z-13.5);
  `);
 const mark='if(wick.w>.001)';
 m.fragmentShader=varyings+m.fragmentShader.replace(mark,`
  {
   vec2 grain=vWoodPath.xy;
   float drift=grit(grain*vec2(.54,.29));
   float furrow=grit(vec2(grain.x*1.94+drift*1.61,grain.y*.52));
   float arc=grain.x+.74*drift+.194*furrow+.079*sin(1.62*grain.y);
   float tooth=grit(vec2(arc*5.47,grain.y*1.92));
   float broad=1.-smoothstep(.21,.74,fwidth(arc));
   float fineCut=(tooth-.5)*(1.-smoothstep(.06,.38,fwidth(arc)));
   float cut=cos(6.283185*arc);
   float ridge=cos(6.283185*arc-1.28);
   float split=smoothstep(.39,.88,cut)*smoothstep(.21,.67,furrow+.37*fineCut);
   float relief=broad*(.21*ridge-.48*split)+.45*fineCut+.27*(drift-.5);
   float sky=smoothstep(.21,.81,n.y);
   float moss=sky*smoothstep(.618,.836,.49*drift+.31*scuff+.2*furrow);
   float damp=1.-smoothstep(.04,1.59,world.y);
   vec3 old=mix(c,base*(.51+.48*k*(.32+.68*h)+.19*sky),.74);
   old=mix(old,vec3(.247,.337,.225)*(.68+.53*k+.37*fineCut),.84*moss);
   float arch=smoothstep(-10.,-6.,vWoodReach);
   float rear=smoothstep(-4.,8.,vWoodReach);
   float stain=smoothstep(.30,.62,.72*drift+.28*furrow);
   old*=1.-arch*smoothstep(.30,.62,old.r)*(.08+.23*stain);
   old*=1.+relief*(1.-.36*rear)-.17*damp;
   old=mix(old,old*vec3(.57,.71,.82)+vec3(.041,.057,.071),.62*rear);
   old+=vec3(.018,.038,.053)*(1.-.76*k+.45*damp);
   c=mix(c,old,vWoodPath.z);
  }
  `+mark);
 return m;
}

// One indexed stock, shared by the dry pass and the pond's ray projection.
export function springAuroraWood(material){
 const geometry=new BufferGeometry(),position=[],color=[],uv=[],woodPath=[],index=[];
 function vertex(p,hue,value,x,y,wear=1){
  const id=position.length/3,c=stain(hue);
  position.push(p.x,p.y,p.z);
  color.push((c>>16&255)*value/255,(c>>8&255)*value/255,(c&255)*value/255,1);
  uv.push(.83,1);woodPath.push(x,y,wear);
  return id;
 }
 function stitch(a,b){
  for(let j=1;j<a.length;j++)index.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j]);
 }

 // Parallel cross sections keep grooves flowing through each elbow. The
 // seam is behind the stock, opposite the two views from the water.
 function sweep(curve,n,steps,palette=bark){
  const front=new Vector3(0,0,1),rows=[],end=curve.length-1;
  const seed=curve[0][0]*1.32+curve[0][2]*.83;
  const bands=n*.71;
  let arc=0;
  for(let i=0;i<=end*steps;i++){
   const u=i/steps,q=ring(curve,u),p=point(q),r=max(.005,q[3]);
   // Average the bearing over the width of a shoulder to keep the inner
   // lip from folding into itself at the two tight root turns.
   const span=min(.86,.24+1.36*r);
   const axis=point(ring(curve,min(end,u+span))).sub(point(ring(curve,max(0,u-span)))).normalize();
   if(abs(front.dot(axis))>.997)front.set(0,1,0);
   front.addScaledVector(axis,-front.dot(axis)).normalize();
   const up=front.clone().cross(axis),last=rows.at(-1);
   if(last)arc+=p.distanceTo(last.p);
   const age=min(1,r/.32),twist=.21*sin(arc*.87+seed)+.13*sin(1.54*arc-seed);
   const swell=.93+age*(.051*cos(arc*2.61-seed)+.138*sin(arc*1.71+seed)**6);
   const row={p,r,arc:arc+seed,band:bands,pts:[],ids:[]};
   for(let j=0;j<=n;j++){
    const angle=(j/n-.5)*tau,a=angle+twist;
    const score=.11*sin(3*angle+.51*arc+seed)+.069*cos(5*angle-.69*arc)
      -.143*max(0,cos(7*angle+.22*arc+seed))**5;
    const radial=front.clone().multiplyScalar(cos(a)).addScaledVector(up,.92*sin(a));
    const v=p.clone().addScaledVector(radial,r*swell*(1+age*score));
    const value=.47+.91*score+.139*radial.y+.12*sin(2*angle+.68*arc+seed);
    const shade=palette[max(0,min(4,floor(5*value)))];
    row.pts.push(v);
    row.ids.push(vertex(v,shade,.93+.45*score,j/n*bands,row.arc));
   }
   if(last)stitch(last.ids,row.ids);
   if(!i||i===end*steps){
    const centre=vertex(p,i?'916144':'422e2a',.81,0,row.arc,.39);
    for(let j=0;j<n;j++){
     const l=row.ids[j],h=row.ids[j+1];
     if(!i)index.push(centre,l,h);else index.push(centre,h,l);
    }
   }
   rows.push(row);
  }
  return rows;
 }

 // Sample the actual two triangles beneath each flake, including on
 // the tight inside bend. The lip turns back into the skin at both ends.
 function seat(rows,t,s,lift,hue,value){
  const i=min(rows.length-2,floor(t)),a=rows[i],b=rows[i+1],n=a.ids.length-1;
  const c=floor(s),j=(c%n+n)%n,u=t-i,v=s-c;
  const p=a.pts[j].clone().multiplyScalar(1-max(u,v)).addScaledVector(b.pts[j+1],min(u,v))
   .addScaledVector(u>v?b.pts[j]:a.pts[j+1],abs(u-v));
  const normal=p.clone().sub(a.p.clone().lerp(b.p,u)).normalize();
  return vertex(p.addScaledVector(normal,lift),hue,value,s/n*a.band,a.arc+u*(b.arc-a.arc),.8);
 }
 function peel(rows,start,end,side,width,height,moss=false){
  const inks=moss?['30282b','454b37','707748','535e40','34352d']:
   ['231c24','4b302b','bc986f','976948','412928'];
  let last;
  for(let i=start;i<=end;i++){
   const t=(i-start)/(end-start),weight=sin(PI*t);
   const centre=side+.61*sin(t*4.73+start)+.19*sin(i*1.73);
   const w=width*(.07+weight*(.82+.28*cos(i*2.59)));
   const h=height*(.16+weight*(.84+.23*sin(i*1.83)));
   const row=[[-1,-.012],[-.67,.22*h],[-.08,h],[.56,1.21*h],[1,-.018]]
    .map(([x,y],j)=>seat(rows,i,centre+w*x,y,inks[j],.92+.08*cos(i+j)));
   if(last)stitch(last,row);
   last=row;
  }
 }
 function scar(rows,at,side,length,width,height){
  let last;
  const centre=seat(rows,at,side,.09*height,'201d27',.75);
  const inks=['301e23','60382c','a87853','744937','432c29'];
  for(let j=0;j<=16;j++){
   const a=-tau*j/16,scale=1+.106*sin(3*a)+.056*cos(5*a);
   const row=[[.24,.18],[.43,.51],[.64,1],[.83,.68],[1,-.27]].map(([d,h],k)=>
    seat(rows,at+length*d*scale*cos(a),side+width*d*scale*sin(a),
     height*h*(1+.34*cos(a-.67)),inks[k],.85+.16*sin(a)));
   if(last){
    index.push(centre,row[0],last[0]);
    stitch(last,row);
   }
   last=row;
  }
 }

 function bud(tip,sign,size){
  const p=point(tip),axis=new Vector3(.49*sign,1,.21).normalize();
  const front=axis.clone().cross(new Vector3(0,0,1)).normalize(),side=axis.clone().cross(front);
  const base=vertex(p,'573529',1,0,0,0);
  const end=vertex(p.clone().addScaledVector(axis,size),'cbcb72',1,0,0,0);
  const rim=[];
  for(let j=0;j<5;j++){
   const a=tau*j/5;
   const q=p.clone().addScaledVector(axis,size*.36).addScaledVector(front,.245*size*cos(a))
    .addScaledVector(side,.17*size*sin(a));
   rim.push(vertex(q,j<2?'647349':'8d9958',1,0,0,0));
  }
  for(let j=0;j<5;j++){
   const l=rim[j],h=rim[(j+1)%5];index.push(base,h,l,end,l,h);
  }
 }

 traceBough((curve,n,_grain,part)=>{
  // The old loose spiral becomes interrupted plates seated on the trunk.
  if(part==='braid')return;
  if(part==='stock'){
   const stock=sweep(curve,18,5);
   peel(stock,2,10,9.81,1.28,.131);
   peel(stock,6,14,13.16,1.23,.059,true);
   peel(stock,10,17,11.94,.66,.094);
   peel(stock,9,22,7.29,.91,.099);
   peel(stock,14,23,10.14,1.05,.091);
   peel(stock,18,32,11.94,1.27,.066);
   peel(stock,21,26,7.71,.87,.04,true);
   peel(stock,28,33,8.82,.93,.058);
   peel(stock,30,39,10.57,.93,.044);
   peel(stock,34,42,12.68,1.19,.049);
   peel(stock,39,51,9.13,.78,.033);
   scar(stock,11.67,10.18,1.91,1.09,.169);
   scar(stock,26.41,9.43,1.21,1.27,.092);
  }else if(part==='root'){
   const root=sweep(curve,12,4,wet);
   // The second root doubles back. Its upper face is on the opposite
   // side of the transported frame, in the light from the waterfall.
   const side=curve[1][0]<curve[0][0]?-1:1;
   peel(root,1,11,6+side*2.27,1.08,.079);
   peel(root,5,15,6.29,.93,.062);
   peel(root,4,10,6+side*3.72,.82,.05,true);
  }else{
   // Open the sliver of sky above the arch. Keep both fork junctions,
   // the shoot returning to the loft and all seven cut tips pinned.
   curve=curve.slice();
   if(part==='fork'){
    const [x,y,z,r]=curve[2];
    curve[2]=[x,y+.18,z+.22,r*.91];
   }else if(part==='loft'){
    const [x,y,z,r]=curve[1];
    curve[1]=[x+.14,y-.27,z,r*.85];
   }else if(part==='tail'){
    const [x,y,z]=curve[0];
    curve[0]=[x,y,z,.134];
   }
   const rows=sweep(curve,n>7?n+2:n,n>7?4:n===7?3:2);
   if(n>7)peel(rows,1,rows.length-(part==='fork'?6:3),(n+2)*.54,.81,.045);
   const end=curve.at(-1);
   if(part==='spur'||part==='thorn'&&end[1]>6)bud(end,end[0]<-3?-1:1,.208);
  }
 });
 // Eccentric branch collars hug the two exposed grafts. Stop them
 // inside the rising limb so there is no flat cap above the joint.
 sweep([[-11.07,2.71,-11.22,.211],[-10.48,3.05,-11.025,.244],
  [-9.89,3.37,-11.013,.211],[-9.45,3.857,-11.24,.177],[-9.318,4.52,-11.486,.097]],8,3);
 sweep([[-9.52,3.27,-12.31,.184],[-8.785,3.61,-12.387,.235],
  [-8.13,3.926,-12.632,.186],[-7.39,4.282,-12.629,.106],[-6.693,4.443,-12.794,.051]],8,3);
 // A broken spur along the left shoulder, a short snag over the right
 // runner and sparse torn fibres leave the sun and waterfall unobscured.
 sweep([[-10.712,2.879,-11.53,.263],[-11.25,3.492,-11.397,.186],
  [-11.373,3.896,-11.239,.126],[-11.884,4.327,-11.325,.056],[-12.04,4.642,-11.26,.014]],7,3);
 sweep([[-11.384,3.886,-11.246,.078],[-11.337,4.128,-11.173,.047],
  [-11.482,4.45,-11.073,.011]],5,2);
 sweep([[1.19,3.56,-13.597,.093],[.754,3.852,-13.479,.069],
  [.612,4.029,-13.319,.043],[.231,4.132,-13.26,.013]],6,3);
 bud([.231,4.132,-13.26],-1,.164);
 sweep([[-8.263,3.096,-13.095,.071],[-8.619,2.642,-13.016,.042],
  [-8.682,2.357,-12.938,.029],[-8.995,2.009,-12.954,.009]],5,2,wet);
 sweep([[-8.628,2.656,-13.02,.033],[-8.573,2.272,-12.798,.024],[-8.49,2.168,-12.747,.007]],4,2,wet);
 geometry.setIndex(index);
 for(const [key,values,size] of [['position',position,3],['color',color,4],['uv',uv,2],['woodPath',woodPath,3]])
  geometry.setAttribute(key,new Float32BufferAttribute(values,size));
 geometry.computeVertexNormals();
 return new Mesh(geometry,woodInk(material));
}
