import {Group} from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {stain} from './festival-joinery.js';
import {bendingMould} from './bending-bed.js';
import {yardFinish} from './shipyard-wash.js';
import {strandSill} from './keel-strand-bed.js';

const {sin,cos,hypot,abs,min,max}=Math;
const sat=x=>max(0,min(1,x));
const cuts={
 AirlockToWharfTrestle:{
  ends:[274,141,9.48,302,170,9.73],
  wet:'383731',dry:'926342',
  line:(x,z)=>[(x+z-443.6)*.707,(x-z-136.3)*.707],
  scale:.265
 },
 CrystalToAirlock:{
  ends:[323,134,19.14,274,141,9.27],
  wet:'344950',dry:'87958d',
  line:(x,z)=>[x-292,z-139+.116*(x-292)],
  scale:.259
 },
 KeelboneToAirlock:{
  // Let the shelf emerge before the narrowest part of the aged lip.
  // It used to expose 8 mm of the vertical side across the centre.
  ends:[274,99,10.71,274,141,9.67],
  wet:'48504a',dry:'897c65',
  line:(x,z)=>[120-z,x-273],
  scale:.263
 },
 GillsToAirlock:{
  ends:[231,107,11.08,274,141,9.84],
  wet:'323e3a',dry:'6c6555',
  line:(x,z)=>[(x-254)*.788+(z-122)*.615,(x-254)*.615-(z-122)*.788],
  scale:.312
 }
};

// A single road bed cut in the profile that carries the player's feet.
// Sink its ends just under each port. The outcrop slopes steeply into
// tidal water, separate from the full width of the playable shelf.
export function yardBed(way,bed,cliff){
 const {bank,slug}=way,spec=cuts[slug],ice=slug==='CrystalToAirlock';
 const [x0,z0,r0,x1,z1,r1]=spec.ends;
 const [l,r,n,s]=bank.bounds,bounds=[l-4.1,r+4.1,n-4.1,s+4.1];
 const sample=(x,z)=>gradeProfile(bank,x,z);
 const seam=(x,z)=>sat((min(hypot(x-x0,z-z0)-r0,hypot(x-x1,z-z1)-r1)+.83)*.714);
 const material=(p,edge)=>{
  const {x,y,edge:lip}=p[0];
  const scar=.46*sin(1.61*x+.573*y)+.34*sin(x*.837-1.37*y)+.2*cos(3.74*x-1.73*y);
  const [u,v]=spec.line(x,y);
  if(edge){
   const yellow=cos(u*2.131+v*.374);
   return {colour:stain(ice?'465452':spec.wet),shade:.89+.14*scar+.052*yellow};
  }
  const colour=stain(lip<.213?spec.wet:spec.dry);
  return {colour,shade:.92+.079*scar};
 };
 contourSkin(bed,{bounds,pitch:spec.scale,drop:.36,footer:stain(spec.wet),
  sample(x,z){
   const p=sample(x,z);
   return {edge:p.edge,floor:p.floor-.026+.081*seam(x,z)};
  },paint:p=>material(p,false)});
 contourSkin(cliff,{bounds,pitch:.381,drop:1.51,footer:stain('293335'),
  sample(x,z){
   const p=sample(x,z),d=max(0,-p.edge),m=seam(x,z);
   const [u,v]=spec.line(x,z);
   const rock=(.43*cos(u*1.7-v*.81)+.29*sin(u*.47+v*1.32)+.28*sin(.743*x-1.32*z))*m;
   const span=m*(2.263+1.13*rock);
   const ridge=ice&&v<0||slug==='GillsToAirlock'&&v>0;
   const escarp=sat(d*.937)*sat(span-d)*(.322+.871*rock)*(ridge?1.91:.76);
   return {edge:p.edge+span,floor:p.floor-.138-.42*d-.12*d*d-.24*(1-m)+escarp};
  },paint:p=>material(p,true)});
}

const timberSlip=`
  vec2 a=world.xz-vec2(289.79,153.64);
  float u=dot(a,vec2(.698,.716)),v=dot(a,vec2(.716,-.698));
  vec2 roundTimber=vec2(u*(1.+.015*v),v+.0178*u*u);
  vec2 board=roundTimber.yx*vec2(.83,1.982);
  float plank=floor(board.y);
  float join0=.5-abs(fract(board.y)-.5);
  vec3 brown=mix(vec3(.092,.066,.047),vec3(.419,.239,.128),.382+.29*hash(vec2(plank,1.17))+.218*coarse);
  float path=1.-smoothstep(1.3,3.91,abs(roundTimber.y-.76));
  float scuffed=grit(board*vec2(.999,6.4));
  float track=(1.-smoothstep(.073,.371,abs(abs(roundTimber.y-.34)-1.162)+.104*coarse))*(.722*scuffed+.28*coarse);
  brown=rubbed(brown,board*.81,true,.87);
  brown*=.551+.36*smoothstep(.011,.08,join0)+.136*smoothstep(.01,.21,join0);
  float skewShadow=u-.24*v+.83*coarse;
  float slant=1.-smoothstep(.643,2.77,abs(skewShadow+4.2));
  vec3 sliding=vec3(.13,.088,.038)*path*(.311+.689*scuffed)+vec3(.074,.054,.026)*track;
  c=(brown+sliding)*(.842+.173*path)*(.816+.21*h)*mix(.483,1.,smoothstep(.63,4.02,6.-roundTimber.y));
  float spill=1.-smoothstep(.22,4.93,length(vec2(u-2.75,roundTimber.y-5.97)));
  c+=vec3(.101,.084,.053)*slant*(.27+.786*scuffed);
  c+=vec3(.266,.081,.019)*spill*(.67+.632*scuffed);
`;
const snowCut=`
  vec2 a=world.xz-vec2(291.,139.);
  float over=a.y+.115*a.x+.179*coarse;
  float frost=smoothstep(-6.41,10.,a.x+2.31*coarse+1.03*sin(.93*a.y));
  float seam0=grit(vec2(a.x*.713,over*1.717)+.449*coarse);
  vec2 tile=vec2(a.x+.31*over,over)*vec2(.613,.73);
  tile.x+=.287*floor(tile.y);
  vec2 cut=.5-abs(fract(tile)-.5);
  float iceSplit=1.-smoothstep(.008,.047,min(cut.x,cut.y));
  float cap0=smoothstep(.47,.883,.521*seam0+.31*coarse+.33*frost+.12*abs(over));
  float ice=frost*(.379+.621*cap0);
  vec3 grit0=rubbed(vec3(.228,.222,.181),tile*1.042,false,1.);
  vec3 path=mix(grit0,vec3(.254,.359,.385),frost);
  path*=1.-.471*iceSplit*(1.-ice);
  c=mix(path,vec3(.674,.691,.646),ice*.86)*(.777+.22*h);
  c+=frost*vec3(.077,.123,.151)*smoothstep(.583,.811,seam0);
  c*=1.-.359*smoothstep(2.41,4.1,abs(over));
`;
const cargo=`
  vec2 a=world.xz-vec2(273.4,118.2);
  float salt=smoothstep(-7.61,8.92,-a.y+3.26*coarse-1.1*a.x);
  float wear=grit(a.yx*vec2(.786,1.819)+.301*coarse);
  float runner=abs(abs(a.x+.21*sin(.318*a.y))-1.381);
  float ribshadow=1.-smoothstep(.86,2.213,abs(a.y+.526*a.x-.76));
  vec3 grit0=rubbed(vec3(.284,.241,.185),a,false,1.);
  float roll=1.-smoothstep(.06,.301,runner+.116*wear);
  float foot=1.-smoothstep(1.825,4.221,abs(a.x));
  vec3 zone=mix(grit0,vec3(.641,.678,.663),salt*(.38+.418*wear));
  c=zone*(.69+.316*foot)*(.79+.23*h);
  c*=1.-.38*roll-.212*ribshadow;
  c+=vec3(.107,.09,.048)*roll*wear;
  ${strandSill}
`;
const gutter=`
  vec2 a=world.xz-vec2(254.,122.);
  float u=dot(a,vec2(.79,.61)),v=dot(a,vec2(.61,-.79));
  v+=.126*(length(vec2(u,3.61))-1.38);
  float band=grit(vec2(u*.671,v*2.641)+.47*coarse);
  vec2 joints=vec2(u+.16*v,v)*vec2(.628,.935);
  joints.x+=.441*floor(joints.y);
  vec2 lip=.5-abs(fract(joints)-.5);
  float shade=1.-smoothstep(.045,.68,abs(v-1.34));
  vec3 rock=rubbed(vec3(.241,.218,.17),a,false,.919);
  rock*=.713+.263*smoothstep(.011,.052,min(lip.x,lip.y));
  vec3 wet=mix(rock,vec3(.076,.169,.141),.44*band+.32*shade);
  c=wet*(.631+.369*h)+vec3(.016,.032,.039)*band;
  c+=vec3(.14,.153,.14)*smoothstep(.64,.871,band)*shade;
  c*=1.-.313*smoothstep(1.73,3.61,abs(v));
`;
const paints={AirlockToWharfTrestle:timberSlip,CrystalToAirlock:snowCut,KeelboneToAirlock:cargo,GillsToAirlock:gutter};
export function yardRoad(way,group,batch,light){
 const bed=batch(),hem=batch();
 yardBed(way,bed,hem);
 if(way.slug==='AirlockToWharfTrestle')bendingMould(way,hem);
 const trace=yardFinish(light);
 const insert='if(wick.w>.001)';
 if(trace.fragmentShader)trace.fragmentShader=trace.fragmentShader.replace(insert,'{'+paints[way.slug]+'}'+insert);
 const deck=bed.bake(trace);deck.name='ShipyardCourse';
 group.add(deck,hem.bake(yardFinish(light)));
}

export function shipway(way,batch,light){
 if(!cuts[way.slug])return null;
 const group=new Group();
 group.name=way.slug;
 yardRoad(way,group,batch,light);
 return group;
}
