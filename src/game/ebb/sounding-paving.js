import {CanvasTexture,Vector4} from '../../vendor/three.min.js';
import {shorePosts} from './ferry.js';
import {underPath} from './under-ledger.js';
import {finished} from './delta.js';
import {paintOnlyLayer} from '../lacquer.js';
import {gradeSquare} from './sounding-steps.js';
import {carpPose} from './sounding-carp.js';

const marketStone={value:null},washed={value:0};
let pending=false;
function prepare(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const src=new Image();
 src.decoding='async';
 src.onload=()=>{
  const stone=new CanvasTexture(src);
  stone.anisotropy=4;
  marketStone.value=stone;washed.value=1;
 };
 src.onerror=()=>{pending=false;};
 src.src=new URL('./market-shale.png',import.meta.url).href;
}

// A continuous mark from the most recent flood. The lower adjoining
// gutters share two trunks. The stamped butt joints below this layer
// run along the length of the street, independently of the guide.
const cuts=[
 [.85,[-3.1,-13.6],[-.9,-10.1],[.15,-7.5],[-.478,-4.19],[-.87,-1.5],[1.38,.12],[1.53,1.92],[1.86,6.2],[.81,9.1],[.36,14.6]],
 [.517,[-.53,-3.77],[-3.8,-3.75],[-7.19,-4.122],[-10.4,-5.247],[-13.61,-7.432]],
 [.417,[-.433,-4.911],[3.621,-4.18],[8.02,-4.78],[14.3,-8.28]],
 [.644,[1.54,2.341],[5.741,2.751],[8.11,4.853],[13.2,7.35]],
 [.368,[1.871,5.338],[-2.412,5.039],[-6.006,4.167],[-8.27,4.617],[-13.183,7.77]]
];
function levels(){
 const canvas=document.createElement('canvas');
 const n=768;
 canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d',{alpha:false});
 ctx.setTransform(n/32,0,0,n/32,n/2,n/2);
 ctx.lineJoin='round';ctx.lineCap='round';
 for(let i=0;i<=16;i++){
  const k=i/16,val=9+Math.floor(246*k);
  ctx.strokeStyle=ctx.fillStyle='rgb('+val+',0,0)';
  for(const [width,start,...next] of cuts){
   ctx.beginPath();ctx.moveTo(...start);
   for(const p of next)ctx.lineTo(...p);
   ctx.lineWidth=width*(2.125-1.833*k);
   ctx.stroke();
  }
  const pond=(x,y,r,v,a)=>{
   ctx.beginPath();ctx.ellipse(x,y,r*(1-.652*k),v*(1-.789*k),a,0,2*Math.PI);ctx.fill();
  };
  pond(-.47,.516,3.922,2.461,-.356);
  pond(2.817,2.941,2.747,.771,.019);
  pond(-4.947,-3.735,3.374,1.131,.08);
  pond(-1.026,5.091,3.142,.791,.173);
 }
 // The cart track is separate from the narrow stone drains in the
 // alpha-free plate. It crosses the receding water at a shallow angle.
 ctx.globalCompositeOperation='lighten';
 for(const k of [-1,1])for(const [w,s] of [[.47,34],[.28,148],[.189,201],[.101,249]]){
  ctx.beginPath();
  ctx.moveTo(-16,-8.7+k*.897);
  ctx.bezierCurveTo(-6,-4.974+k*.911,2.84,-4.785+k*.918,16,10.263+k*.874);
  ctx.lineWidth=w;ctx.strokeStyle='rgb(0,'+s+',0)';ctx.stroke();
 }
 const tex=new CanvasTexture(canvas);tex.flipY=false;tex.name='OldWatercourses';
 return tex;
}
const paving=`
 {
  vec2 xy=world.xz-street.xy;
  float time=street.z,ebb=street.w;
  float r=length(xy);
  vec2 along=vec2(xy.x*.927+xy.y*.375,-xy.x*.375+xy.y*.927);
  float jag=.631*grit(xy*.681)+.369*grit(xy*2.83)-.5;
  vec2 course=along/vec2(11.14,10.843)+vec2(.456,.377);
  vec2 uv=1.-abs(mod(course,2.)-1.);
  vec3 slate=texture2D(marketStone,uv).rgb;
  vec3 albedo=mix(vec3(.332,.354,.351),slate,washed);
  vec2 plate=texture2D(runnels,(xy+.123*jag)/32.+.5).rg;
  float gutter=plate.r+.149*jag;
  float pool=smoothstep(.22,.59,gutter-.293*ebb);
  float damp=smoothstep(-.18,.184,gutter-.095*ebb);
  float salt=(1.-smoothstep(.002,.073,abs(gutter-.212-.176*ebb)))*(.78+1.23*jag);
  float scar=smoothstep(.04,.98,plate.g);
  float tide=1.-smoothstep(.021,.14,abs(along.y-2.156-.167*along.x-.77*grit(xy*.451)-.1*jag));
  float lightShaft=1.-smoothstep(.163,4.11,abs(along.y+.83+1.245*jag+.56*sin(along.x*.74)));
  float lamp=1.-smoothstep(.147,5.962,length((xy-vec2(-.6,.8))*vec2(.82,1.31)));
  float road=dot(xy,whereTo.xy);
  float turn=abs(dot(xy,vec2(-whereTo.y,whereTo.x)));
  float open=whereTo.z*smoothstep(3.515,7.54,road)*(1.-smoothstep(1.31,3.412,turn+.363*jag));
  float rim=smoothstep(7.8,15.39,r+1.382*jag);
  float scrape=smoothstep(.643,1.,plate.g);
  vec3 sun=vec3(.173,.099,.034)*(lightShaft*.844+lamp*.726)+vec3(.248,.15,.048)*open;
  vec3 tint=vec3(.628,.771,.79)+sun;
  vec3 paving=albedo*tint*(.82+.22*h+.18*jag);
  paving+=vec3(.166,.138,.09)*scar*(.691+.821*jag);
  paving*=1.-.263*scrape;
  paving*=1.-.281*rim*(1.-open);
  paving+=vec3(.176,.166,.134)*tide*smoothstep(.123,.832,scuff)*.533;
  vec3 sand=paving*vec3(.614,.787,.856);
  vec3 reflection=vec3(.055,.147,.173)+paving*vec3(.344,.312,.39);
  float current=grit(xy*vec2(.927,9.778)+vec2(.0,time*.72));
  float glint=smoothstep(.63,.968,current)*(.5+.5*cos(xy.x*2.98-time*.67));
  reflection+=glint*vec3(.159,.238,.243);
  reflection+=vec3(.223,.173,.098)*lamp*(.42+.67*current);
  vec3 ground=mix(mix(paving,sand,damp),reflection,pool);
  ground+=vec3(.126,.128,.113)*salt;
  ground+=sun*(.396+.55*pool);
  float shadow=1.-smoothstep(.316,1.517,length(xy-vec2(.104,.158)));
  ground*=1.-.581*shadow;
  // Each occluder has its own contact pool. No baked light on an absent prop.
  float foot=length(vec2(xy.x+6.7,abs(xy.y)-6.7));
  ground*=1.-.54*(1.-smoothstep(.49,1.249,foot));
  float wetEdge=smoothstep(.044,.792,-world.y);
  float steep=1.-smoothstep(.218,.845,abs(world.y+.391));
  float stoveLight=1.-smoothstep(.32,3.47,length((xy-vec2(7.301,12.491))*vec2(.76,1.07)));
  float oven=1.-smoothstep(1.245,6.383,length((xy-vec2(-7.3,-11.464))*vec2(.813,.891)));
  float drop=1.-smoothstep(.044,.208,abs(world.y+.577));
  ground*=1.-.344*wetEdge;
  ground+=vec3(.064,.078,.083)*drop*(.27+grit(xy*.535));
  ground+=vec3(.049,.053,.058)*wetEdge*glint;
  ground+=vec3(.062,.031,.012)*steep*(.49+jag);
  ground+=vec3(.272,.128,.036)*(stoveLight*.938+oven*1.297)*(.82+.377*jag);
  // A broad, sloping tongue of water, quiet at the head and striated
  // by wind on the outside edge. Low spring tides expose the ochre bed.
  float shore=xy.x-6.103-1.796*ebb-.189*xy.y-.071*xy.y*xy.y;
  float shoreLine=shore+.437*sin(1.147*xy.y)+jag*1.07+.3*grit(xy*.883);
  float inlet=smoothstep(-.733,2.366,shoreLine);
  float contour=abs(shoreLine-.89-.074*cos(.81*time+.824*xy.y));
  float thread=1.-smoothstep(.018,.118,contour);
  float wetSteps=smoothstep(.513,1.,.5+.5*cos(shoreLine*7.71-1.28*current));
  float sunken=smoothstep(.851,4.201,shoreLine);
  vec3 clay=mix(ground*vec3(.733,.718,.599),vec3(.306,.198,.107),.421+.369*jag);
  vec3 silt=mix(clay,vec3(.053,.162,.177)+ground*.264,sunken);
  silt+=vec3(.031,.027,.013)*wetSteps+vec3(.131,.169,.146)*glint*sunken;
  silt+=vec3(.157,.131,.089)*thread*(.481+.92*jag)+.349*sun;
  ground=mix(ground,silt,inlet*(1.-.62*scar));
  // Yellow spill as the cloth unrolls. The edge follows the hanging
  // corner while the brightest band slips along the polished drain.
  float line=xy.y+10.945+2.162*xy.x/7.+.318*jag;
  float reach=xy.x+8.613-.328*line;
  float beam=(1.-smoothstep(1.427,4.13,abs(reach+jag*.779)))*
   (1.-smoothstep(1.783,7.411,abs(line)))*sailOil;
  ground+=beam*vec3(.313,.121,.022)*(.662+.67*current+.347*pool);
  float oilShade=length((xy-vec2(-8.469,-7.081))*vec2(.614,1.094));
  ground*=1.-.214*sailOil*(1.-smoothstep(1.404,3.154,oilShade));
  // Rainwater running in a dark gutter below each overhang.
  float gutterY=abs(xy.x)*.407+xy.y+8.421;
  float doorstep=(1.-smoothstep(.18,1.479,gutterY+.382*jag))*smoothstep(3.045,4.692,abs(xy.x));
  ground*=1.-.58*doorstep;
  c=mix(c,ground,.894);
 }
`;
export function marketPaving(o,b,light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const street=new Vector4(o.x,o.y,0,0),whereTo=new Vector4(),sailOil={value:0};
 const needle='if(wick.w>.001)';
 if(typeof document!=='undefined'&&mat.fragmentShader?.includes(needle)){
  prepare();
  Object.assign(mat.uniforms,{marketStone,washed,sailOil,street:{value:street},whereTo:{value:whereTo},runnels:{value:levels()}});
  mat.fragmentShader='uniform sampler2D marketStone,runnels; uniform float washed,sailOil; uniform vec4 street,whereTo;\n'
      +mat.fragmentShader.replace(needle,paving+needle);
 }
 gradeSquare(o,b);
 const mesh=b.bake(mat);
 mesh.layers.set(paintOnlyLayer);
 mesh.name='DrownedMarket';
 let previous;
 return {mesh,draw(s,t,f){
  const count=shorePosts.filter(q=>finished(s,q.id)).length;
  street.z=f.reduced?0:t;
  street.w=count/6;
  sailOil.value=carpPose(s,f.reduced).lift;
  const guide=underPath(s);
  const high=guide?.id?1:0;
  const p=guide?.angle||0;
  const fade=previous==null||f.reduced||t<previous?1:1-Math.exp(-12*(t-previous));
  whereTo.z+=fade*(high-whereTo.z);
  if(high){whereTo.x=Math.cos(p);whereTo.y=Math.sin(p);}
  previous=t;
  return count;
 }};
}
