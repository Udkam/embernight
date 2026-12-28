import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,ShaderMaterial,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

// Three brush-dark backs, a silver lateral stripe and forked, split fins.
// Each fish has its own spine phase but all three share one indexed surface.
function fry(){
 const pos=[],wash=[],face=[];
 const rings=[[-.382,.028,.045],[-.28,.06,.072],[-.145,.108,.126],
   [.015,.147,.152],[.185,.144,.159],[.293,.104,.128],[.398,.059,.066],[.446,.019,.026]];
 const section=[[0,1,0x10383f],[.62,.87,0x21777b],[.95,.41,0x45b5a5],
   [1,.239,0xb7ead2],[1,.12,0x145566],[.77,-.64,0x468d86],[0,-1,0xe2c98b]];
 const hull=[...section,...section.slice(1,-1).reverse().map(([u,v,c])=>[-u,v,c])];
 for(let fish=0;fish<3;fish++){
  function dot(x,y,z,c){
   pos.push(x,y,z);
   wash.push(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255,fish);
   return pos.length/3-1;
  }
  function fan(...points){
   const first=dot(...points[0]);
   for(let k=1;k<points.length;k++){
    const j=dot(...points[k]);if(k>1)face.push(first,j-1,j);
   }
  }
  const n=hull.length;
  for(const [i,[x,w,h]] of rings.entries()){
   const base=pos.length/3;
   for(const [z,y,c] of hull)dot(x,h*y,w*z,i===7?0x94b6a0:c);
   if(i)for(let j=0;j<n;j++){
    const a=base+j,b=base+(j+1)%n;
    face.push(a-n,a,b,b,b-n,a-n);
   }
   if(i===0||i===rings.length-1)for(let j=2;j<n;j++)face.push(base,base+j-1,base+j);
  }
  fan([.116,.13,0,0x19444e],[-.072,.24,-.025,0x769d76],
    [-.237,.175,-.03,0x22655e],[-.16,.1,0,0x183a47]);
  for(const k of [-1,1]){
   fan([-.302,.01,0,0x16535c],[-.466,.075,.129*k,0x318581],
    [-.706,.069,.227*k,0xb6deb8],[-.573,.001,.069*k,0x21566a],[-.463,0,0,0x194052]);
   fan([.16,.025,.122*k,0x144553],[.031,.044,.262*k,0x5eb7a0],
    [-.139,.01,.296*k,0xa1c7a5],[-.037,-.037,.122*k,0x1b4456]);
   // The gilded gill, unlike the catchable bead, never lights up in idle.
   fan([.233,.151,0,0x50796c],[.162,.082,.139*k,0xe0ca7b],
    [.196,.017,.156*k,0xe39c46],[.188,.073,.139*k,0x365554]);
   for(const [r,l,c] of [[.043,0,0xffdf86],[.024,.004,0x0d2835]]){
    const point=(u,v)=>[.31+u*r,.072+v*r+l,(.089+.6*l-r*(.4*u+.63*v))*k,c];
    fan(point(-1,0),point(-.35,1),point(.84,.62),point(1,-.4),point(-.25,-1));
   }
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('wash',new BufferAttribute(new Float32Array(wash),4));
 g.setIndex(face);return g;
}

const fishVertex=`
 attribute vec4 wash;
 uniform vec4 body[3],stroke[3],reply;
 varying vec4 jade;
 void main(){
  int i=int(wash.w);
  vec4 b=body[i],d=stroke[i];
  float x=position.x,y=position.y;
  float tail=smoothstep(-.23,.71,-x);
  float sway=tail*d.w;
  float fin=smoothstep(.146,.29,abs(position.z))*smoothstep(-.29,-.12,x);
  y+=fin*(.071*d.w-.092*abs(d.z))-.066*d.z*tail;
  float arch=smoothstep(.31,.67,-x)*d.z;
  vec2 path=vec2(x*cos(d.z)-y*sin(d.z)+sway*sway*.13,position.z+sway*.267+.086*arch);
  vec3 p=b.xyz+b.w*vec3(dot(path,vec2(d.x,-d.y)),x*sin(d.z)+y*cos(d.z),
    dot(path,d.yx));
  float gill=(1.-smoothstep(.015,.113,abs(x-.193)))*reply[i];
  float shine=1.-smoothstep(.013,.125,abs(x-.32*d.w-.27*position.z-.063));
  vec3 skin=wash.xyz*(.92+.17*smoothstep(-.09,.11,y));
  skin+=vec3(.147,.226,.199)*shine*smoothstep(.01,.13,y);
  jade=vec4(mix(skin,vec3(1.,.816,.343),gill),reply.w);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;

// Keep the bead and its broken corona in one draw. Only the low-alpha
// glint is screen-facing. The drop itself occupies depth against the hand.
function glass(){
 const points=[-1,-1,2, 1,-1,2, 1,1,2, -1,1,2],indices=[0,1,2,0,2,3];
 const width=14,height=10;
 for(let j=0;j<=height;j++){
  const a=Math.PI*(j/height-.5),r=Math.cos(a);
  for(let i=0;i<width;i++){
   const k=points.length/3,b=2*Math.PI*i/width,l=i===width-1?k-width+1:k+1;
   points.push(r*Math.cos(b),Math.sin(a),r*Math.sin(b));
   if(j<height-1)indices.push(k+width,l+width,l);
   if(j>0&&j<height)indices.push(k,k+width,l);
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(points),3));
 g.setIndex(indices);
 return g;
}

const droplet=`
 varying vec3 lens;
 uniform vec4 pearl;
 void main(){
  vec3 light=mix(vec3(.71,.987,.99),vec3(1.,.914,.421),pearl.x);
  if(lens.z>1.5){
   float r=length(lens.xy);
   float arc=abs((lens.x+.37*lens.y)/max(.01,r));
   float line=1.-smoothstep(.011,.061,abs(r-(.443+.392*pearl.z)));
   float curl=pearl.y*line*(1.-smoothstep(.84,1.03,arc));
   float glow=(.17+.32*pearl.x)*(1.-smoothstep(.32,.997,r));
   gl_FragColor=vec4(light,pearl.w*max(glow,curl));
   return;
  }
  if(!gl_FrontFacing)discard;
  vec3 n=normalize(lens);
  float edge=1.-smoothstep(.06,.5,n.z);
  float sky=smoothstep(.07,.85,-n.y-.18*n.x);
  float gleam=smoothstep(.89,.991,dot(n,normalize(vec3(-.43,.47,.72))));
  vec3 shade=mix(vec3(.053,.349,.464),vec3(.912,.438,.049),pearl.x);
  vec3 tint=mix(shade,light,.23+.77*sky);
  tint=mix(tint,vec3(.068,.143,.172),.84*edge);
  tint+=light*pow(max(0.,1.-abs(n.z-.415)),8.)*.46;
  gl_FragColor=vec4(mix(tint,vec3(1.),gleam),pearl.w);
 }`;

export function fishInk(group,light){
 const three=()=>[new Vector4(),new Vector4(),new Vector4()];
 const body=three(),stroke=three(),reply=new Vector4(),pearl=new Vector4();
 function add(name,geo,vertexShader,fragmentShader,uniforms,order){
  const m=Object.assign(light?.material()??new ShaderMaterial(),{uniforms,vertexShader,fragmentShader,
   transparent:true,side:DoubleSide,forceSinglePass:true,vertexColors:false,toneMapped:false,
   depthWrite:geo!==bead});
  const mesh=new Mesh(geo,m);mesh.name=name;mesh.layers.set(paintOnlyLayer);
  mesh.frustumCulled=false;mesh.renderOrder=order;group.add(mesh);return mesh;
 }
 const bead=glass();
 add('ScrollJadeFish',fry(),fishVertex,`
  varying vec4 jade;
  void main(){gl_FragColor=jade;}`,{body:{value:body},stroke:{value:stroke},reply:{value:reply}},3);
 const drop=add('ScrollFishPearl',bead,`
  varying vec3 lens;
  uniform vec4 pearl;
  void main(){
   vec4 p;
   if(position.z>1.5){
    lens=position;
    p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy*length(modelMatrix[0].xyz);
   }else{
    lens=normalize(normalMatrix*position);
    vec3 shape=position;
    shape.y*=1.+.224*(1.-pearl.x)*(.43+.57*position.y);
    p=modelViewMatrix*vec4(.376*shape,1.);
   }
   gl_Position=projectionMatrix*p;
  }`,droplet,{pearl:{value:pearl}},5);
 return {body,stroke,reply,pearl,drop};
}
