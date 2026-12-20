import {contourSkin} from '../terrain-skin.js';
import {carpentry} from '../ebb/festival-joinery.js';
import {ferries} from './inlets.js';
import {avenues} from './wards.js';
import {washGround} from './ink-wash.js';
import {escarpment,sedge} from './ink-marsh.js';
import {limb} from './grove-arbor.js';

const {min,max,sin,cos,hypot}=Math;
export const inkShores=[
 {way:avenues.Ridge,old:'RoadRidge',name:'WashSlate',kind:0},
 {way:avenues.Bight,old:'RoadBight',name:'GooseShoal',kind:1},
 {way:ferries.Track,old:'PierTrack',name:'KeelHaul',kind:2},
];
// Distance from the original swept radius. A right-angle turn does not
// acquire a round landing marker or a second, wider walking radius.
export function margin({points,width},x,y){
 let d=Infinity;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i],dx=u-a,dy=v-b;
  const t=max(0,min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
  d=min(d,hypot(x-a-t*dx,y-b-t*dy));
 }
 return d-width*.5;
}
function strata(route,x,y,d){
 const reed=route.kind===1,cargo=route.kind===2;
 const phase=sin(x*.713+y*.317)+.397*cos(y*1.972-.81*x);
 const ledge=sin(2.68*x+1.34*y+.81*phase);
 const wear=reed?1.071+.287*phase:cargo?.764+.243*phase:1.377+.296*phase;
 const exposed=.123*ledge+.083*phase;
 const thickness=2.64*wear+.421*exposed;
 // The narrow crest is buried in the actual tread. The lower fracture
 // runs out beneath river level (-4.246), with no intermediate flat.
 const t=max(0,d)/wear;
 const lip=-.66*min(.46,t+.24*t*ledge);
 const step=max(0,min(1,(t-.452-.11*phase)*2.39));
 const cut=max(0,t-1.038-.34*exposed);
 const floor=.012+lip-step*(.594+.136*ledge)-.218*t-1.264*cut*cut;
 return {floor,edge:thickness-d,wet:d>0};
}
export function buildLanding(b,route){
 const {way,kind}=route,x=way.points.map(q=>q[0]),y=way.points.map(q=>q[1]),w=way.width*.5+5.46;
 contourSkin(b,{
  bounds:[min(...x)-w,max(...x)+w,min(...y)-w,max(...y)+w],
  pitch:kind===2?.291:.338,
  sample:(u,v)=>strata(route,u,v,margin(way,u,v)),
  paint(points){
   const q=points[0];
   return {colour:q.wet?'192b29':kind===2?'493728':'2c433d',shade:.812};
  },footer:'112529',drop:2.81,
 });
}

// The bamboo root grows *through* the old west fracture, just above a
// dark tongue of shale. The root and leaves stay behind the actual lip.
function splitFoot({face}){
 escarpment(face,[[-94.849,-.154,23.968],[-93.882,.214,23.224],[-92.691,.587,22.464],
  [-90.41,.952,21.871],[-89.767,.822,22.217],[-88.539,-.078,24.931],
  [-91.018,.163,24.494],[-91.549,.31,24.882],[-92.623,.172,24.836]],'4c5945');
 escarpment(face,[[-92.761,.671,22.741],[-91.311,1.375,20.741],[-90.147,1.887,20.032],
  [-89.21,1.352,21.762],[-89.732,.469,23.283],[-90.761,.748,22.872]],'545d46');
 limb(face,[[-95.734,-.416,23.037,.251],[-94.832,.163,23.411,.197],[-93.796,.197,23.276,.134],
  [-93.373,.329,23.81,.092],[-93.26,.04,24.356,.056],[-92.603,-.171,24.662,.026]]);
 sedge(face,[-92.106,.351,22.961],1.494,.92,.44,.73);
 sedge(face,[-92.497,.195,23.441],.798,.641,.895,.49);
}

// A single snag has combed wet straw up the downstream run. The reeds
// come out of its crevices, with a clear section between the two bends.
function reedBar({face},route){
 const [a,b]=route.way.points.slice(1),length=hypot(a[0]-b[0],a[1]-b[1]);
 const tx=(a[0]-b[0])/length,tz=(a[1]-b[1])/length;
 function at(t,d){
  const across=d+route.way.width*.5;
  const x=b[0]+tx*t+tz*across,z=b[1]+tz*t-tx*across;
  return [x,strata(route,x,z,margin(route.way,x,z)).floor-.073,z];
 }
 const root=[[5.08,.196,-.273,.136],[6.15,.452,.171,.265],[6.88,.548,.311,.291],
  [7.692,.264,.04,.218],[8.68,.533,.212,.114],[9.785,.751,-.109,.082],[10.567,1.623,-.391,.027]];
 limb(face,root.map(([t,d,h,r])=>{
  const [x,y,z]=at(t,d);return [x,y+h,z,r];
 }));
 for(const [t,d,h,w,s]of [[5.94,.594,1.117,.706,.623],[6.23,.824,1.961,.813,.216],
  [6.891,.542,1.584,.639,.817],[7.44,.993,1.79,.81,.731],[8.126,.636,.928,.573,.367],
  [9.012,.794,.745,.576,.118],[14.014,.76,1.092,.817,.644],[14.469,.659,.76,.683,.34]]){
  sedge(face,at(t,d),h,w,.69,s);
 }
}

// A hull dragged against the outside of the haul. One side is wedged
// in the bank. The other has split and the prow disappears below water.
function stem({face,beam}){
 const frames=[
  [-62.46,40.209,-.364,.152],[-63.282,40.638,-.227,.643],[-63.948,41.129,-.334,.913],
  [-64.91,41.669,-.667,1.024],[-65.848,42.474,-1.151,.871],[-66.537,43.374,-2.494,.431],
  [-66.944,43.984,-3.065,.123],
 ];
 const ribs=frames.map(([x,z,h,w],i)=>{
  const at=(offset,height)=>[x-.544*w*offset,h+height-.379*w*offset,z-.839*w*offset];
  const hole=i===4?.664:0;
  return [at(-1,.173),at(-.866,-.481),at(-.57,-1.103),at(0,-1.289),
   at(.62,-1.166),at(.894,-.541),at(1,.138-hole)];
 });
 for(let i=1;i<ribs.length;i++){
  const a=ribs[i-1],b=ribs[i];
  for(let j=1;j<b.length;j++)face([a[j-1],b[j-1],b[j],a[j]],['422f24','392d27','302920','281f21','382a23','593d27'][j-1]);
  beam(a[0],b[0],.134,.149,i<3?'976e43':'5d422e');
  beam(a[6],b[6],.091,.133,'735234');
  // Follow the bent keel under each rib. One straight chord here
  // would hang visibly below the breach half-way down the prow.
  beam(a[3],b[3],.239,.281,'392b28');
  if(i===1||i===3||i===5)for(let j=1;j<b.length;j++)beam(b[j-1],b[j],.115,.154,'815c3b');
 }
 face(ribs[0],'41382b');face(ribs.at(-1),'342f27');
}
export function buildLandingBank(b,route){
 const kit=carpentry(b);
 if(route.kind===0)splitFoot(kit);
 else if(route.kind===1)reedBar(kit,route);
 else stem(kit);
}

// The cut into the slate is transverse to the reed-bank trail. On the
// wood-haul side, a hull has rubbed two long pale shoulders down the way.
const worn=`
 {
  vec2 q=world.xz;
  float height=world.y;
  vec2 drift=vec2(q.x+.472*q.y,.934*q.y-.367*q.x);
  float clay=grit(drift*.447+.21*scuff);
  float lip=grit(vec2(drift.x*1.39,drift.y*3.186)+.316*clay);
  float fold=grit(vec2(.716*q.x+.516*q.y,4.731*height+.393*q.x+.678*lip));
  float wet=1.-smoothstep(-.821,-.087,height+.098*(fold-.491));
  vec3 slate=rubbed(vec3(.166,.198,.178),drift+vec2(fold*.38,1.146*height),false,.839);
  vec3 tint=vec3(.128,.192,.174);
  if(shoreKind<.5){
   float splinter=abs(fract((q.x-.223*q.y+.437*clay)*.336)-.5);
   float chip=1.-smoothstep(.004,.039,splinter+.037*(lip-.49));
   float leaf=grit(vec2(2.7*drift.x+.798*clay,drift.y*6.17));
   float stain=smoothstep(-92.3,-87.92,q.x+1.29*(clay-.378));
   tint=mix(vec3(.171,.308,.236),vec3(.112,.148,.119),stain);
   tint=mix(tint,slate,.491);
   tint*=1.-.367*chip*(.371+.743*clay);
   tint+=vec3(.184,.131,.036)*smoothstep(.72,.883,leaf+.122*lip)*smoothstep(.318,.752,clay);
   tint=mix(tint,vec3(.156,.291,.258)*(.821+.442*lip),.63*(1.-smoothstep(-95.47,-91.086,q.x+.734*(lip-.423))));
  }else if(shoreKind<1.5){
   float wash=abs((q.x+81.39)+.417*(q.y-34.4)+.523*sin(q.y*.83)+.58*(lip-.5));
   float dry=smoothstep(.28,1.94,wash+.427*clay);
   float hair=grit(vec2(6.57*drift.x+1.233*clay,.94*drift.y));
   vec3 reed=bedPigment(drift+vec2(.136*lip,.267*hair),false,vec3(.336,.236,.17));
   tint=mix(vec3(.082,.147,.143),vec3(.213,.203,.133)+.13*reed,dry);
   tint+=vec3(.122,.091,.033)*dry*smoothstep(.52,.816,hair)*smoothstep(.48,.786,lip);
   tint=mix(tint,slate,.41*clay);
   tint=mix(tint,vec3(.134,.221,.207)*(.841+.373*hair),smoothstep(47.32,53.35,q.y+clay));
  }else{
   vec2 local=q-vec2(-60.45,39.51);
   // Turn around the two angle bisectors. Concentrating an entire
   // ninety-degree turn on one Z row made flat boards look like stairs.
   vec2 tail=local-vec2(0.,4.37);
   float first=1.-smoothstep(-1.746,1.746,dot(local,vec2(.352,.936)));
   float last=smoothstep(-2.11,2.11,dot(tail,vec2(.596,.803)));
   vec2 plank=local;
   plank=mix(plank,mat2(.753,.658,-.658,.753)*local,first);
   plank=mix(plank,mat2(.289,.957,-.957,.289)*tail+vec2(0.,4.37),last);
   float planed=grit(vec2(7.17*plank.x+.643*clay,plank.y*.987));
   float gouge=grit(vec2(2.049*plank.x+.384*planed,plank.y*.313));
   float scar=abs(abs(plank.x+.19*(lip-.521))-.936);
   float rub=1.-smoothstep(.032,.253,scar-.123*planed);
   float tar=abs(fract(.468*plank.y+.011*planed)-.5);
   tint=mix(vec3(.142,.115,.087),vec3(.234,.165,.084),.677*gouge+.331*planed);
   tint+=vec3(.132,.108,.051)*rub*(.237+.721*gouge+.157*planed);
   tint*=.731+.269*smoothstep(.003,.027,tar);
   tint=mix(tint,slate,.863*(1.-smoothstep(-5.691,-.421,plank.y+clay)));
   tint=mix(tint,vec3(.131,.157,.137)*(.728+.63*lip),.76*smoothstep(4.93,8.64,plank.y+clay));
  }
  float pale=1.-smoothstep(.036,.226,abs(height+.274+.089*lip+.104*(fold-.5)));
  vec3 station=mix(tint,slate*vec3(.783,.89,.884),wet);
  station*=.718+.358*clay+.208*lip+.172*fold;
  station+=vec3(.098,.114,.087)*pale*fold;
  station*=.697+.303*max(0.,n.y);
  station*=.48+.52*h;
  station+=vec3(.293,.187,.078)*warm+vec3(.038,.138,.137)*cold;
  c=mix(vec3(.028,.061,.071),station,smoothstep(-4.237,-.611,height+.431*(fold-.14)));
 }
`;
// Let the damp footfall fan a little way onto the old paving. Both
// original squares include lamps and buildings in their floor batch.
// Only plain, upward-facing low pavement can receive this local stain.
const doorstep=`
 if(world.y>-.139&&world.y<.042&&n.y>.671&&glow<.005){
  vec2 offset=world.xz-(shoreKind<.5?vec2(-95.2,28.46):vec2(-91.82,52.47));
  vec2 turn=shoreKind<.5?offset:mat2(.894,.447,-.447,.894)*offset;
  float trace=grit(vec2(1.079*turn.x+.437*scuff,turn.y*2.48));
  float inside=1.-smoothstep(.781,4.204,-turn.x+.971*(trace-.517));
  float toe=(shoreKind<.5?3.62:3.04)+.39*trace;
  inside*=1.-smoothstep(toe-.697,toe+.763,abs(turn.y)+.296*scuff);
  if(inside>.001){
   vec3 tile=c;
   ${worn}
   c=mix(tile,c,inside*(.692+.279*trace));
  }
 }
`;
function landingPaint(light,kind,plain=null){
 const m=light.material(),key='if(wick.w>.001)';
 washGround(m);
 if(plain)Object.assign(m.uniforms,plain.uniforms);
 m.uniforms.shoreKind={value:kind};
 if(m.fragmentShader?.includes(key))
  m.fragmentShader='uniform float shoreKind;\n'+m.fragmentShader.replace(key,(plain?doorstep:worn)+key);
 return m;
}
function bankPaint(light){
 const m=light.material(),key='if(wick.w>.001)';
 Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}});
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,`
  {
   float seam=grit(vec2(world.x+world.z*.648,world.y*7.33+world.z*1.761));
   vec3 bed=base*(.631+.42*seam+.167*scuff)*(.67+.35*h);
   bed=mix(bed,vec3(.022,.053,.061),.748*(1.-smoothstep(-4.418,-1.247,world.y+.162*seam)));
   bed+=vec3(.126,.173,.157)*(1.-smoothstep(.023,.149,abs(world.y+4.246-.093*seam)))*scuff;
   c=mix(c,bed,.459+.454*(1.-smoothstep(-2.94,-.317,world.y)));
  }
 `+key);
 return m;
}

// Shore groups keep the skyline's own visibility and identity. Swapping
// their child skins leaves the old city and the remote roof logic intact.
export function mountInkShores(parts,batch,light){
 let paint;
 const layers=inkShores.map(route=>{
  const root=parts[route.old],old=parts[route.old+'_skin'];
  const square=route.kind<2&&parts[route.way.street+'Square_skin'];
  return root&&old&&{route,root,old,square,mesh:null,hidden:false};
 }).filter(Boolean);
 return live=>{
  let visible=false;
  for(const row of layers){
   const {route,old,root,square}=row,show=live&&root.visible;
   visible||=show;
   if(show&&!row.mesh){
    const b=batch();buildLanding(b,route);
    row.mesh=b.bake(landingPaint(light,route.kind));
    row.mesh.name=route.name;
    root.add(row.mesh);
    const b2=batch();buildLandingBank(b2,route);
    row.bank=b2.bake(paint??=bankPaint(light));
    row.bank.name=route.name+'Bank';
    root.add(row.bank);
   }
   if(show&&!row.hidden){
    row.before=old.visible;row.hidden=true;old.visible=false;
    if(square){
     row.original=square.material;
     square.material=row.tint??=landingPaint(light,route.kind,row.original);
    }
   }
   if(!show&&row.hidden){
    old.visible=row.before;row.hidden=false;
    if(square&&square.material===row.tint)square.material=row.original;
   }
   if(row.mesh)row.mesh.visible=row.bank.visible=show;
  }
  return visible;
 };
}
