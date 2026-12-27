import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {scrollSize} from './spring-scroll-terrain.js';

const {abs,min,max,sin,cos,hypot,sign,round}=Math;
function ease(a,b,x){
 const t=max(0,min(1,(x-a)/(b-a)));
 return t*t*(3-2*t);
}

// Site the roots on the actual printed mesh. The high shoulder never
// changes during the split. No height field or collision proxy can
// provide this ledge. Read only the outward slope above the wash line.
export function findPines(g,axis){
 const {position:p,scrollCliff:c,normal:n,uv}=g.attributes;
 const forward=sign(axis.z),nx=-axis.w*forward,nz=axis.z*forward;
 const roots=[];
 function pick(u0,v0,h0,size,lean,near){
  let best=Infinity,at;
  for(let k=0;k<p.count;k++){
   const u=forward*c.getX(k),v=forward*c.getY(k),h=uv.getY(k);
   if(u<8.03||u>11.8||v<4.84||v>8.6||h<1.29||h>7.35)continue;
   const up=n.getY(k),out=n.getX(k)*nx+n.getZ(k)*nz;
   if(up<.2||out<.22)continue;
   const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
   const apart=near?hypot(x-near.x,y-near.y,z-near.z):0;
   if(near&&(apart<.47||apart>1.18||y>near.y+.28))continue;
   const score=.69*abs(u-u0)+.44*abs(v-v0)+.42*abs(h-h0)-.78*up-.34*out;
   if(score>=best||roots.some(a=>a!==near&&hypot(a.x-x,a.y-y,a.z-z)<.96*max(a.size,size)))continue;
   best=score;
   at={x,y,z,k,size,lean:lean<0?max(lean,-(u-7.15)/(1.29*size)):lean};
  }
  if(at&&best<1.42)roots.push(at);
 }
 pick(9.23,5.83,4.83,1.24,-1);
 pick(8.42,6.65,2.55,.79,-1.14);
 const low=roots[1];
 if(low){
  const axisU=forward*c.getX(low.k),axisV=forward*c.getY(low.k);
  pick(axisU+.49,axisV+.26,uv.getY(low.k)-.32,.54,.92,low);
 }
 return roots;
}

// A broken diagonal of younger trees runs from a wind-cut crown to the
// next exposed seam. Use the ledges present on this hill. If the two
// seats do not exist or cannot be connected, leave the bare wall intact.
export function pineRun(g,axis,roots){
 const [high,low]=roots,row=[];
 if(!low||high.size<.9||high.y-low.y<1.28)return row;
 const {position:p,scrollCliff:c,normal:n,uv}=g.attributes;
 const d=sign(axis.z),nx=-d*axis.w,nz=d*axis.z;
 const span=hypot(high.x-low.x,high.y-low.y,high.z-low.z);
 if(span>6.8)return row;
 const shelf=[];
 for(let k=0;k<p.count;k++){
  const u=d*c.getX(k),v=d*c.getY(k),h=uv.getY(k);
  if(u<7.86||u>12.7||v<4.86||v>9.05||h<1.03||h>8.27)continue;
  const up=n.getY(k),out=nx*n.getX(k)+nz*n.getZ(k);
  if(up<.085||out<.27)continue;
  const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
  if(roots.some(a=>hypot(x-a.x,y-a.y,z-a.z)<.36))continue;
  shelf.push({x,y,z,k,u,v,up,out});
 }
 const pick=(t,du,dv,size,leans)=>{
  const near=1-t;
  const u=d*(near*c.getX(low.k)+t*c.getX(high.k))+du;
  const v=d*(near*c.getY(low.k)+t*c.getY(high.k))+dv;
  const y=near*low.y+t*high.y;
  let best=.97,b;
  for(const a of shelf){
   const score=hypot(.91*(u-a.u),.66*(v-a.v),1.18*(y-a.y))-.29*a.up-.12*a.out;
   if(score>=best||row.some(r=>hypot(a.x-r.x,a.y-r.y,a.z-r.z)<.45*(size+r.size)))continue;
   best=score;b=a;
  }
  if(!b)return;
  const lean=max(leans,-(b.u-7.09)/(1.2*size));
  row.push({...b,size,lean});
 };
 // The upper knot leans with the old trunk. Then leave a broken strip
 // of exposed stone, an overlapping lower shelf and one trailing tip.
 pick(1.15,.26,.14,1.01,-.76);
 pick(.91,.55,.72,.69,-1.07);
 pick(.64,-.39,.31,1.32,-1.09);
 pick(.48,.44,.8,.71,-1.24);
 pick(.45,-.12,.215,.52,-.87);
 pick(.29,-.17,.91,1.05,-.87);
 pick(.15,.28,.29,.61,-1.21);
 pick(-.084,-.12,-.18,.55,-.61);
 return row;
}

// A root runs down a real incident edge. The last point lies in the
// rock and the middle one stands proud of it. A thin crown with no
// slope contact reads as a separate floating mark at low elevation.
function foothold(g,k){
 const edge=[],ids=g.index.array,p=g.attributes.position;
 for(let t=0;t<g.drawRange.count;t+=3){
  if(ids[t]!==k&&ids[t+1]!==k&&ids[t+2]!==k)continue;
  for(let j=t;j<t+3;j++){
   const m=ids[j];
   if(m===k||edge.some(e=>e.m===m))continue;
   const x=p.getX(m)-p.getX(k),y=p.getY(m)-p.getY(k),z=p.getZ(m)-p.getZ(k);
   const d=hypot(x,y,z);
   if(d>.07&&y<.18)edge.push({m,x,y,z,d});
  }
 }
 return edge;
}

// One twisted trunk, a broken spur and asymmetrical sprays of needles.
// Coordinates are in metres. The crown grows along the rock before
// turning upward. Shared vertices keep even the fine twig tips closed.
function paintTrees(g,axis,roots,terrain){
 const {position:p,colour:c}=g.attributes,indices=g.index.array;
 const ux=axis.z*sign(axis.z),uz=axis.w*sign(axis.z);
 let vertices=0,count=0;
 const tri=(a,b,d)=>{indices[count++]=a;indices[count++]=b;indices[count++]=d;};
 for(const root of roots){
  const {x,y,z,size,lean}=root;
  const bark=[.139,.123,.106],needle=[.063,.19,.152],tip=[.257,.41,.232];
  function vertex(u,h,v,tone,scale){
   const k=vertices++;
   p.setXYZ(k,x+size*(ux*lean*u-uz*v),y+size*h,z+size*(uz*lean*u+ux*v));
   c.setXYZ(k,tone[0]*scale,tone[1]*scale,tone[2]*scale);
   return k;
  }
  if(root.sapling){
   // A crooked stem, two ascending side shoots and an off-centre
   // leader. Vary the length, sweep and needle profile along the run.
   const phase=1.788*root.k+2.62*y;
   const wind=.12*cos(phase),bend=.38+.15*sin(phase);
   const height=.815+.201*cos(phase*1.9),shoot=.466+.147*sin(phase*.93);
   const rings=vertices;
   function stem(u,h,v,r){
    const edge=vertices;
    for(let k=0;k<3;k++){
     const a=phase+k*2.094395;
     vertex(u+r*cos(a),h+r*.52*sin(a),v-r*.76*sin(a),bark,.73+.35*cos(a));
     if(edge===rings)continue;
     const next=(k+1)%3;
     tri(edge+k-3,edge+next-3,edge+k);
     tri(edge+k,edge+next-3,edge+next);
    }
   }
   stem(0,-.082,-.094,.071);
   stem(0,0,0,.062);
   stem(bend*.38,.225,.213,.043);
   stem(bend,height,.54,.018);
   tri(rings+9,rings+10,rings+11);
   function plume(u,h,v,r,start,lobes,knot=true){
    const foot=vertex(u-.026,h-r*.24,v-.051,needle,.37);
    const peak=vertex(u+.063,h+r*.39,v,tip,.67+.21*cos(start));
    if(knot){
     tri(rings+6,rings+7,foot);tri(rings+7,rings+8,foot);
    }
    const ring=vertices;
    const step=6.283185/lobes;
    // Short, shadowed inner folds. The outside of each tuft is a fan
    // of fine, projecting tips swept forward by the prevailing wind.
    for(let k=0;k<lobes;k++){
     const a=k*step+start,w=r*(.585+.13*sin(3*a)+.11*cos(6*a));
     vertex(u+w*cos(a),h+w*(.05+wind+.19*sin(4*a)),v+.74*w*sin(a),
       k===2?tip:needle,.75+.24*cos(a));
    }
    for(let k=0;k<lobes;k++){
     const a=(k+.37)*step+start,w=r*(1.12+.163*sin(3*a)+.144*cos(7*a));
     const j=ring+k,l=ring+(k+1)%lobes;
     tri(j,l,peak);tri(foot,l,j);
     const end=vertex(u+w*cos(a)+.211*r,h+r*(.273+.23*sin(3*a)+.12*cos(a)),
       v+.67*w*sin(a)+.066*r,k%3?needle:tip,.67+.36*sin(a+phase));
     tri(j,end,l);
    }
   }
   // Neighbouring crowns share their silhouette in the dense part,
   // then separate into leaning gallery trees at the lip of the slope.
   const elder=size>.84;
   plume(shoot,.27+wind,.448+wind,.368+wind*.24,phase,5);
   plume(-.13,.57*height+wind*.41,.422,.31+wind*.29,phase+1.32,5);
   if(elder)plume(.19+wind,.504*height,.51,.28,phase+2.4,4);
   plume(bend,height,.54,.3+.056*cos(phase),phase+.51,elder?4:5,false);
   continue;
  }
  // Orient each cross section perpendicular to the branch tangent.
  function branch(path){
   let base;
   for(let j=0;j<path.length;j++){
    const [u,h,v,r]=path[j],a=path[max(0,j-1)],b=path[min(j+1,path.length-1)];
    const du=b[0]-a[0],dh=b[1]-a[1],dv=b[2]-a[2];
    const t=max(.00001,hypot(du,dh)),l=hypot(t,dv),head=vertices;
    for(let k=0;k<5;k++){
     const angle=k*1.256637+.187*j,s=cos(angle)*r/t,f=sin(angle)*r/l;
     vertex(u-dh*s-du*dv*f/t,h+du*s-dh*dv*f/t,v+t*f,bark,.84+.27*cos(angle+.6));
     if(j){
      const next=(k+1)%5;
      tri(base+k,base+next,head+k);tri(head+k,base+next,head+next);
     }
    }
    base=head;
   }
   tri(base,base+1,base+2);tri(base+2,base+3,base+4);tri(base,base+2,base+4);
  }
  const start=root.k;
  const rays=foothold(terrain,start);
  function rootlet(ray){
   const l=min(.91,.47*size/ray.d)/size;
   const u=(ux*ray.x+uz*ray.z)*l/lean,v=(ux*ray.z-uz*ray.x)*l;
   const h=ray.y*l;
   if(hypot(u,h)<.026)return;
   branch([[.036,.099,.122,.039],[u*.47,h*.43+.037,v*.47+.059,.029],
    [u*.87,h*.84,v*.89+.031,.019],[u,h,v-.018,.008]]);
  }
  for(const side of [-1,1]){
   let best=-Infinity,chosen;
   for(const ray of rays){
    const score=(side*(ux*ray.x+uz*ray.z)-.47*ray.y)/ray.d;
    if(score>best){best=score;chosen=ray;}
   }
   if(best>.27)rootlet(chosen);
  }
  // Within the same patch, the shadowed seedlings bend lower and
  // turn away from the single tall trunk. They share no lifted top.
  if(size<.9){
   branch([[0,-.046,-.093,.089],[0,0,0,.084],[.04,.159,.19,.059],
    [.19,.178,.346,.05],[.442,.121,.53,.031],[.75,.237,.605,.014]]);
   branch([[.04,.153,.182,.047],[-.174,.252,.304,.028],[-.246,.395,.51,.012]]);
   spray(-.245,.42,.535,.264,1.62);
   spray(.03,.321,.523,.298,.54);
   spray(.34,.215,.608,.238,1.13);
   spray(.657,.293,.638,.313,1.83);
   spray(.819,.323,.625,.184,.31);
   if(lean>0){
    branch([[.03,.149,.19,.036],[-.015,.427,.42,.025],[.136,.647,.538,.014]]);
    spray(.124,.651,.544,.241,1.45);
   }else{
    branch([[.042,.124,.171,.044],[.17,.306,.43,.033],[.096,.47,.58,.026],
     [.264,.609,.61,.019],[.381,.81,.544,.008]]);
    spray(.147,.578,.641,.29,2.69);
    spray(.381,.825,.569,.235,1.76);
   }
   continue;
  }
  branch([[-.045,-.094,-.117,.081],[0,0,0,.078],[.06,.17,.192,.061],
    [.206,.327,.30,.046],[.173,.522,.42,.038],[.277,.67,.478,.031],
    [.195,.874,.519,.021],[.34,1.043,.555,.009]]);
  branch([[.172,.49,.403,.037],[.365,.515,.556,.028],[.646,.43,.605,.019],
    [.779,.494,.699,.013],[.943,.468,.71,.005]]);
  branch([[.187,.335,.327,.028],[.23,.351,.585,.018],[.153,.399,.813,.007]]);
  branch([[.254,.687,.486,.026],[.121,.693,.528,.022],[-.087,.614,.544,.016],
    [-.249,.712,.621,.008]]);
  branch([[.214,.85,.51,.021],[.45,.795,.45,.016],[.624,.869,.477,.007]]);
  branch([[.172,.517,.412,.018],[.061,.548,.383,.012],[-.048,.505,.441,.004]]);
  function spray(u,h,v,width,phase){
   const foot=vertex(u,h-.21*width,v,needle,.55);
   const crown=vertex(u+.07*width,h+.49*width,v,tip,.95);
   const ring=vertices;
   for(let k=0;k<13;k++){
    const a=k*.483322+phase;
    const w=width*(.86+.13*cos(3*a)+.12*sin(5*a+phase));
    vertex(u+w*cos(a),h+w*(.08+.13*sin(4*a)),v+.68*w*sin(a),
      k%4===0?tip:needle,.88+.32*cos(2*a));
   }
   for(let k=0;k<13;k++){
    const j=ring+k,m=ring+(k+1)%13;
    tri(j,m,crown);tri(foot,m,j);
    const a=(k+.41)*.483322+phase;
    const w=width*(1.01+.22*sin(3*a)+.11*cos(7*a));
    const end=vertex(u+w*cos(a),h+w*(.21+.21*sin(6*a)),v+.78*w*sin(a),
      k%3?needle:tip,.68+.31*sin(a+phase));
    tri(j,end,m);
   }
  }
  // A subordinate stem emerges on the opposite side of the root.
  // Its low needles join the shaded underside of the old crown.
  branch([[.004,.06,.059,.041],[-.139,.155,.231,.031],[-.203,.176,.36,.022],
   [-.297,.082,.57,.017],[-.486,.131,.586,.009]]);
  branch([[-.143,.156,.243,.028],[-.283,.269,.457,.018],[-.235,.438,.475,.01]]);
  spray(-.518,.159,.602,.252,1.81);
  spray(-.319,.22,.624,.211,3.81);
  spray(-.274,.427,.524,.183,2.37);
  spray(-.159,.319,.48,.186,.84);
  spray(.22,.39,.795,.204,.5);
  spray(.015,.438,.84,.152,1.7);
  spray(.665,.478,.6,.234,1.4);
  spray(.921,.516,.711,.184,2.65);
  spray(.794,.592,.673,.146,.61);
  spray(-.229,.707,.62,.202,.1);
  spray(-.092,.766,.521,.132,1.95);
  spray(.466,.849,.435,.162,2.6);
  spray(.651,.882,.481,.19,1.5);
  spray(.187,1.01,.609,.18,.62);
  spray(.397,1.053,.513,.252,2.74);
 }
 g.setDrawRange(0,count);
 for(const attr of [g.index,p,c])attr.needsUpdate=true;
}

function pineMesh(){
 const g=new BufferGeometry();
 for(const name of ['position','colour'])g.setAttribute(name,
  new BufferAttribute(new Float32Array(3*1664),3).setUsage(DynamicDrawUsage));
 g.setIndex(new BufferAttribute(new Uint16Array(3*2400),1).setUsage(DynamicDrawUsage));
 const mat=new ShaderMaterial({transparent:true,side:DoubleSide,forceSinglePass:true,
  uniforms:{amount:{value:0},air:{value:0}},vertexShader:`
   attribute vec3 colour;
   varying vec3 pigment;
   void main(){
    pigment=colour;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 pigment;
   uniform float amount,air;
   void main(){gl_FragColor=vec4(mix(pigment,vec3(.209,.304,.334),air),amount);}`});
 const mesh=new Mesh(g,mat);
 mesh.name='ScrollShoulderPines';
 mesh.layers.set(paintOnlyLayer);mesh.renderOrder=1;
 mesh.frustumCulled=false;
 return mesh;
}

export function shoulderPines(group,stone){
 const shoots=new Float32Array(12),weight={value:0};
 stone.uniforms.rockShoots={value:shoots};
 stone.uniforms.rockThicket=weight;
 let mesh,source,version,root;
 stone.addEventListener?.('dispose',()=>{
  if(!mesh)return;
  mesh.geometry.dispose();mesh.material.dispose();mesh.removeFromParent();mesh=null;
 });
 return function show(q,focus,f,floor){
  weight.value=0;
  if(mesh)mesh.visible=false;
  if(!focus||!q)return;
  const amount=stone.uniforms.faultBank.value.z;
  if(!amount)return;
  const ix=round(focus.x/scrollSize)*scrollSize,iz=round(focus.z/scrollSize)*scrollSize;
  const tile=group.children.find(m=>m.name==='ScrollPage'&&m.position.x===ix&&m.position.z===iz);
  const face=tile?.getObjectByName('ScrollMassif');
  if(!face?.visible)return;
  const g=face.geometry;
  if(source!==g||version!==g.attributes.position.version){
   source=g;version=g.attributes.position.version;
   const axis=stone.uniforms.faultAxis.value,roots=findPines(g,axis);
   root=roots[0];
   if(root){
    if(!mesh){mesh=pineMesh();group.add(mesh);}
    mesh.position.set(ix,0,iz);
    const trees=roots.concat(pineRun(g,axis,roots).map(a=>({...a,sapling:true})));
    paintTrees(mesh.geometry,axis,trees,g);
    shoots.fill(0);
    const c=g.attributes.scrollCliff,d=sign(axis.z);
    for(const [j,a] of roots.entries())shoots.set([d*c.getX(a.k),d*c.getY(a.k),a.y,a.size],4*j);
   }
  }
  if(!root||!mesh)return;
  const dx=ix+root.x-q.x,dz=iz+root.z-q.z;
  const a=f.theta||0,b=f.phi||0;
  const across=dx*cos(a)-dz*sin(a),depth=dx*sin(a)+dz*cos(a);
  const height=(root.y-floor)*cos(b)-depth*sin(b);
  // Leave the player's hands and the readable part of the trail clear.
  const clear=ease(1.93,3.2,hypot(across,height));
  const distance=hypot(dx,dz);
  const fade=amount*clear*(1-ease(26.,33.6,distance));
  if(fade<.01)return;
  weight.value=mesh.material.uniforms.amount.value=fade;
  mesh.material.uniforms.air.value=.72*ease(13.,31.,distance);
  mesh.material.depthWrite=fade>.99;
  mesh.visible=true;
 };
}
