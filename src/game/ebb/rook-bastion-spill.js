import {carpentry,interp} from './festival-joinery.js';
import {casing} from './mill-hull.js';
import {ebbEstuarySurface} from './depth.js';
import {rookKey} from './rook-yard.js';
import {rookMetal} from './rook-bastion-bronze.js';
import {mountDrain} from './rook-bastion-drain.js';
import {mountRookArch} from './rook-bastion-arch.js';

const {cos,sin,PI}=Math;
const oak='65442b',dark='37291f',iron='283635',brass='ae7841',edge='ce9c54';
const wheel=[215.88,1.951,58.44],yaw=.968,drum=[214.61,1.586,79.38];
const axle=([x,y,z],a)=>(u,h,v)=>[x+cos(a)*u+sin(a)*v,y+h,z-sin(a)*u+cos(a)*v];
const spoke=(r,a,z)=>[r*cos(a),r*sin(a),z];

// The rim is open between spokes. Only the scoops, never a solid
// painted disc, interrupt the view down to the wet masonry.
function hoop(face,inner,outer,lo,hi,n,skin,cheek){
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,z=2*PI*(i+1)/n;
  const band=(r,s,h,k,c)=>face([spoke(r,a,h),spoke(r,z,h),spoke(s,z,k),spoke(s,a,k)],
   c,0,.927+.073*cos(i*5));
  band(inner,inner,lo,hi,dark);
  band(outer,outer,lo,hi,skin);
  band(inner,outer,lo,lo,oak);
  band(inner,outer,hi,hi,cheek);
 }
}

function paddleWheel(b){
 const {beam,face,lathe}=carpentry(b);
 const n=14;
 for(const k of [-1,1]){
  const z=.424*k;
  hoop(face,2.636,2.977,z-.085,z+.085,2*n,iron,oak);
  hoop(face,2.883,2.927,z-.102,z+.102,2*n,brass,edge);
  for(let i=0;i<n;i++){
   const a=i*2*PI/n;
   beam(spoke(.31,a-.19*k,z),spoke(2.762,a,z),.195,.177,i%2?dark:'83542e');
   if(k>0)beam(spoke(2.684,a,z+.078),spoke(2.684,a,z+.131),.11,.097,brass);
  }
 }
 for(let i=0;i<n;i++){
  const a=i*2*PI/n;
  const blade=(r,t,z)=>spoke(r,a+t,z);
  const plank=(r,s,t,u,c)=>face([blade(r,t,-.548),blade(s,u,-.548),
   blade(s,u,.548),blade(r,t,.548)],c);
  plank(2.745,3.497,-.034,.089,i%3?'714d33':'563b29');
  plank(3.497,3.367,.089,.165,'956237');
  plank(3.367,3.32,.165,.169,'b08246');
  for(const z of [-.548,.548])
   face([blade(2.763,-.046,z),blade(3.497,.089,z),blade(3.367,.165,z),
    blade(2.89,.071,z)],i%2?'67472c':'513b2c');
 }
 lathe((u,h,v)=>[u,v,h],[[-.68,.56],[.66,.56,'79512f'],[.71,.51,brass]],14);
}

function wheelFrame(b,outline){
 const {beam,face,lathe}=carpentry(b);
 for(const [i,[x,z]] of outline.entries()){
  const [a,v]=outline[(i+1)%outline.length];
  for(const [lo,hi,c] of [[-1.75,-.7,'204649'],[-.7,-.17,'283839'],[-.17,.051,oak]])
   face([[x,lo,z],[x,hi,z],[a,hi,v],[a,lo,v]],c);
  beam([x,.037,z],[a,.037,v],.205,.187,'88613b');
 }
 const at=axle(wheel,yaw);
 for(const sign of [-1,1]){
  const v=sign*.827;
  const high=at(0,.03,v);
  for(const a of [-1,1]){
   const foot=at(a*1.327,-2.59,v);
   beam(foot,high,.302,.318,oak);
   beam(at(a*.76,-1.16,v),at(a*.55,-.92,v),.359,.332,brass);
  }
  beam(at(-.872,-1.31,v),at(.872,-1.31,v),.29,.24,dark);
  beam(at(-.56,.25,v),at(.56,.25,v),.32,.24,'92633a');
 }
 lathe((u,h,v)=>at(u,v,h),[[-1.142,.226],[.98,.226,iron],[1.004,.296,brass],
  [1.13,.279,'725331'],[1.214,.137,edge]],8);
 // A stone head-gate on the high end of the well feeds just one wheel.
 for(const x of [215.86,219.28]){
  beam([x,-1.81,54.23],[x,1.33,54.23],.567,.568,'424036');
  beam([x,.823,54.25],[x,1.073,54.25],.651,.645,brass);
 }
 beam([215.5,1.36,54.24],[219.57,1.36,54.24],.773,.372,oak);
 beam([216.06,-.057,54.26],[219.15,-.057,54.26],.33,1.91,dark);
 for(const x of [216.29,218.85])beam([x,.92,54.47],[x,-.98,54.47],.19,.153,'966b37');
}

function water(b){
 const {face}=carpentry(b);
 // Two short broken wakes live on the water, well below the walking lip.
 for(const [x,y] of [[213.93,61.02],[216.46,59.96],[214.65,61.52],[215.34,62.12]]){
  const at=(k,m)=>[x+.175*sin(k*3.6)+m,.039+ebbEstuarySurface+.056*k,y+k*.79];
  for(let i=0;i<5;i++){
   const a=i/5,c=(i+1)/5;
   face([at(a,0),at(c,0),at(c,.164*sin(c*PI)),at(a,.164*sin(a*PI))],
    i===1?'b0bf98':'689e91',.068);
  }
 }
}

function windlass(b){
 const {beam,face,lathe}=carpentry(b);
 lathe((u,h,v)=>[u,v,h],[[-2.27,.306],[-1.881,.306,iron],[-1.84,1.21,dark],
  [-1.562,1.21,oak],[-1.51,.91,brass],[1.553,.91,['65412e','765038']],
  [1.59,1.285,dark],[1.81,1.285,brass],[1.9,1.172,oak],[1.912,.377,'583923'],
  [2.616,.327,'784d2b'],[2.679,.23,edge]],16);
 for(let i=0;i<112;i++){
  const p=k=>spoke(.959,k*PI/7,-1.448+2.669*k/112);
  beam(p(i),p(i+1),.224,.22,i%14<5?'9a7848':'785332');
 }
 hoop(face,1.026,1.19,1.899,1.946,24,'493121','b08440');
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  beam(spoke(.387,a,1.938),spoke(1.042,a,1.938),.105,.148,'936238');
  beam(spoke(1.212,a,1.609),spoke(1.456,a+.031,1.609),.243,.33,'503d2d');
 }
}

function drumFrame(b,outline){
 const {beam}=carpentry(b),at=axle(drum,0);
 casing(b,outline,[[-1.76],[-.51,'243c3d'],[.17,'41352b'],[.262,'654730']]);
 // The eastern rebate receives the original moving turtle's lid.
 // Nothing new stands on its hinge or projects into the west passage.
 for(const z of [-2.053,2.254]){
  beam(at(-1.516,-1.198,z),at(1.828,-1.198,z),.518,.259,dark);
  for(const k of [-1,1])beam(at(k*1.27,-1.22,z),at(k*.124,.124,z),.369,.334,oak);
  beam(at(-.535,.248,z),at(.535,.248,z),.403,.266,'8d643e');
  for(const k of [-1,1])beam(at(k*.335,.178,z),at(k*.335,.451,z),.118,.12,brass);
 }
 for(const x of [212.41,216.57]){
  beam([x,.48,76.58],[x,.48,x>216?77.31:81.03],.573,.452,'64432c');
  beam([x,.801,76.65],[x,.801,77.17],.364,.212,brass);
 }
 beam([212.48,.494,80.89],[213.98,.494,82.38],.521,.352,oak);
 beam(at(1.58,-.802,-.19),at(1.58,.61,.94),.27,.37,'7b5837');
 beam(at(1.58,.61,.94),at(1.066,.865,1.659),.187,.186,brass);
 beam(at(1.459,.94,1.034),at(1.699,.94,1.034),.299,.369,'d48a3e',.43);
 beam(at(1.409,1.159,1.034),at(1.749,1.159,1.034),.397,.085,dark);
}

function oiledDeck(b){
 const {face}=carpentry(b);
 const a=[214.61,.006,63.37],z=[214.61,.006,76.27];
 for(let i=0;i<9;i++){
  const at=(k,t)=>{const p=interp(a,z,(i+t)/9);p[0]+=k;return p;};
  for(const [l,r,c] of [[-.799,-.688,'443c31'],[-.688,-.413,'382f27'],
   [-.413,.413,i%3?'342c24':'393128'],[.413,.688,'382f27'],[.688,.799,'443c31']])
   face([at(l,.012),at(r,.012),at(r,.988),at(l,.988)],c);
 }
}

export function mountRookSpill(make,spillWell,soundBox,light){
 // Keep the mill's exact cutaway and live hero position. Allocate one
 // private finish inside the existing lazy cell, never in its draw loop.
 let warm;
 const fit=(name,build,raised=true)=>{
  const piece=make(name,build,raised);
  if(raised){
   if(!warm){
    warm=light.material();
    warm.fragmentShader=piece.material.fragmentShader;
    warm.uniforms.millFoot=piece.material.uniforms.millFoot;
    rookMetal(warm);
   }
   piece.material=warm;
  }
  return piece;
 };
 fit('RookSluiceSeat',b=>{wheelFrame(b,spillWell);drumFrame(b,soundBox);});
 fit('RookOiledDeck',oiledDeck);
 const shaft=mountRookArch(fit);
 const rotor=fit('RookScoopWheel',paddleWheel),winch=fit('RookCableDrum',windlass);
 const wake=fit('RookScoopWake',water,false);
 const tread=mountDrain(fit);
 rotor.position.set(...wheel);rotor.rotation.order='YXZ';rotor.rotation.y=yaw;
 winch.position.set(...drum);
 const lamps=[{x:216.19,y:80.41,z:2.566,w:1.344},{x:216.79,y:59.14,z:2.59,w:.897}];
 return (p,t,vent,still,s)=>{
  const won=s.tide?.ledger?.[rookKey]==='won';
  const a=won?.364:still?.143:t*.303;
  rotor.rotation.z=a;
  winch.rotation.z=-a*14/12;
  shaft(winch.rotation.z);
  wake.visible=!won;
  wake.position.z=won||still?0:.184*sin(a*14);
  tread(p,still);
  return lamps;
 };
}
