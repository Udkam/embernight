import {BufferGeometry,BufferAttribute,DoubleSide,ShaderMaterial,Mesh} from '../../vendor/three.min.js';
import {interp} from './festival-joinery.js';

// Three different cuts on two drying lines. Both the bindings and the wash
// on the wet sand below use these attachment points, in world metres.
export const looms=[
 {name:'Azurite',poles:[[247.81,2.17,-82.57],[252.77,4.51,-83.69],
   [254.13,1.86,-82.91],[259.22,3.04,-83.66]],
  feet:[[248.12,.021,-82.74],[253.12,-.084,-83.34],[254.34,-.084,-83.13],[259.7,-.28,-83.49]],
  panels:[
   // Leave the last handspan of the high rope bare. The long free hem
   // travels towards this post, even with the wind animation disabled.
   {a:0,b:1,lo:.061,hi:.836,sag:.37,bottom:[.52,1.37],lift:.73,phase:.42,ink:0},
   {a:2,b:3,lo:.118,hi:.687,sag:.32,bottom:[.161,.48],lift:.24,phase:1.84,ink:1}
  ]},
 {name:'Cinnabar',poles:[[274.57,3.24,-68.68],[277.51,2.26,-74.4]],
  feet:[[274.41,-.273,-68.93],[276.99,-.188,-74.14]],
  panels:[
   {a:0,b:1,lo:.05,hi:.86,sag:.48,bottom:[.51,.07],lift:.97,phase:3.37,ink:2}
  ]}
];

export function linePoint(loom,panel,u){
 const t=panel.lo+u*(panel.hi-panel.lo);
 const p=interp(loom.poles[panel.a],loom.poles[panel.b],t);
 p[1]-=4*t*(1-t)*panel.sag;
 return p;
}

const {PI,sin,cos}=Math;
function cut(loom,p,positions,stitches,indices){
 const nx=p.ink===1?24:36,ny=18,start=positions.length/3;
 const [x,,z]=linePoint(loom,p,0),[u,,v]=linePoint(loom,p,1);
 const angle=Math.atan2(v-z,u-x),c=cos(angle),s=sin(angle);
 for(let i=0;i<=nx;i++){
  const a=i/nx,h=linePoint(loom,p,a),w=PI*a;
  const hem=p.bottom[0]*(1-a)+p.bottom[1]*a+p.lift*sin(w)+.156*sin(w*3+p.phase)+.076*cos(7*w+p.phase);
  for(let j=0;j<=ny;j++){
   const b=j/ny,f=b*b;
   // The upper seam has no slack between clamps. Below it, the folds
   // open sideways and the wind curls the last handspan back on itself.
   const curl=.284*sin(PI*b)+.187*b*sin(w*4.6+b*4+p.phase)+.076*b*sin(10*w-b*3)-.172*f*f;
   const trail=(.69+.22*sin(w*2+p.phase))*f-.14*b*sin(2*w);
   positions.push(h[0]+c*trail-s*curl,h[1]-.064+(hem-h[1])*b,h[2]+s*trail+c*curl);
   stitches.push(a,b,p.phase,p.ink);
   if(i<nx&&j<ny){
    const k=start+i*(ny+1)+j,l=k+ny+1;
    indices.push(k,l,k+1,k+1,l,l+1);
   }
  }
 }
}

const vertexShader=`
 attribute vec4 stitch;
 uniform float wind;
 varying vec3 cloth,at;
 void main(){
  float u=stitch.x,v=stitch.y,beat=stitch.z-wind*1.53+v*3.7;
  float gust=.57*sin(beat+6.*u)+.32*cos(beat*1.31+13.*u)+.11*sin(beat*2.3+27.*u);
  vec3 q=position;
  float lift=sin(v*1.571)*v;
  q.x+=lift*(.18*gust+.071*sin(beat+u));
  q.y+=lift*(.21*gust+.091*cos(3.*u+wind*1.9));
  q.z+=lift*(.126*gust+.053*sin(beat*1.6+10.*u));
  at=q;cloth=stitch.xyw;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }
`;

// Folded branches in the large indigo panel, a dotted river on the small
// one and overlapping wakes on madder. No additional texture or pass.
const fragmentShader=`
 varying vec3 cloth,at;
 uniform float dawn;
 float vein(float x,float width,float aa){
  return 1.-smoothstep(width-aa,width+aa,abs(x));
 }
 float leaf(vec2 q,float slope,float width,float aa){
  float t=clamp(q.x,0.,1.);
  float d=q.y-t*slope+.14*sin(t*3.14159);
  float shape=width*sqrt(max(0.,t*(1.-t)))*(1.27-t);
  float pod=1.-smoothstep(shape-aa,shape+aa,abs(d));
  return pod*(1.-vein(d-.034*sin(6.28*t),.021,aa)*smoothstep(.09,.49,t));
 }
 void main(){
  float u=cloth.x,v=cloth.y,code=cloth.z;
  float red=step(1.5,code),reverse=step(.5,code)-red;
  vec2 p=vec2((u-.5)*2.2,(v-.46)*2.32);
  float aa=clamp(.55*max(fwidth(p.x),fwidth(p.y)),.002,.11);
  float warp=.012*sin(39.*u+7.*cos(19.*v))+.013*sin(29.*v-4.*u);
  p.x+=.12*sin(3.*v)+warp;p.y+=warp*.72;
  float reserve=0.;
  if(code<.5){
   float branch=p.x+.24-.46*p.y-.088*sin(3.7*p.y);
   float stem=vein(branch,.019,aa)*smoothstep(-.91,-.31,p.y);
   vec2 fold=vec2(p.x+.395,p.y+.103);
   float printA=leaf(fold*vec2(.843,1.),-.53,.51,aa);
   float printB=leaf(vec2((.036-p.x)*1.16,p.y-.417),-.38,.48,aa);
   float printC=leaf(vec2((p.x+.057)*1.17,.423-p.y),.254,.342,aa);
   float pod=vein(length(vec2(p.x+.617,(p.y+.423)*.77))-.078,.029,aa);
   reserve=max(max(printA,printB),max(stem,max(printC,pod)));
  }else{
   float arc=p.y-.137*sin(3.8*p.x)-.191*p.x;
   float loop=length(vec2(fract(2.57*p.x)-.5,arc*2.93));
   reserve=vein(arc+.206,.036,aa)+vein(arc-.232,.017,aa)
          +vein(loop-.262,.071,aa*2.)+.49*vein(arc+.349,.022,aa);
   if(code>1.5){
    float drop=length(vec2(p.x-.37,arc+.176));
    reserve=mix(reserve,.87*vein(drop-.41,.035,aa)+vein(drop-.281,.067,aa),smoothstep(.04,.42,p.x));
    reserve+=leaf(vec2((.251-p.x)*.926,arc+.073),-.43,.55,aa);
   }
  }
  float edge=min(min(u,1.-u),min(v,1.-v));
  float hem=vein(edge-.042,.008,.34*aa)+vein(edge-.026,.004,.34*aa);
  float wave=v-.835-.046*sin(7.*u+code)-.038*cos(14.*u)+warp;
  float tide=vein(wave,.017,.44*aa)+vein(wave+.038,.005,.44*aa);
  reserve=mix(min(1.,hem),clamp(reserve+tide,0.,1.),smoothstep(.051,.129,edge));
  float seep=smoothstep(.41,1.02,v+.084*sin(7.2*p.x+warp*8.))*.61;
  float weave=sin(484.*u+1.31*cos(37.*v))*sin(387.*v)*(1.-smoothstep(.002,.009,aa));
  vec3 inner=mix(vec3(.072,.167,.312),vec3(.564,.184,.137),red);
  vec3 outer=mix(vec3(.183,.508,.581),vec3(.899,.458,.278),red);
  vec3 resist=vec3(.89,.824,.661)+.029*weave;
  vec3 dye=mix(inner,outer,.21+.31*sin(v*3.3)+.15*sin(12.*v+16.*warp)+warp);
  float blank=mix(reserve,1.-reserve,reverse);
  blank=mix(blank,1.-blank,seep*.67);
  vec3 c=mix(dye,resist,blank);
  vec3 n=normalize(cross(dFdx(at),dFdy(at)));
  float key=dot(n,normalize(vec3(-.55,.45,.76)));
  float silk=pow(abs(dot(n,normalize(vec3(.28,.19,.83)))),11.);
  c*=.686+.281*abs(key)+.102*sin(19.*u+cos(v*4.))+.037*weave;
  c+=vec3(.157,.122,.071)*silk+(.035+.055*dawn)*max(0.,1.-v);
  c+=vec3(.141,.076,.027)*(1.-smoothstep(.003,.023,edge));
  c=mix(c,vec3(.63,.71,.68),smoothstep(26.,61.,distance(cameraPosition,at))*.53);
  float opacity=clearance(at)*(.899-.107*blank+.054*silk);
  if(opacity<.008)discard;
  gl_FragColor=vec4(c,opacity);
 }
`;

export function silkMaterial(wind,dawn,aperture){
 // The ink pass reads depth. Keep it on this dyed fold so the fine black
 // lines of a reed behind it do not print over the face of the silk.
 const m=new ShaderMaterial({vertexShader,fragmentShader:aperture+fragmentShader,uniforms:{wind,dawn},
  transparent:true,depthWrite:true,side:DoubleSide});
 m.forceSinglePass=true;
 return m;
}
export function silkMesh(loom,material){
 const positions=[],stitches=[],indices=[];
 for(const panel of loom.panels)cut(loom,panel,positions,stitches,indices);
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(positions),3));
 g.setAttribute('stitch',new BufferAttribute(new Float32Array(stitches),4));
 g.setIndex(indices);
 g.computeBoundingSphere();
 g.boundingSphere.radius+=.42;
 return new Mesh(g,material);
}
