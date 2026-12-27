import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {scrollBed,scrollReach} from './spring-scroll-terrain.js';

const {abs,cos,sin,min,max,hypot,round,ceil}=Math;
function ease(a,b,v){
  const u=min(1,max(0,(v-a)/(b-a)));
  return u*u*(3-2*u);
}

// A reflected silhouette on the paper, not a second bird in the air.
// Keep the head, the narrow bend in the neck and the split flight feathers
// legible when the whole reflection spans only a few dozen pixels.
const vertex=`
  uniform vec4 clearance;
  attribute float damp;
  varying float wet;
  varying vec2 here;
  void main(){
    here=position.xz;
    wet=damp;
    // Follow the sheet into the low water at the end of a long flight.
    vec3 q=position;
    q.y=mix(q.y,-.897,smoothstep(20.,43.,length(here-clearance.xy)));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  }
`;
const fragment=`
  uniform vec4 bearing,wing,neck,clearance;
  varying float wet;
  varying vec2 here;
  float stroke(vec2 p,vec2 a,vec2 b,float fromWidth,float toWidth){
    vec2 v=b-a;
    float t=clamp(dot(p-a,v)/max(.00001,dot(v,v)),0.,1.);
    return length(p-a-v*t)-mix(fromWidth,toWidth,t);
  }
  void main(){
    vec2 d=here-bearing.xy;
    vec2 axis=bearing.zw;
    vec2 p=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
    float span=wing.x,unit=wing.y,fold=wing.z;
    float fibre=sin(43.9823*here.y+2.7*sin(6.283185*here.x));
    float halfBody=unit*(.43+.22*cos(neck.z));
    float body=length((p+vec2(.09*unit,0.))*vec2(.43,1.))-.244*unit;
    float tail=stroke(p,vec2(-.19*unit,0.),vec2(-1.13*halfBody,0.),.189*unit,.09*unit);
    float legs=stroke(vec2(p.x,abs(p.y)),vec2(-halfBody,.038*unit),
      vec2(-1.87*halfBody,.072*unit),.039*unit,.013*unit);
    vec2 eye=neck.xy;
    vec2 bend=mix(vec2(.46*unit,0.),eye,.38)+vec2(-.084,.071)*unit;
    float throat=stroke(p,vec2(.23*unit,0.),bend,.135*unit,.063*unit);
    throat=min(throat,stroke(p,bend,eye,.061*unit,.089*unit));
    float bill=stroke(p,eye,eye+vec2(.53*unit*cos(neck.z),0.),.064*unit,.004*unit);
    float bird=min(min(body,min(tail,legs)),min(throat,bill));
    float t=clamp(abs(p.y)/span,0.,1.);
    float tip=smoothstep(.42,1.,t);
    float sweep=(.32*sin(3.141593*t)-t*(1.12-.82*fold)
      +.21*neck.w*sign(p.y)*t)*unit;
    float rag=abs(fract(6.4*t+.74*p.x/unit)-.5);
    float edge=sweep+(.14-.21*tip)*unit;
    float aft=sweep-unit*(.51-.31*tip+.17*fold-.19*tip*smoothstep(.31,.48,rag))+.017*wet*fibre;
    float feather=max(abs(p.y)-span,max(p.x-edge,aft-p.x));
    float shape=min(bird,feather);
    float blur=max(.021,.72*fwidth(shape));
    float alpha=1.-smoothstep(-blur,blur+.023,shape);
    float soft=1.-smoothstep(-blur,.12+.15*wet,shape);
    // Paw prints, both silver walks and the eight woodcuts read first.
    float open=smoothstep(.44,1.17,length(here-clearance.xy))
              *smoothstep(3.46,4.61,length(here-clearance.zw));
    float weight=wing.w*open*(.76*alpha+.24*soft)*(.91+.09*fibre);
    gl_FragColor=vec4(mix(vec3(.085,.136,.164),vec3(.019,.069,.097),wet),weight);
  }
`;

// Match the metre knots and NW-SE triangle split of the resident leaves.
// Index cells from the centre out. A folded wing only draws the inner patch.
function inkPatch(root){
  const radius=7,row=2*radius+1,total=row*row,indices=[];
  const g=new BufferGeometry(),xyz=new BufferAttribute(new Float32Array(total*3),3);
  const damp=new BufferAttribute(new Float32Array(total),1);
  for(let n=1;n<=radius;n++)for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){
    if(i> -n&&i<n-1&&j> -n&&j<n-1)continue;
    const a=(j+radius)*row+i+radius;
    indices.push(a,a+row,a+row+1,a,a+row+1,a+1);
  }
  g.setAttribute('position',xyz.setUsage(DynamicDrawUsage));
  g.setAttribute('damp',damp.setUsage(DynamicDrawUsage));g.setIndex(indices);
  g.computeBoundingSphere();
  g.boundingSphere.center.set(0,.6,0);
  const bearing=new Vector4(),wing=new Vector4(),neck=new Vector4(),clearance=new Vector4();
  const ink=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{
    bearing:{value:bearing},wing:{value:wing},neck:{value:neck},clearance:{value:clearance}
  },side:DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,depthTest:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
  const mesh=new Mesh(g,ink);
  mesh.name='ScrollHeronInk';mesh.layers.set(paintOnlyLayer);
  mesh.visible=false;root.add(mesh);
  let cx,cz,seed,ring=0;
  function place(q,x,z,extent){
    const a=round(x),b=round(z),n=min(radius,ceil(extent+.73));
    if(a!==cx||b!==cz||q.seed!==seed||n>ring){
      cx=a;cz=b;seed=q.seed;ring=n;
      for(let j=-n;j<=n;j++){
        const reach=scrollReach(seed,cz+j);
        for(let i=-n;i<=n;i++){
          const k=(j+radius)*row+i+radius,h=scrollBed(seed,cx+i,cz+j,null,reach);
          xyz.setXYZ(k,i,h.floor+.008,j);damp.setX(k,h.water);
        }
      }
      xyz.needsUpdate=damp.needsUpdate=true;
    }
    g.setDrawRange(0,24*n*n);
    g.boundingSphere.radius=hypot(n,n,2.6);
    mesh.position.set(cx,0,cz);
    bearing.x=x-cx;bearing.y=z-cz;
    clearance.set(q.x-cx,q.z-cz,100,100);
    for(const node of q.nodes||[]){
      if(node.kind==='echo'&&hypot(x-node.x,z-node.z)<extent+4.7){
        clearance.z=node.x-cx;clearance.w=node.z-cz;break;
      }
    }
    mesh.visible=true;
  }
  return {mesh,bearing,wing,neck,place};
}

// Only the premonition lives beside the trail. After the fold, never
// manufacture a second flight path or extrapolate past a hidden bird.
export function scrollHeronInk(root,echo){
  let ink;
  function hide(){
    if(ink)ink.mesh.visible=false;
    echo.value=0;
  }
  function draw(s,q,f,now){
    hide();
    const p=q.pass;
    if(!p||q.combat||q.signing||s.fight||f.atlas||q.i===0&&q.j===-1||p.i===0&&p.j===-1)return;
    const dist=hypot(p.x-q.x,p.z-q.z);
    const born=p.openAt>=q.entry?now-p.openAt:Infinity;
    const half=p.halfAt>=q.entry?now-p.halfAt:Infinity;
    if(!f.reduced&&dist<30){
      const move=p.sides===3?ease(.42,1.38,born)*(1-ease(1.48,3.66,born)):
        .32*ease(.06,.45,half)*(1-ease(.49,1.14,half));
      echo.value=move*(1-ease(16,30,dist))*(p.halfSide===2?-1:1);
    }
    const bird=p.bird;
    if(p.sides===3){
      if(!bird?.visible||!bird.head||!(bird.span>0)||!Number.isFinite(bird.heading))return;
      const {x,z,head,heading,pitch,bank,fold,span}=bird;
      const range=hypot(x-q.x,z-q.z);
      if(range>=36)return;
      const c=cos(heading),d=sin(heading),dx=head.x-x,dz=head.z-z;
      const halfSpan=.5*span*abs(cos(bank));
      const unit=max(.48,min(1.74,hypot(dx,head.y-bird.y,dz)));
      const alpha=.34*(1-ease(17,36,range))*(1-.48*ease(3,10,bird.y));
      const fly=ease(.21,.81,born)*(1-(f.reduced?ease(1.18,1.43,born):ease(3.27,3.86,born)));
      if(alpha*fly<.005)return;
      ink??=inkPatch(root);
      ink.bearing.set(0,0,c,d);
      ink.wing.set(max(.05,halfSpan),unit,fold,alpha*fly);
      ink.neck.set(dx*c+dz*d,dz*c-dx*d,pitch,bank);
      ink.place(q,x,z,max(hypot(halfSpan,.8*unit),hypot(dx,dz)+.59*unit,1.45*unit));
      return;
    }
    if(!p.side||(p.sides&p.side)||half<1.05)return;
    // Every remote leaf can offer a pass. A through traveller should
    // only see an omen on approaching one of the two actual quills.
    const dx=q.x-p.x,dz=q.z-p.z,u=dx*p.ux+dz*p.uz,v=dx*p.nx+dz*p.nz;
    const toQuill=hypot(max(0,abs(u)-3.65),abs(v)-p.r-1.65);
    if(toQuill>=2.75)return;
    const side=p.side===2?-1:1,n=side*(p.r+4.29);
    const x=p.x+n*p.nx,z=p.z+n*p.nz;
    const mark=ease(.06,1.36,side*v)*(1-ease(1.1,2.75,toQuill))*ease(1.05,1.44,half);
    if(mark<.025)return;
    const advance=f.reduced?0:p.progress;
    const fade=(p.armed||p.back>0) ? .21 : 1-.74*advance;
    ink??=inkPatch(root);
    const facing=p.ux<0?-1:1;
    ink.bearing.set(0,0,p.ux*facing,p.uz*facing);
    ink.wing.set(.93,1.08,.32+.31*advance,.24*mark*fade);
    ink.neck.set(1.11,-side*(.19+.14*advance),-.32,side*.16);
    ink.place(q,x,z,1.96);
  }
  draw.hide=hide;
  draw.dispose=()=>{hide();ink?.mesh.material.dispose();};
  return draw;
}
