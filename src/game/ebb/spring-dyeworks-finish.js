import {Vector3} from '../../vendor/three.min.js';
import {carpentry,stain} from './festival-joinery.js';

// The stage emits triangle soup. Carry the section through the unlit yard's
// unused emissive channel until bake, then restore zero emission. The final
// roughness lives in the same UV component as every other stage material.
const roughness=[.78,.535,.445,.642,.726];
export function yardTools(b){
 const kit=carpentry(b);
 kit.surface=(points,c,value=1,kind=0)=>{
  if(!kind)kit.face(points,c,0,value);
  else b.facet(points,stain(c),false,kind/8,value);
 };
 return kit;
}

export function finishYard(mesh){
 const {position,normal,color,uv}=mesh.geometry.attributes;
 if(!uv||!normal)return;
 const groups=[],columns=new Map(),at=new Vector3(),a=new Vector3(),b=new Vector3(),n=new Vector3();
 for(let i=0;i<position.count;i+=3){
  const kind=8*(1-uv.getY(i));
  if(!kind)continue;
  for(let j=0;j<3;j++){
   const v=i+j;
   uv.setXY(v,roughness[kind],1);
   // Preserve a crisp meniscus where the liquid turns up at the lip.
   if(kind===2)continue;
   at.fromBufferAttribute(position,v);
   // The turned rings almost always have a unique x. A short chain
   // handles the few shared columns without rounding the rim or making
   // a coordinate string for every corner on first entry.
   const first=columns.get(at.x);
   let group=first;
   while(group&&(group.y!==at.y||group.z!==at.z||group.kind!==kind))group=group.next;
   if(!group){
    group={kind,y:at.y,z:at.z,next:first,sum:new Vector3(),paint:new Vector3(),weight:0,vertices:[]};
    columns.set(at.x,group);
    groups.push(group);
   }
   // Corner angles keep a long quad's diagonal from showing up in the
   // highlight on a narrow bead or biasing one side of a tapered joint.
   a.fromBufferAttribute(position,i+(j+1)%3).sub(at);
   b.fromBufferAttribute(position,i+(j+2)%3).sub(at);
   const w=a.angleTo(b);
   group.sum.addScaledVector(n.fromBufferAttribute(normal,v),w);
   if(color)group.paint.addScaledVector(n.fromBufferAttribute(color,v),w);
   group.weight+=w;
   group.vertices.push(v);
  }
 }
 for(const {sum,paint,weight,vertices,kind} of groups){
  if(!weight||sum.lengthSq()<1e-9)continue;
  sum.normalize();paint.multiplyScalar(1/weight);
  for(const v of vertices){
   n.fromBufferAttribute(normal,v);
   // Soften just the shoulders of eroded stone. Keep its clefts intact.
   if(kind===4){
    if(n.dot(sum)<.18)continue;
    n.lerp(sum,.59).normalize();
   }else n.copy(sum);
   normal.setXYZ(v,n.x,n.y,n.z);
   if(color){
    n.fromBufferAttribute(color,v).lerp(paint,kind===4?.67:1);
    color.setXYZ(v,n.x,n.y,n.z);
   }
  }
 }
}

// Filter the fine throwing lines as the view recedes. The footprint of
// the shadow follows the pot's foot, even in the unshadowed quality tier.
export const finishLight=`
  float dyePixel=fwidth(world.y);
  if(rough<.59){
   vec3 eye=normalize(cameraPosition-world);
   vec3 gleam=normalize(light+eye);
   float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),3.);
   float sky=smoothstep(-.21,.6,reflect(-eye,n).y);
   float shine=max(dot(n,gleam),0.);
   if(rough<.49){
    c=base*vec3(.85,.78,.76)*(.72+.22*k*h);
    c+=vec3(.165,.226,.253)*(.13+fresnel*.79)*(.36+.64*sky);
    c+=vec3(.35,.236,.13)*pow(shine,75.)*(.38+.62*h);
   }else{
    float flecks=grit(world.xz*16.+vec2(world.y*9.,world.y*13.));
    float rings=sin(83.*world.y+2.3*coarse+.63*flecks);
    float clay=.955+.087*flecks+.038*rings*(1.-smoothstep(.008,.031,dyePixel));
    float reflected=.78*pow(shine,23.)+.41*pow(shine,115.);
    c=base*clay*(vec3(.496,.537,.59)+vec3(.545,.471,.351)*k*(.31+.69*h)+.12*u);
    c+=vec3(.133,.176,.21)*sky*(.12+.78*fresnel);
    c+=vec3(.322,.257,.186)*reflected*(.25+.75*h)*(.79+.3*flecks);
    c*=.65+.35*smoothstep(.09,.43,world.y);
   }
  }else if(rough<.69){
   float fibre=grit(world.xz*vec2(19.,27.)+world.y*vec2(-2.3,.84));
   c=mix(c,natural*(.956+.091*fibre),.78);
  }
`;
