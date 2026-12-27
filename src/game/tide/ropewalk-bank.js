import {quays} from './paths.js';
import {bend} from './ground.js';
import {freightRoad,section} from './town-layout.js';
import {carpentry,frame,interp} from '../ebb/festival-joinery.js';
import {pigments} from '../shore-pigment.js';
import {wellWear} from './well-wear.js';
import {wetThroat} from './well-throat.js';

const {sin,cos,max,min,hypot,ceil,atan2,PI}=Math;
const upper=bend.map(({x,y})=>[x,y]);
upper[0][0]+=.134;

// A continuous towpath along each surveyed centre line. The inside of
// a turn meets at one mitre. Only the outer edge sweeps the walking arc.
// No round platform is superimposed on the two ends of the corner.
function courses(points,r,join){
 const tangents=points.slice(1).map(([x,y],i)=>{
  const u=x-points[i][0],v=y-points[i][1],l=hypot(u,v);
  return [-v/l,u/l];
 });
 const at=([x,y],[n,m],d)=>[x+n*d*r,y+m*d*r];
 let prior;
 function pair(left,right){
  if(prior){
   const [l,q]=prior,n=max(1,ceil(max(hypot(l[0]-left[0],l[1]-left[1]),hypot(q[0]-right[0],q[1]-right[1]))/.682));
   for(let i=0;i<n;i++)join(interp(l,left,i/n),interp(q,right,i/n),interp(l,left,(i+1)/n),interp(q,right,(i+1)/n));
  }
  prior=[left,right];
 }
 points.forEach((o,i)=>{
  const a=tangents[i-1],z=tangents[i];
  if(!a||!z)return pair(at(o,a||z,-1),at(o,a||z,1));
  const dot=a[0]*z[0]+a[1]*z[1],cross=a[0]*z[1]-a[1]*z[0];
  const turn=atan2(cross,dot),start=atan2(a[1],a[0]),d=cross>0?1:-1;
  const inside=at(o,[(a[0]+z[0])/(1+dot),(a[1]+z[1])/(1+dot)],d);
  const n=ceil(Math.abs(turn)*r/.311);
  for(let j=0;j<=n;j++){
   const angle=start+turn*j/n,edge=at(o,[cos(angle),sin(angle)],-d);
   if(d>0)pair(edge,inside);else pair(inside,edge);
  }
 });
}
const lift=([x,y],h)=>[x,h,y];
// Tuck the join under the existing well's bevel. The old tread starts
// at -.031 m, below the top of a normal piece of the hauling road.
const top=p=>lift(p,p[0]>-14.35&&p[1]<41||p[1]>52.69?-.046:-.021);
const shallow=([x,y])=>x> -15.86&&y>39.21;
// Each span has its own open throat. Sample the *lower* freight lane,
// including the splayed turn and the return slope. A mast or a stone rib
// cannot descend through the two routes even if the viewing cutaway is off.
function vault(a){
 const q=section(freightRoad,...a);
 const rise=max(0,-q.edge-.28);
 return max(-5.26,(shallow(a)?-.223:-.42)-rise*.283-rise*rise*.559);
}
export function rakeShore(b){
 const {face,beam}=carpentry(b);
 function curb(a,z){
  const [x,y]=interp(a,z,.5);
  if(x< -18.25&&x> -21.68&&y>27.84&&y<40.86)return;
  // Exposed faces only. The entire west side opposite the drying shed
  // stays flush where the optional slip opens onto the original pier.
  const cap=y>36.57&&y<40.27&&x> -20.86&&x< -12.81||
   y>40.27&&y<52.79&&x> -21.11&&x< -16.09||
   y<31.16&&y>25.27&&x< -14.46;
  if(!cap)return;
  const rough=.7+.23*cos(3.21*x+y)+.11*sin(3.17*y);
  const left=interp(a,z,.012),right=interp(a,z,.988);
  const wet=y>44.27;
  beam(lift(left,.001),lift(right,.001),wet?.186:.254,wet?.085:.157,wet?'996637':rough>.594?'91836a':'7d7964');
  if(!wet)beam(lift(a,-.098),lift(z,-.098),.292,.126,'463b2f');
 }
 function wall(a,z){
  if(hypot(a[0]-z[0],a[1]-z[1])<.002)return;
  if(min(a[1],z[1])>53.51)return;
  curb(a,z);
  const l=vault(a),h=vault(z);
  face([lift(a,-.178),lift(z,-.178),lift(z,h),lift(a,l)],'48453a');
  face([top(a),top(z),lift(z,-.178),lift(a,-.178)],'766353');
  if(max(l,h)> -4.495){
   beam(lift(a,l+.037),lift(z,h+.037),.143,.125,'736449');
   if(!shallow(a)&&!shallow(z))beam(lift(a,-.263),lift(z,-.263),.07,.101,'523a29');
  }
 }
 function span(a,z,c,d){
  const v=interp(a,z,.45),w=interp(c,d,.45);
  const timber=v[1]>40.1;
  const swatch=timber?'70503b':'786b57';
  face([top(a),top(z),top(d),top(c)],swatch);
  wall(a,c);wall(d,z);
  // The floor is also a working tread when viewed from underneath.
  face([a,c,d,z].map(p=>lift(p,shallow(p)?-.183:-.356)),'433329');
  if((v[0]<-19||v[1]>41.4)&&v[1]<54.21&&w[1]>41.3)
   beam(lift(v,-.696),lift(w,-.696),.614,.341,'39342b');
 }
 courses(quays.Reed.points,quays.Reed.width/2,span);
 courses(upper,2.09,span);
 // A few centimetres of the original capsule extend beyond the end of
 // the ribbon at the rounded shoulders. Keep them under the adjoining
 // landing, without a raised plate or an edge across the old entrance.
 function tongue(a,z,r){
  const angle=atan2(a[1]-z[1],a[0]-z[0])-PI/2;
  const lip=i=>[a[0]+r*cos(angle+i*PI/20),a[1]+r*sin(angle+i*PI/20)];
  const margin=i=>i===0||i===20?top(lip(i)):lift(lip(i),-.047);
  for(let i=0;i<20;i++)face([top(a),margin(i),margin(i+1)],'55493d');
 }
 const reed=quays.Reed.points;
 tongue(reed[0],reed[1],quays.Reed.width*.5);
 tongue(reed.at(-1),reed.at(-2),quays.Reed.width*.5);
 tongue(upper[2],upper[1],2.09);
}

// These six stones correspond to the existing .22 m stops at the forest
// elbow. The towing side takes the line from the landing. The opposite
// cheek holds the ends of the rain trough below the older eaves.
const shoes=[[-18.76,30.27],[-15.1,27.09],[-16.37,30.94],[-17.34,25.52],[-20.76,27.53],[-22.55,25.29]];
export function stepsAtBend(b){
 wetThroat(b);
 const {beam,cord,lathe}=carpentry(b);
 for(const [i,[x,y]]of shoes.entries()){
  const at=frame(x,0,y,i%2?.613:.865);
  const h=i===0?.447:i===2?.296:.37;
  lathe(at,[[-.144,.208],[h*.43,.214,'544539'],[h,.169,'7f6e54'],[h+.042,.137,'9d855f']],7);
  if(i===0||i===2){
   beam(at(-.188,h*.69,0),at(.189,h*.69,0),.113,.107,'503a24');
   if(!i)cord([x,h*.537,y],[-18.727,-.711,31.709],.067,.083,'735338');
   else cord([x-.127,.167,y],[x+.137,.161,y],.084,.094,'76563a',5);
  }
 }
 beam([-22.891,-.24,25.51],[-21.095,-.24,27.752],.451,1.012,'524033');
 for(const d of [-1,1])
  beam([-22.89+d*.147,.326,25.52-d*.118],[-21.09+d*.147,.348,27.756-d*.118],.103,.22,'736446');
 beam([-17.16,-.38,25.165],[-15.07,-.32,26.743],.46,1.216,'534a40');
 beam([-17.11,.234,25.165],[-15.027,.286,26.79],.204,.274,'8c714f');
}

// Coarse fibres run *with* the hauling scar and across the joints between
// blocks. The black damp line shares the basin datum with the ship loft.
const wearing=`
 if(n.y>.78 && abs(world.y+.031)<.021){
   vec2 at=world.xz;
   float silt=grit(.32*at+1.57*grit(.123*at));
   vec2 bend=at-vec2(-17.15,29.);
   float north=1.-smoothstep(30.,36.,at.y);
   float curve=mix(.794,.0,smoothstep(-21.64,-17.21,at.x));
   float side=mix(.768,.0,smoothstep(44.88,49.27,at.y));
   float a=mix(-1.57+side,curve,north);
   vec2 fixedUV=at-mix(vec2(-19.52,41.02),vec2(-17.15,29.),north);
   vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*fixedUV;
   float wood=smoothstep(39.06,43.62,at.y+silt*1.575);
   // The dye fades across the butt seam. The joints keep their metre
   // spacing on each side, so the slope never compresses them to dots.
   float board=step(.51,wood);
   vec2 p=mix(fixedUV,fixedUV.yx,board);
   float course=mix(1.308,.727,board);
   float tile=floor((p.y+.058*silt)/course);
   vec2 grid=vec2(2.372+board*1.38,course);
   vec2 uv=(p+.066*vec2(silt,grit(at*.71)))/grid+vec2(hash(vec2(2.73,tile)),0.);
   vec2 edge=abs(fract(uv+.5)-.5)*grid;
   float seam=min(edge.x,edge.y);
   float rough=grit(1.36*at+1.91*silt);
   float streak=grit(u*vec2(.73,7.41)+rough*.589);
   float slip=at.x+22.86-max(0.,44.38-at.y)*.912;
   float tow=mix(abs(slip+.17*rough+.297),abs(bend.y-min(.0,bend.x)*1.15+.389*rough),north);
   float wear=1.-smoothstep(.271,2.28,tow+.62*silt-.435);
   float sideRip=1.-smoothstep(.009,.293,abs(tow-.761+.27*rough));
   float rolled=(.577+.43*streak)*wear;
   float dock=smoothstep(-20.66,-13.762,at.x+1.82*(rough-.5));
   vec3 oldStone=mix(vec3(.155,.181,.168),vec3(.369,.319,.221),.44*rough+.51*rolled);
   vec3 sill=mix(vec3(.176,.267,.304),vec3(.318,.419,.456),.52*rough+.34*streak);
   oldStone=mix(oldStone,sill,dock);
   vec3 rail=mix(vec3(.108,.075,.056),vec3(.325,.215,.133),silt*.483+rolled*.58);
   vec3 worn=mix(oldStone,rail,wood);
   worn*=.762+.18*hash(floor(uv))+.233*rough+.163*streak;
   worn+=vec3(.061,.039,.017)*sideRip*streak;
   worn*=1.-.346*(1.-smoothstep(.004,.048+.013*rough,seam));
   worn*=1.-.242*smoothstep(43.82,48.77,at.y)*(1.-smoothstep(-22.17,-20.49,at.x));
   vec2 stoneUV=at-vec2(0.,55.);
   worn=rubbed(worn,vec2(stoneUV.x,stoneUV.y+.079*stoneUV.x),wood>.5,.56+.311*dock);
   c=mix(c,worn*(.911+.296*h),.833);
 }
`;
const ashlar=`
 if(world.x< -19.5&&world.x> -26.1&&world.z<27.26&&world.z>19.53&&world.y<1.08){
   vec2 bed=world.xz-vec2(-21.8,22.52);
   float silt=dot(bed,vec2(.81373,.58123));
   float sand=grit(world.xz*1.64+coarse*.49);
   float damp=1.-smoothstep(.24,2.15,silt-.34*sand);
   float earth=smoothstep(-.84,-.02,world.y)*damp;
   vec3 wash=vec3(.197,.151,.082)*(.51+.43*coarse+.21*fine+.24*sand);
   c=mix(c,vec3(1.026,.81,.483)*c+wash*.423,.97*earth);
   c=mix(c,wash,.64*earth);
 }
 if(glow<.08 && world.y<-.16 && abs(n.y)<.61){
  float u=world.x*.729+world.z*.618;
  float rain=grit(vec2(2.38*u,world.y*.712));
  float salt=grit(world.xz*.613+rain*.576);
  float tide=world.y+4.246+.148*rain;
  float layer=world.y+.046*rain+.102*salt;
  float joint=abs(fract(layer/.671+.5)-.5);
  float wet=1.-smoothstep(-.13,3.43,tide-.915*salt);
  c*=.758+.26*rain+.16*salt-.179*(1.-smoothstep(.0,.065,joint));
  c=mix(c,vec3(.024,.057,.049)*(.34+.778*rain+.382*salt),wet*.858);
  c+=vec3(.072,.066,.034)*(1.-smoothstep(.01,.209,abs(tide)))*salt;
 }
`;
export function shoreMaterial(light,paved=false){
 const m=light.material(),key='if(wick.w>.001)';
 m.uniforms.printGain={value:0};m.uniforms.atelier={value:0};
 if(paved)pigments(m);
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,(paved?wearing:'')+ashlar+key);
 if(paved)wellWear(m);
 return m;
}

// Broad boards run across the slope. The two long amber scars are left
// by wet hanks drawn over the sill rather than by the direction of travel.
export function deckMaterial(light){
 const m=shoreMaterial(light),key='if(wick.w>.001)';
 pigments(m);
 // The turning span above the tube needs a wide cutaway to show both
 // pipe mouths. This side lane is entirely west of that lower road.
 const aperture='if(cutaway<.022) discard;';
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader
 .replace(aperture,'cutaway=max(cutaway,smoothstep(.73,1.76,abs(delta.x))); '+aperture)
 .replace(key,`
 if(n.y>.8 && world.y>-.072){
   vec2 p=world.xz-vec2(-20.23,33.69);
   p.x-=.096*p.y;
   float roughness=grit(.91*p);
   float fibre=grit(vec2(p.x*.77,p.y*11.32)+.36*roughness);
   float row=p.y/.632+.043*roughness;
   float joint=1.-smoothstep(.012,.063,abs(fract(row+.5)-.5));
   float drag=abs(abs(p.x+.076*fibre)-.699);
   float worn=1.-smoothstep(.045,.384,drag+.097*roughness);
   float middle=1.-smoothstep(.88,1.63,abs(p.x)+roughness*.271);
   float wet=smoothstep(1.08,3.29,abs(p.y)+fibre*.821-.413);
   vec3 wood=mix(vec3(.105,.073,.054),vec3(.295,.216,.134),.36+middle*.54);
   wood*=.592+.198*hash(vec2(floor(row),3.47))+.396*fibre;
   wood+=vec3(.095,.064,.033)*worn*(.277+.719*fibre);
   wood=mix(wood,wood*vec3(.462,.731,.863)+vec3(.018,.047,.048),.85*wet);
   wood=rubbed(wood,p,true,.65);
   float spill=1.-smoothstep(.23,1.87,length((p-vec2(-1.36,1.83))*vec2(1.15,.88)));
   wood+=vec3(.139,.058,.021)*spill*(.57+fibre*.55);
   wood+=vec3(.033,.047,.041)*wet*(.53+fibre*.41);
   c=mix(c,wood*(1.-.369*joint)*(.682+.368*h),.862);
 }
`+key);
 return m;
}

// Where the old loading yard begins the walk slows into rubbed grit and
// wet sacking. This is a pigment transition only; the original grade, sill
// and pharmacy door remain on the earlier working-harbour survey.
export function loadingLip(mat){
 const weight={value:0};
 const key='if(wick.w>.001)';
 mat.uniforms.loadingLip=weight;
 if(mat.fragmentShader?.includes(key))mat.fragmentShader='uniform float loadingLip;\n'+mat.fragmentShader.replace(key,`
   if(loadingLip>.5 && world.z<61.2 && world.x> -26.6 && world.x< -14.71 && world.y<.049){
    vec2 u=world.xz-vec2(-20.41,54.29);
    float gritBed=grit(.578*u+grit(u*1.53));
    float water=(1.-smoothstep(1.47,6.736,u.y+.64*gritBed))*
      smoothstep(-6.19,-3.82,u.x)*(1.-smoothstep(4.56,5.69,u.x));
    float grain=grit(vec2(1.45*u.x,7.26*u.y+gritBed)*.651);
    float scrape=1.-smoothstep(.134,1.021,abs(u.x+1.314-.771*u.y+gritBed*.583));
    vec3 clay=c*vec3(.408,.41,.392)+vec3(.044,.037,.029)*grain;
    clay+=vec3(.061,.034,.012)*scrape*(.35+.84*grain);
    c=mix(c,clay,water);
   }
 `+key);
 return weight;
}
