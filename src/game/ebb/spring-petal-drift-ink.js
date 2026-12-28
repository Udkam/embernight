import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

const {sin,cos,PI}=Math;

// Three overlapping whorls have different cupping and curl. The blue
// backs of the outer petals touch the water, the gold anthers stand free.
function camellia(){
 const pos=[],ink=[],faces=[];
 function point(x,y,z,c,pale){
  pos.push(x,y,z);
  ink.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255,pale);
  return pos.length/3-1;
 }
 function petal(a,r,w,h,f,leaf){
  const u=cos(a),v=sin(a);
  for(let j=0;j<=5;j++){
   const t=j/5;
   for(let k=-2;k<=2;k++){
    const s=k*.5;
    const length=r*(.066+.934*t-.108*t*t*s*s-.044*(1-Math.abs(s))*t**5);
    const spread=w*s*[.15,.54,.86,1,.86,.34][j]+f*t*t;
    const rise=-.05+h*t*t+w*(.22*s*s+.09*s)*t+.012*sin(t*PI);
    const dye=leaf?(k<0?0x216657:0x134c4b):
     j===0?0xc26a2f:j===1?0xf2cd78:j===5?0xfffbe0:k===-2?0x74b3ab:k<0?0xc6e5d3:0xfffdf1;
    const b=point(u*length-v*spread,rise,v*length+u*spread,dye,leaf?0:t);
    if(j&&k>-2)faces.push(b-6,b-5,b,b-6,b,b-1);
   }
  }
 }
 for(const a of [.28,2.63,3.92])petal(a,.43,.098,.014,.039,true);
 for(const [n,r,w,h,offset] of [[7,.349,.125,.079,.7],[6,.254,.102,.132,.07],[5,.149,.064,.149,.54]])
  for(let i=0;i<n;i++)petal(2*PI*i/n+offset,r+.02*sin(11*i),w,h+.017*cos(i*4),-.02,false);
 for(let i=0;i<=12;i++){
  const a=2*PI*i/12,r=i?.069:0,x=cos(a)*r,z=sin(a)*r;
  const top=point(x,.126+.026*cos(8*i),z,0xffef8e,0);
  for(let j=0;j<5;j++){
   const b=point(x+.024*cos(j*PI/2),.069,z+.024*sin(j*PI/2),0xbc5428,0);
   if(j)faces.push(top,b,b-1);
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('wash',new BufferAttribute(new Float32Array(ink),4));
 g.setIndex(faces);
 return g;
}

// The cloth follows the cut-and-triangulated river bed.
function patch(rows,cols){
 const g=new BufferGeometry(),uv=[],faces=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const n=j*(cols+1)+i;
  uv.push(i/cols,j/rows);
  if(i&&j)faces.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1);
 }
 const pos=new BufferAttribute(new Float32Array(uv.length*1.5),3).setUsage(DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2));
 g.setIndex(faces);return g;
}

const vertex=`
 varying vec2 tile;
 void main(){
  tile=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;

const bloomVertex=`
 attribute vec4 wash;
 varying vec4 colour;
 uniform float colourIn,kind;
 void main(){
  vec3 col=kind<0.?vec3(.203,.605,.799):vec3(.985,.347,.178);
  colour=vec4(mix(wash.rgb,col,colourIn*wash.w*.65),1.);
  vec3 p=position;
  p.xz*=1.+.19*colourIn*wash.w;
  p.y+=.046*colourIn*wash.w;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const bloomFragment=`
 varying vec4 colour;
 uniform float fade;
 void main(){
  gl_FragColor=vec4(colour.rgb,fade);
 }`;

// One reusable stream of actual crest ribbons and faceted drops. No
// billboard or covering plane. Only active faces enter the draw range.
function stream(){
 const g=new BufferGeometry();
 const data=(a,d)=>new BufferAttribute(a,d).setUsage(DynamicDrawUsage);
 // The returning splash overlaps three large crests, two pinprick
 // ripples and five beads. At most 268 faces are visible together.
 const capacity=272;
 g.setAttribute('position',data(new Float32Array(capacity*3),3));
 g.setAttribute('wash',data(new Float32Array(capacity*4),4));
 g.setIndex(data(new Uint16Array(capacity*3),1));
 g.setDrawRange(0,0);
 return g;
}
const waterVertex=`
 attribute vec4 wash;
 varying vec4 colour;
 void main(){
  colour=wash;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const waterFragment=`
 varying vec4 colour;
 uniform float fade;
 void main(){
  gl_FragColor=vec4(colour.rgb,colour.a*fade);
 }`;

// Wax resists the wash. The two small pictures share a frayed selvage,
// but reveal different things the child drew on the old silk.
const silk=`
 varying vec2 tile;
 uniform float clock,fade,kind,colourIn;
 float stroke(float d,float width){
  float aa=clamp(fwidth(d)*.68,.009,.09);
  return 1.-smoothstep(width-aa,width+aa,abs(d));
 }
 float boat(vec2 p){
  float hull=step(-.096,p.y-.20+.18*p.x*p.x)*
    (1.-smoothstep(.56,.61,abs(p.x)+.55*p.y))*step(p.y,.42-.23*p.x*p.x);
  float mast=stroke(p.x+.13,.029)*step(-.69,p.y)*step(p.y,.13);
  float sail=step(-.04,p.x)*step(p.x,.42+.64*p.y)*step(p.y,.016-.12*p.x);
  float wake=stroke(p.y-.553-.036*sin(p.x*12.),.027)*(1.-smoothstep(.44,.62,abs(p.x)));
  return max(max(hull,mast),max(sail,wake));
 }
 float lamp(vec2 p){
  float hook=stroke(length(p+vec2(0.,.42))-.236,.031)*step(p.y,-.41);
  float shade=1.-smoothstep(.37,.42,length(p*vec2(1.04,1.05)));
  float rim=stroke(abs(p.y)-.41,.046)*step(abs(p.x),.26);
  float tassel=stroke(abs(p.x)-.05,.022)*step(.4,p.y)*step(p.y,.65);
  return max(max(hook,shade),max(rim,tassel));
 }
 void main(){
  float u=tile.x,side=2.*tile.y-1.;
  float tooth=sin(209.*u+3.*sin(u*34.))*.016+.019*cos(42.*u);
  float edge=abs(side)+tooth;
  float fray=1.-smoothstep(.944,1.,edge);
  float ends=smoothstep(.004,.048,u)*(1.-smoothstep(.91,1.,u+.025*sin(36.*side)));
  float seam=stroke(edge-.858,.036)*smoothstep(-.83,.13,sin(82.*u));
  // Pigment wicks down the warp. Different bundles run ahead, then
  // a dark meniscus and a clear wet front reach the open selvage.
  float cloud=sin(17.*u+.68*side+.43*clock)+.61*sin(side*11.-13.*u);
  float warp=sin(52.*side+3.*sin(12.*side)+u*7.);
  float braid=.071*sin(8.6*side-3.*u)+.04*sin(19.*side+u*5.)+.023*warp;
  float reach=u+.039*cloud+braid-.093*side*side;
  float edgeDistance=1.72*colourIn-.38-reach;
  float wet=smoothstep(-.134,.044,edgeDistance);
  float dye=smoothstep(-.05,.106,edgeDistance);
  float pool=1.-smoothstep(.0,.085,abs(edgeDistance-.061));
  vec3 wash=kind<0.?vec3(.065,.241,.438):vec3(.678,.168,.078);
  vec3 fibre=mix(vec3(.93,.817,.604),vec3(.48,.654,.593),wet);
  vec3 col=mix(fibre,wash,dye)+.034*cloud+.019*warp;
  col*=1.-.30*pool;
  col+=vec3(.13,.21,.213)*stroke(edgeDistance+.074,.013);
  vec2 p=vec2(1.87*(u-.545),kind>0.?-side:side);
  float reserve=kind<0.?boat(p):lamp(p);
  col=mix(col,vec3(1.,.98,.824),reserve*dye);
  col=mix(col,vec3(.993,.65,.22),seam);
  gl_FragColor=vec4(col,fade*fray*ends*.945);
 }`;

export function driftInk(root){
 const uniforms={clock:{value:0},colourIn:{value:0},kind:{value:0},fade:{value:1}};
 function add(name,g,vs,fs,order){
  const material=new ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,
   transparent:true,side:DoubleSide,forceSinglePass:true,toneMapped:false,depthWrite:vs===bloomVertex});
  const mesh=new Mesh(g,material);
  mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;
  mesh.layers.set(paintOnlyLayer);root.add(mesh);
  return mesh;
 }
 const ring=add('DyeEddy',stream(),waterVertex,waterFragment,3);
 const cloth=add('WaxSilk',patch(4,14),vertex,silk,4);
 const flower=add('WhiteCamellia',camellia(),bloomVertex,bloomFragment,5);
 return {ring,cloth,flower,uniforms};
}
