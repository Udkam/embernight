import {CanvasTexture} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {windPine} from './quarry-pine.js';

export const schist={value:null},quarried={value:0};
let waiting=false;
export function prepareCrag(){
 if(waiting||typeof Image==='undefined')return;
 waiting=true;
 const src=new Image();
 src.decoding='async';
 src.onload=()=>{
  const stone=new CanvasTexture(src);
  stone.anisotropy=4;
  schist.value=stone;quarried.value=1;
 };
 src.onerror=()=>{waiting=false;};
 src.src=new URL('./sunken-slate.png',import.meta.url).href;
}

// A single seam crosses the split faces, upturned edges and the table.
// Align its strike with the dip of the cut and soften the two corners.
const face=`
 {
  vec3 axis=abs(n);
  axis*=axis;axis*=axis;
  axis/=max(.001,axis.x+axis.y+axis.z);
  vec3 p=world-vec3(outcrop.x,0.,outcrop.y);
  vec2 strike=vec2(p.x-.17*p.z,.17*p.x+p.z);
  vec2 cap=vec2(.841,.187)+vec2(strike.x,-strike.y)/vec2(33.,21.);
  vec2 end=vec2(.117,.271)+vec2(p.z,p.y-.11*p.z)/vec2(27.,16.);
  vec2 wall=vec2(.842,.324)+vec2(p.x,p.y-.19*p.z)/vec2(34.,20.);
  cap=1.-abs(mod(cap,2.)-1.);
  end=1.-abs(mod(end,2.)-1.);
  wall=1.-abs(mod(wall,2.)-1.);
  vec3 ledge=texture2D(schist,cap).rgb*axis.y+texture2D(schist,end).rgb*axis.x+texture2D(schist,wall).rgb*axis.z;
  float wet=1.-smoothstep(-1.17,.26,p.y);
  float r=grit(vec2(strike.x*.891,p.y*4.72-.931*strike.y));
  float roughFace=.591+.267*h+.218*max(n.y,0.);
  vec3 slate=ledge*vec3(.831,.901,.914)*roughFace*(.662+.457*r);
  float talus=smoothstep(.039,.751,max(n.y,0.))*(1.-wet);
  vec3 dry=mix(c,c*.361+slate*.743,quarried);
  float vein=grit(vec2(strike.x*3.371,strike.y*.631)+p.y*.54);
  dry*=.86+.23*vein;
  float grains=smoothstep(.31,.89,grit(strike*2.75+.082*vein))*talus;
  dry=mix(dry,dry*vec3(1.141,1.017,.879),grains);
  float pines=1.-smoothstep(.326,1.,length((p.xz-vec2(-12.997,-5.913))/vec2(5.362,3.774)));
  dry*=1.-.427*pines;
  float slip=abs(fract(dot(p,vec3(.083,-1.74,-.17))+.16*r)-.5);
  dry*=1.-.258*(1.-smoothstep(.01,.083,slip))*(1.-talus);
  vec3 ink=mix(dry,dry*vec3(.332,.465,.501)+vec3(.009,.041,.055),wet);
  float tide=1.-smoothstep(.0,.135,abs(p.y+1.037-.093*r));
  c=ink+vec3(.096,.116,.096)*tide*smoothstep(.31,.82,r);
 }
`;
export function rockMaterial(o,light){
 const m=light.material();m.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(m.fragmentShader?.includes(mark)){
  prepareCrag();
  Object.assign(m.uniforms,{schist,quarried,outcrop:{value:[o.x,o.y]}});
  m.fragmentShader='uniform sampler2D schist; uniform float quarried; uniform vec2 outcrop;\n'
   +m.fragmentShader.replace(mark,face+mark);
 }
 return m;
}

// Footprints stop above the boat haul and outside the north watercourse.
// Broad lower beds carry the weight. Each higher bed has a different
// undercut, pitch and toe. The deposition angles all lean to the right.
const rockBeds=[
 // Western buttress and the quarry face.
 [1.06,.134,[[-18.12,-7.95],[-13.76,-9.06],[-13.64,-5.41],[-14.65,-3.67],[-17.91,-2.39],[-18.89,-3.96]]],
 [2.81,.21,[[-18.3,-14.48],[-10.2,-16.1],[-10.96,-8.81],[-13.67,-7.71],[-16.21,-5.12],[-18.95,-6.14]]],
 [5.16,.239,[[-20.61,-16.82],[-12.48,-18.16],[-11.13,-14.72],[-12.53,-10.32],[-16.06,-8.92],[-18.74,-9.52]]],
 [6.67,.198,[[-25.52,-19.3],[-18.12,-21.47],[-14.39,-18.36],[-15.81,-13.14],[-20.54,-11.26],[-24.63,-12.13]]],
 [2.78,.221,[[-12.11,-16.38],[-6.97,-18.81],[-5.26,-16.77],[-5.61,-12.85],[-8.37,-11.02],[-12.69,-10.1]]],
 [1.071,.137,[[-10.27,-13.34],[-5.97,-14.74],[-4.982,-12.74],[-5.04,-11.58],[-8.21,-9.877],[-10.87,-9.15]]],
 [.425,.122,[[-13.72,-6.421],[-13.667,-3.782],[-14.07,-1.217],[-15.813,-.762],[-16.925,-1.177],[-16.22,-4.775]]],
 // The cut on the far side of the northern road shows a silver seam.
 [3.52,-.148,[[10.192,-18.31],[15.17,-19.51],[18.12,-14.68],[15.62,-10.69],[10.21,-11.76],[9.951,-14.01]]],
 [1.92,-.218,[[9.063,-13.72],[16.19,-14.13],[19.57,-8.23],[17.423,-5.41],[12.47,-6.82],[8.116,-9.362]]],
 [.761,-.195,[[11.83,-8.31],[16.68,-8.16],[19.48,-5.39],[17.72,-2.15],[14.05,-2.67],[12.21,-6.396]]],
 [.193,-.075,[[14.27,-3.77],[17.07,-2.83],[17.94,-1.99],[15.28,-1.787],[13.974,-1.952]]],
 // Lower spalls in the foreground sink out of sight on the return.
 [.375,.094,[[-19.211,7.674],[-16.137,6.371],[-12.12,6.873],[-9.486,10.455],[-12.065,13.18],[-16.502,13.63]]],
 [.193,.058,[[-15.613,11.421],[-10.586,10.952],[-11.457,14.315],[-13.04,17.902],[-18.29,17.86]]],
 [.432,-.101,[[11.967,8.255],[14.461,6.964],[19.167,7.123],[20.436,9.144],[18.052,12.763],[14.532,11.569]]],
 [.163,-.091,[[8.246,9.724],[11.347,8.368],[14.811,9.473],[16.741,14.214],[12.846,15.727],[10.051,12.45]]],
 // Fresh wedge marks below the old root and torn away at the ditch.
 [.588,.087,[[-16.68,-4.128],[-15.774,-4.725],[-14.647,-3.422],[-14.217,-2.693],[-15.329,-2.704],[-16.82,-3.793]]],
 [.156,-.139,[[-16.184,-1.788],[-14.482,-2.135],[-14.264,-1.836],[-15.077,-1.421],[-16.086,-1.324]]],
 [.824,.368,[[-10.014,-10.497],[-8.151,-10.271],[-10.137,-9.349],[-11.861,-9.065],[-11.45,-9.81]]],
 [.726,-.107,[[12.186,8.574],[13.813,8.002],[14.953,8.687],[14.673,9.118],[13.497,9.37]]],
 [.321,-.253,[[11.064,9.645],[12.198,9.034],[12.876,9.416],[11.432,10.267],[10.714,10.295]]],
 [.343,.251,[[-11.697,10.643],[-10.9,10.837],[-11.329,12.293],[-12.981,13.005],[-12.554,11.982]]]
];
const {sin,cos,min,max}=Math;

export function splitSlab(b,outline,height,pitch,seed=0){
 const {face}=carpentry(b);
 const n=outline.length;
 const x0=outline.reduce((sum,p)=>sum+p[0],0)/n;
 const z0=outline.reduce((sum,p)=>sum+p[1],0)/n;
 const thickness=min(1.631,.291+.265*height);
 const shell=(factor,hollow,ds,flat=false)=>outline.map(([x,z],j)=>{
  const t=seed*1.74+j*2.51;
  const u=x0+(x-x0)*(factor+ds*cos(t)),v=z0+(z-z0)*(factor+ds*sin(t));
  const rise=height-pitch*(u-x0)-.139*(v-z0);
  return [u,flat?hollow:max(-.287,rise+thickness*(hollow+.151*sin(2.177*j+seed))),v];
 });
 const foot=shell(.841,-2.437,.019,true);
 const notch=shell(.926,-1.736,.053);
 const lip=shell(.969,-.719,.029);
 const crown=shell(.886,-.251,.052);
 const top=shell(.741,.003,.083);
 const strata=[foot,notch,lip,crown,top];
 const swatch=seed>=7&&seed<=10?['2a3641','424053','7d807f','525664','676c75']:['2a2732','403b49','725d5a','554b57','55515a'];
 for(let j=0;j<n;j++){
  const k=(j+1)%n;
  for(let a=1;a<strata.length;a++){
   const lo=strata[a-1],hi=strata[a],tone=.871+.178*cos(j*1.4+a+seed);
   face([lo[j],lo[k],hi[k],hi[j]],swatch[a-1],0,tone);
  }
  // The top does not share a flat normal with the bevel.
  face([[x0,height+.012,z0],top[j],top[k]],swatch[4],0,.976+.064*sin(j*1.62));
  if(height<.664||j%3===1)continue;
  const p=(i,q)=>interp(crown[i],lip[i],q);
  const a=p(j,.356),d=p(k,.557),e=p(j,.579);
  face([a,d,e].map(([x,y,z])=>[x+.004*(x-x0),y+.007,z+.004*(z-z0)]),seed>=7?'ccd1c7':'ab8b62');
 }
}
export function quarryBeds(b){
 rockBeds.forEach(([height,pitch,outline],i)=>splitSlab(b,outline,height,pitch,i));
}
export function riverCrag(o,batch,light){
 const b=batch();
 quarryBeds(b);
 const piece=b.bake(rockMaterial(o,light));
 piece.name='QuarryStrata';
 const spruce=batch(),mat=light.material();
 mat.uniforms.printGain={value:0};
 windPine(spruce);
 const pine=spruce.bake(mat);
 pine.name='WestBendingPine';piece.add(pine);
 return piece;
}
