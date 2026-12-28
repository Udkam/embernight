import {BufferAttribute,BufferGeometry,DoubleSide,Mesh} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {wickLane} from './spring-wick.js';

const {sin,cos,ceil,PI}=Math;
const {gate,lamp,hz,hx}=wickLane;
const X=gate.x-wickLane.x,Z=gate.z-wickLane.z;

// Cut on the bias. The upper edge runs on the pole, while the free hem
// catches air first. Each red leaf packs outside its own jamb.
function loom(){
 const xyz=[],weft=[],raised=[],faces=[];
 for(const sign of [-1,1])for(const door of [0,1]){
  const start=Z+sign*gate.half,end=door?Z:sign*(hz+.05),width=Math.abs(end-start);
  const n=ceil(width/(door?.102:.157)),rows=door?9:6;
  for(let i=0;i<=n;i++){
   const u=i/n,z=start+(end-start)*u;
   const pleat=sin(8.94*z+.85*sin(3.1*z))+.263*sin(17.3*z+.54);
   const crown=2.345+.034*cos(2.39*z)-.126*sin(PI*u);
   const hem=.071+.039*pleat+.043*u+.036*cos(3.7*z);
   for(let j=0;j<=rows;j++){
    const v=j/rows,free=1-v;
    const fold=pleat+.49*sin(6.9*z+2.11*v+sign*.719);
    const sweep=sin(PI*u)*sin(PI*v);
    const x=X+.71*v+.119*fold*(1-v*.73)-.163*sweep-.147*free*u;
    const h=hem+(crown-hem)*v+.049*sweep;
    xyz.push(x,h,z);
    // The two lifted skirts keep different lengths. The loose ends hang
    // lower at the tie and curl away from the axis of the opening.
    const drop=1.58-.87*u+.117*fold+.173*sign;
    raised.push(X+.71+.118*fold+.225*free*sin(4.8*u+sign)-.297*sin(PI*v),
     crown-drop*free,start+sign*(.074+(.33+.47*free)*u+.055*pleat+.149*sweep));
    weft.push(u,v,fold,door);
    if(i&&j){
     const k=xyz.length/3-1;
     faces.push(k-rows-2,k-rows-1,k,k,k-1,k-rows-2);
    }
   }
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3));
 g.setAttribute('raised',new BufferAttribute(new Float32Array(raised),3));
 g.setAttribute('weft',new BufferAttribute(new Float32Array(weft),4));
 g.setIndex(faces);
 return g;
}

const silkVertex=`
 attribute vec4 weft;
 attribute vec3 raised;
 varying vec4 thread;
 varying vec2 selvage;
 varying vec3 gap;
 uniform vec4 act,wind;
 uniform vec2 walker;
 uniform vec3 doorSite;
 void main(){
  float inner=weft.w,u=weft.x,h=weft.y;
  float lead=step(doorSite.y,position.z);
  float rise=wind.y;
  float late=.152*h+.084*(1.-u)+.069*lead;
  float gather=smoothstep(late,.92+.08*h,rise);
  float sail=sin(3.14159*gather);
  float crest=sin(6.5*wind.x+3.81*u-1.31*h+lead);
  float breeze=sin(2.92*wind.x+.87*position.z+3.36*h)+.34*crest;
  float loose=(1.-h)*wind.w;
  thread=weft;
  thread.z+=.26*breeze*loose;
  selvage=position.zy;
  vec3 p=mix(position,raised,inner*gather);
  // A curling wave climbs the seam, then runs along the top cord. It
  // only clears the walking line when the delayed paw has taken the light.
  float breath=smoothstep(.49,1.,act.x)*(1.-gather);
  p.x+=loose*(.068*breeze+.104*inner*breath+.412*inner*sail*(.76+.24*crest));
  p.y+=loose*(.036*breeze+inner*(breath*(.137+.357*u)+sail*(.367+.486*u)));
  gap=mat3(modelViewMatrix)*(p-vec3(walker.x,.835,walker.y));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`;

const silkFragment=`
 varying vec4 thread;
 varying vec2 selvage;
 varying vec3 gap;
 uniform vec4 act,wind;
 uniform float miss;
 void main(){
  float inner=thread.w,u=thread.x,h=thread.y;
  float sel=min(h,1.-h);
  float weave=sin(45.*selvage.x+1.14*thread.z)*sin(53.*selvage.y);
  float rim=1.-smoothstep(.012,.03,sel);
  float braid=1.-smoothstep(.005,.014,abs(sel-.057));
  float stitch=1.-smoothstep(.009,.031,1.-u);
  float shade=.81+.214*thread.z+.091*cos(3.7*selvage.x)+.025*weave;
  vec3 indigo=mix(vec3(.058,.111,.177),vec3(.117,.259,.302),smoothstep(.03,.89,h));
  vec3 madder=mix(vec3(.426,.077,.063),vec3(.804,.267,.123),h+.145*act.x);
  vec3 dye=mix(indigo,madder,inner);
  // A scattered willow sprig embroidered into the resting cloth. Keep
  // the gold on the silk itself as the two sides lift and fold away.
  float bough=h-.123-.46*u-.083*sin(5.21*u+selvage.x*.42);
  float stem=1.-smoothstep(.004,.021,abs(bough));
  float buds=sin(16.9*u-4.7*h+thread.z*.06);
  float leaves=smoothstep(.438,.98,buds)*(1.-smoothstep(.012,.107,abs(bough-.108*buds)));
  float sprig=max(stem,.78*leaves)*smoothstep(.033,.64,u);
  float foil=max(max(.91*rim,.51*braid),max(.73*stitch,.86*sprig)*inner);
  vec3 gold=mix(vec3(.944,.687,.331),vec3(.648,.97,.794),act.z*act.y);
  dye=mix(dye,gold,foil*.86);
  dye+=inner*(vec3(.178,.092,.022)*act.x+vec3(.169,.037,.017)*miss);
  dye+=gold*wind.z*(1.-h)*(.12+.224*inner);
  float nearPaw=(1.-smoothstep(.44,1.19,length(gap.xy*vec2(1.,.69))))*smoothstep(-.17,.14,gap.z);
  gl_FragColor=vec4(dye*shade,(.87+.1*foil)*(1.-.89*nearPaw));
 }
`;

// A warm pool within reach, a faint second wash below the seam and soft
// raking light across the grain of the wood. No drawn route on the boards.
const floorFragment=`
 uniform vec3 wickSite,doorSite;
 uniform vec4 act,wind,shadowFoot,memory;
 uniform float miss,runOut;
 varying vec2 yard;
 float soft(vec2 v){return exp(-dot(v,v));}
 void main(){
  vec2 d=yard-wickSite.xy,g=yard-doorSite.xy;
  float l=length(d),r=wickSite.z;
  float fibre=sin(11.7*yard.y+.72*sin(yard.x*2.27))+.39*sin(29.*yard.y+.82*yard.x);
  float bank=.083*fibre+.091*sin(4.*d.x-.82*d.y)+.129*sin(4.12*d.y+1.59*d.x);
  float edge=l-r+bank;
  float inner=1.-smoothstep(-.62,.182,edge);
  float pool=soft(d/(r+.28+.086*fibre));
  float curl=(1.-smoothstep(.046,.28,abs(edge+.153)))*smoothstep(.16,1.,abs(d.y+.4*d.x));
  float heat=inner*(.178+.114*act.w+.082*memory.z)+.125*pool+.129*curl;
  vec3 amber=vec3(.989,.633,.258),jade=vec3(.407,.812,.786);
  vec3 flame=mix(amber,vec3(.997,.809,.417),inner*.69+act.w*.28);
  vec2 paw=yard-shadowFoot.xy;
  float foot=soft(paw*vec2(1.86,2.57))*shadowFoot.z;
  float contact=soft(paw*vec2(1.21,1.39))*shadowFoot.w;
  vec2 printAt=yard-memory.xy;
  float mark=soft(printAt*vec2(2.36,3.04))*memory.w;
  float flare=(.42*contact+pool*.541)*wind.z;
  float lobe=soft(vec2((d.x-1.16)*.418,(d.y+1.32+.57*(d.x-1.16))*.91));
  float breeze=lobe*(.078+.102*act.x)*(.86+.134*fibre);
  // The canopy throws an oblique patch ahead of the reddish hanging hem.
  // Its wet light reaches the actual far sill only on accepted crossings.
  float spread=doorSite.z+.073*fibre-.164*abs(g.x);
  float lead=1.-smoothstep(.16,1.59,abs(g.y)/max(.36,spread));
  float slope=g.x-.219*g.y;
  float seam=lead*exp(-abs(slope)*1.28)*(.169+.147*act.x+.219*miss);
  float breath=soft(vec2((slope+1.49)*.53,(g.y+.17*g.x-.04*fibre)*.72));
  float spill=lead*soft(vec2((slope-.39)/runOut,g.y*.317));
  float wash=act.y*(.267+.178*act.z+.179*wind.z)*spill*(.926+.077*fibre);
  float throat=soft(vec2(g.x*2.72,(abs(g.y)-doorSite.z+.163)*2.14));
  float warm=seam*(1.-act.y)+breath*(.081+.146*act.x)+throat*.194;
  vec3 shaft=mix(vec3(.926,.382,.153),vec3(.991,.737,.376),act.x);
  vec3 pigment=flame*heat+amber*breeze+shaft*warm+vec3(1.,.85,.472)*mark*.53+
               mix(jade,vec3(.85,1.,.739),wind.z)*wash+vec3(1.,.925,.607)*flare;
  float alpha=heat+breeze+warm+wash+mark*.53+flare;
  vec3 stain=mix(pigment/max(.001,alpha),vec3(.021,.065,.098),.83*foot);
  gl_FragColor=vec4(stain,min(.84,alpha+foot*.611));
 }
`;

export function hangSilk(group,batch,light,uniforms){
 const art=(geometry,name,order,vertexShader,fragmentShader)=>{
  const m=Object.assign(light.material(),{uniforms,vertexShader,fragmentShader,side:DoubleSide,vertexColors:false,
   transparent:true,depthWrite:false,forceSinglePass:true,toneMapped:false});
  const mesh=new Mesh(geometry,m);
  mesh.name=name;mesh.renderOrder=order;mesh.layers.set(paintOnlyLayer);
  group.add(mesh);
 };
 const ground=batch();
 ground.cap([[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]],.006,0xffffff);
 uniforms.wickSite={value:[lamp.x-wickLane.x,lamp.z-wickLane.z,lamp.r]};
 uniforms.doorSite={value:[X,Z,gate.half]};
 uniforms.runOut={value:wickLane.finish-gate.x};
 art(ground.bake(null).geometry,'WickPool',1,`
  varying vec2 yard;
  void main(){yard=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,floorFragment);
 art(loom(),'WickSplitSilk',4,silkVertex,silkFragment);
}
