import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {interp} from './festival-joinery.js';

// Take the section of the wet frame itself. A high plank cannot throw a
// white trail across the neighbouring channel. Solve the two triangles
// separately when the tail twists across the surface.
export function wetLine(vertices,draw){
 const crossing=(a,b)=>{
  if((a[1]>sea)===(b[1]>sea))return;
  const [x,,z]=interp(a,b,(sea-a[1])/(b[1]-a[1]));
  return [x,z];
 };
 for(let i=1;i+1<vertices.length;i++){
  const a=vertices[0],b=vertices[i],c=vertices[i+1];
  const pair=[crossing(a,b),crossing(b,c),crossing(c,a)].filter(Boolean);
  if(pair.length===2)draw(...pair);
 }
}

const vertexShader=`
varying vec2 basin;
varying float gap;
void main(){
 basin=position.xz;
 gap=uv.x;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
`;
const fragmentShader=`
uniform float elapsed;
varying vec2 basin;
varying float gap;
void main(){
 float t=elapsed;
 vec2 p=basin;
 float fan=sin(p.y*5.427-p.x*.823+t*1.603)+.48*sin(14.17*p.y+p.x*3.7-t*2.587);
 float run=.5+.5*sin(p.x*3.8+p.y*1.4+.8*fan+t*.784);
 float jet=.5+.5*sin(p.y*1.5+p.x*1.768+t*.63+fan*.43);
 float cut=abs(gap);
 float deep=smoothstep(.07,.96,cut);
 float tip=1.-smoothstep(.0,.083+.073*jet,cut);
 float bore=1.-smoothstep(.005,.056,abs(cut-(.196+.106*fan+.276*run)));
 float bubbles=tip*(.279+.526*jet)+bore*run*(.325+.474*jet);
 float fleck=.5+.5*sin(p.y*42.431+sin(p.x*21.77)*3.05+t*4.377);
 float froth=bubbles*(.553+.447*fleck);
 vec3 wash=mix(vec3(.035,.125,.161),vec3(.143,.407,.434),.068+.636*run+.129*jet);
 vec3 foam=mix(wash,vec3(.754,.863,.774),min(.9,froth));
 gl_FragColor=vec4(foam,(1.-deep)*(.275+.35*run+.5*froth));
}`;

export function waterline(group){
 const verts=[],u=[];
 const line=(a,b)=>{
  const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  if(l<.0001)return;
  const p=(v,k)=>{
   verts.push(v[0]+.826*k*z/l,sea+.029,v[1]-.826*k*x/l);
   u.push(k,0);
  };
  p(a,1);p(a,-1);p(b,-1);p(a,1);p(b,-1);p(b,1);
 };
 const intersect=points=>wetLine(points,line);
 const mount=()=>{
  const elapsed={value:0};
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(verts,3));
  g.setAttribute('uv',new Float32BufferAttribute(u,2));
  const ink=new ShaderMaterial({uniforms:{elapsed},vertexShader,fragmentShader,side:DoubleSide,
   transparent:true,depthWrite:false,forceSinglePass:true});
  const brine=new Mesh(g,ink);
  brine.layers.set(paintOnlyLayer);brine.name='WakeAtTheTail';
  group.add(brine);
  return t=>{elapsed.value=t;};
 };
 return {intersect,mount};
}
