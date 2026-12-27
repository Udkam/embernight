import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {scrollPine} from './spring-scroll-land-pages.js';
import {scrollSize} from './spring-scroll-terrain.js';

const {abs,sin,cos,PI,max,min,hypot,atan2}=Math;
const smooth=(a,b,v)=>{const x=min(1,max(0,(v-a)/(b-a)));return x*x*(3-2*x);};

// Hand-laid pine on a projecting ledge. X leaves the wall, Z runs
// along the split. The first rings start inside the actual rock.
function cliffPine(){
 const points=[],tones=[],faces=[],sprays=[];
 function point(x,y,z,c,r){
  const index=points.length/3;
  points.push(x,y,z);
  const w=smooth(.16,1.94,x+.76*y);
  tones.push(c[0]*r,c[1]*r,c[2]*r,w*w);
  return index;
 }
 const bark=[.097,.067,.054],wood=[.317,.210,.108];
 const deep=[.013,.045,.048],leaf=[.068,.168,.121],light=[.326,.406,.232];
 const axis=new Vector3(),normal=new Vector3(),tangent=new Vector3();
 function branch(path,n=6){
  normal.set(0,0,1);
  for(let i=0;i<path.length;i++){
   const a=path[max(0,i-1)],b=path[min(i+1,path.length-1)];
   const [x,y,z,r]=path[i];
   axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
   tangent.crossVectors(axis,normal).normalize();
   normal.crossVectors(tangent,axis);
   for(let j=0;j<n;j++){
    const turn=2*PI*j/n+.26*i,u=cos(turn),v=sin(turn);
    const dx=normal.x*u+tangent.x*v,dy=normal.y*u+tangent.y*v,dz=normal.z*u+tangent.z*v;
    const radius=r*(1+.11*sin(i*4.1+j*5.6));
    const k=point(x+dx*radius,y+dy*radius,z+dz*radius,j===2?wood:bark,.84+.47*dy+.16*dx);
    if(i){
     const l=k+(j===n-1?1-n:1);
     faces.push(k-n,l-n,k,k,l-n,l);
    }
   }
  }
 }
 const root=[.031,.035,.01,.139],elbow=[.71,.139,.024,.082],fork=[.84,.421,-.038,.064];
 branch([[-.39,.018,-.088,.163],root,[.19,.168,.08,.112],[.43,.184,.142,.094],
  [.59,.108,.11,.088],elbow,[.846,.277,-.025,.068],fork,[.982,.626,.006,.047],
  [1.04,.764,.059,.039],[.958,.911,.042,.03],[1.17,1.067,.009,.012]],8);
 // The two exposed roots grip opposite lips of the split. Their ends
 // sink back into the actual stone instead of terminating in mid-air.
 branch([root,[.094,-.086,.14,.085],[.017,-.222,.33,.056],[-.49,-.29,.54,.01]]);
 branch([[.16,.13,.064,.078],[.102,-.047,-.132,.057],[.064,-.282,-.25,.043],[-.42,-.62,-.32,.009]]);
 branch([root,[.072,.176,-.08,.078],[-.014,.26,-.16,.047],[-.4,.36,-.25,.005]],5);
 branch([elbow,[1.01,.202,.19,.052],[1.39,.073,.23,.044],[1.67,.163,.197,.031],[1.89,.247,.151,.009]]);
 branch([[1.4,.082,.23,.032],[1.53,.23,.423,.021],[1.67,.303,.47,.006]],4);
 branch([fork,[.604,.62,-.108,.033],[.391,.601,-.201,.025],[.29,.698,-.219,.01]],5);
 branch([[.97,.618,.01,.04],[1.123,.607,-.143,.032],[1.31,.643,-.169,.021],[1.465,.754,-.211,.008]]);
 branch([[.603,.62,-.108,.023],[.505,.829,.018,.009],[.567,.863,.079,.004]],4);
 branch([[1.01,.202,.19,.031],[1.19,.014,.23,.019],[1.41,-.061,.17,.005]],4);

 // Needles fan from the leading edges, above an irregular, shaded
 // underside. Four unequal sprays leave sky between the main boughs.
 function fan(x,y,z,size,seed){
  const low=point(x-.05*size,y-.29*size,z,deep,1);
  const high=point(x-.19*size,y+.48*size,z,light,.69+.11*sin(seed));
  const n=10;
  for(let k=0;k<n;k++){
   const a=seed+k*2*PI/n,dx=cos(a),dz=sin(a);
   const r=size*(.83+.24*sin(a*4+seed)+.13*cos(3.7*a));
   const vx=x+dx*r,vy=y+size*(.16*sin(7*a)-.12*dx),vz=z+.65*dz*r;
   const i=point(vx,vy,vz,k%3?leaf:deep,.78+.27*dx+.18*cos(seed+k));
   const j=k===n-1?low+2:i+1;
   faces.push(i,high,j,i,j,low);
  }
  for(let k=0;k<n;k++){
   const i=low+2+k,a=seed+k*2*PI/n,dx=cos(a),dz=sin(a);
   const x0=points[3*i],y0=points[3*i+1],z0=points[3*i+2];
   const tip=point(x0+size*(.34*dx+.13),y0+size*(.25+.196*sin(k+seed)),z0+size*.27*dz,
     k%3?leaf:light,1.12+.21*dx);
   const side=point(x0+size*.22*dz,y0+.08*size,z0-size*.22*dx,leaf,.95);
   sprays.push(i,side,tip,i,high,side);
  }
 }
 fan(.3,.686,-.21,.223,1.4);fan(.49,.798,.032,.17,2.8);
 fan(1.32,.696,-.16,.273,.93);fan(1.641,.749,-.197,.309,1.38);
 fan(1.782,.263,.142,.369,4.1);fan(2.093,.212,.129,.198,4.8);fan(1.59,.329,.372,.221,.42);
 fan(.94,1.03,.031,.273,3.88);fan(1.22,1.139,-.052,.326,5.6);fan(1.42,1.07,-.097,.193,5.1);
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(points,3));
 g.setAttribute('pigment',new Float32BufferAttribute(tones,4));
 g.setIndex(faces.concat(sprays));
 return {g,base:faces.length};
}

const vertex=`
 attribute vec4 pigment;
 uniform float moment;
 varying vec3 dye;
 void main(){
  vec3 p=position;
  float bend=sin(moment*1.74-.62*p.x)+.31*sin(moment*3.2+4.*p.z);
  p+=vec3(.009,-.013,.007)*bend*pigment.w;
  dye=pigment.rgb;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`;
const fragment=`
 uniform float amount;
 uniform vec4 sceneBeat;
 varying vec3 dye;
 void main(){
  gl_FragColor=vec4(dye+vec3(.033,.028,.016)*sceneBeat.z,amount);
 }
`;

// The second shoulder can overgrow the original cleft. Cast a horizontal
// ray out of the fold, in the page's own coordinates. Both cliffs use
// indexed triangles. The living tree belongs to the outermost surface.
function outerFace(g,x,y,z,dx,dz){
 const a=g.attributes.position,k=g.index.array;
 let best=-Infinity;
 for(let n=0;n<g.drawRange.count;n+=3){
  const i=k[n],j=k[n+1],l=k[n+2];
  const hy=a.getY(i)-y,gy=a.getY(j)-y,fy=a.getY(l)-y;
  if(min(hy,gy,fy)>0||max(hy,gy,fy)<0)continue;
  const hx=(a.getX(i)-x)*dz-(a.getZ(i)-z)*dx;
  const gx=(a.getX(j)-x)*dz-(a.getZ(j)-z)*dx;
  const fx=(a.getX(l)-x)*dz-(a.getZ(l)-z)*dx;
  const area=(gx-hx)*(fy-hy)-(gy-hy)*(fx-hx);
  if(abs(area)<1e-8)continue;
  const u=(fx*hy-hx*fy)/area,v=(hx*gy-gx*hy)/area;
  if(u<0||v<0||u+v>1)continue;
  const ox=(1-u-v)*a.getX(i)+u*a.getX(j)+v*a.getX(l)-x;
  const oz=(1-u-v)*a.getZ(i)+u*a.getZ(j)+v*a.getZ(l)-z;
  best=max(best,ox*dx+oz*dz);
 }
 return best;
}

function rootedSite(pages,seed,p){
 const old=scrollPine(seed,p.i,p.j);
 if(!old||!pages)return old;
 const ox=p.i*scrollSize,oz=p.j*scrollSize;
 let resident=false;
 for(const tile of pages.children){
  if(tile.name!=='ScrollPage')continue;
  resident=true;
  if(tile.position.x!==ox||tile.position.z!==oz)continue;
  const upper=tile.getObjectByName('ScrollMassif');
  if(!upper?.visible)return;
  const low=tile.getObjectByName('ScrollEscarpment');
  // The two sides of the old arch now share one solid base. Aim the
  // root out of the front facet, not along the length of the whole wall.
  const side=old.x<p.x?1:-1,dx=.8*side,dz=.6;
  const x=old.x-ox+.75*side,y=old.y+.8,z=old.z-oz+1.8;
  const t=max(outerFace(upper.geometry,x,y,z,dx,dz),outerFace(low.geometry,x,y,z,dx,dz));
  if(abs(t)>2.7)return null;
  return {x:x+ox+dx*t,y,z:z+oz+dz*t,dx,dz};
 }
 // On a direct seek the sky draws before the land has filled its slots.
 // Wait for that page. A sky without a land layer uses its original site.
 if(!resident)return old;
}

export function ledgePine(root,sky,pages){
 let mesh,base,anchor,i,j,seed;
 const amount={value:0};
 function hide(){if(mesh)mesh.visible=false;}
 function draw(q,f,quality,weight,p=q.pass){
  hide();
  if(!Number.isSafeInteger(p?.i)||!Number.isSafeInteger(p?.j))return;
  if(p.i!==i||p.j!==j||q.seed!==seed){
   const site=rootedSite(pages,q.seed,p);
   if(site===undefined)return;
   i=p.i;j=p.j;seed=q.seed;anchor=site;
  }
  if(!anchor)return;
  const {x,y,z,dx,dz}=anchor;
  const a=f.theta||0,b=f.phi||0;
  const scale=.68;
  const u=x+scale*dx-q.x,v=z+scale*dz-q.z;
  const across=u*cos(a)-v*sin(a),depth=u*sin(a)+v*cos(a);
  const height=(y+.52*scale-(f.y||0))*cos(b)-depth*sin(b);
  const clearance=hypot(max(0,abs(across)-1.17*scale),max(0,abs(height)-1.18*scale));
  amount.value=weight*smooth(.23,1.14,clearance);
  if(amount.value<.003)return;
  if(!mesh){
   const shape=cliffPine();base=shape.base;
   const mat=new ShaderMaterial({uniforms:{moment:sky.moment,sceneBeat:sky.sceneBeat,amount},
    vertexShader:vertex,fragmentShader:fragment,side:DoubleSide,transparent:true,forceSinglePass:true});
   mesh=new Mesh(shape.g,mat);mesh.name='ScrollCragPine';
   mesh.scale.setScalar(scale);
   mesh.layers.set(paintOnlyLayer);mesh.renderOrder=1;root.add(mesh);
  }
  mesh.material.depthWrite=amount.value>.99;
  mesh.position.set(x,y,z);mesh.rotation.y=-atan2(dz,dx);
  mesh.geometry.setDrawRange(0,quality?mesh.geometry.index.count:base);
  mesh.visible=true;
 }
 draw.hide=hide;
 draw.dispose=()=>{hide();mesh?.material.dispose();};
 return draw;
}
