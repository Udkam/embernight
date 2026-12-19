import {carpentry,frame} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';
import {forebay} from './mill-yard.js';
import {scaleFoot} from './counter-scale.js';

const {sin,cos,max,min,PI}=Math;
const oak='352f2a',pine='52432f',bronze='c18d47',iron='283632';
const clamp=x=>min(1,max(0,x));
const pivot=[269.92,4.34,29.11],reach=4.29,shortArm=3.53,fall=2.9;

// Move the long end and the load as a pendulous pair. On stopping the
// pump the full bucket is held clear of the berth by the counterweight.
export function dipCycle(t,vent,still){
 const beat=vent?PI*.25:still?PI*.1:(t*.928)%(2*PI);
 // The entire rim has to pass below the water before the scoop lifts.
 const tilt=vent?.383:.022-.377*cos(beat);
 const hang=[reach*cos(tilt),reach*sin(tilt)-fall,0];
 const weight=[-shortArm*cos(tilt),-shortArm*sin(tilt),0];
 const roll=vent||still?0:-.66*clamp((beat-1.88)*2)*clamp((3.76-beat)*1.8);
 const pour=clamp((-roll-.134)*3.1)*clamp((3.336-beat)*2.6);
 const fill=vent?0:clamp((3.336-beat)*.779)+clamp((beat-5.84)*2.77);
 // Rotate the real lip around its suspension point. A vertical jet
 // started at the hook or at the base misses the moving bucket.
 const spout=[pivot[0]+hang[0]+.997*cos(roll)+1.28*sin(roll),
  pivot[1]+hang[1]+.997*sin(roll)-1.28*cos(roll),pivot[2]];
 return {tilt,hang,weight,roll,pour,fill,spout,drop:spout[1]-ebbEstuarySurface};
}

// A flush pull-rod connects the existing combat scale to the water jack.
// The bronze shoe travels between its keepers, clear of the lever on the
// opposite side of the scale. It never raises a collision over the deck.
const hinge={x:263.87,y:27.91};
const thrust=Math.atan2(hinge.y-scaleFoot.y,hinge.x-scaleFoot.x);
const bed=frame(scaleFoot.x,0,scaleFoot.y,thrust);
const span=Math.hypot(hinge.x-scaleFoot.x,hinge.y-scaleFoot.y);
function scaleBed(b){
 const {face}=carpentry(b);
 const plate=(x,z,w,u,h,c)=>{
  face([bed(x,h,-w),bed(z,h,-u),bed(z,h,u),bed(x,h,w)],c);
 };
 // The hand-scale sits on a low cast shoe, clear of its north lever.
 const sole=[[-1.13,-.23],[-.902,-.637],[.322,-.74],[1.21,-.43],[1.38,-.25],
  [1.13,.427],[.18,.762],[-.96,.599]];
 for(const [s,h,c] of [[1,.002,'2b2821'],[.937,.006,'7c673e'],[.86,.011,'41473b']])
  face(sole.map(([x,y])=>bed(s*x,h,s*y)),c);
 plate(1.17,span,.443,.628,.003,'2a2721');
 plate(1.17,span,.392,.513,.007,'635031');
 plate(.946,span,.258,.287,.014,'232923');
 for(const i of [1.33,span-.611]){
  plate(i,i+.277,.468,.452,.033,'926d38');
  plate(i+.103,i+.154,.457,.45,.044,'b08c4a');
 }
}

function rod(b){
 const {face}=carpentry(b);
 const top=(k,h)=>[[0,h,-k],[span-1.161,h,-k],[span-1.161,h,k],[0,h,k]];
 face(top(.154,.021),'876331');
 face(top(.068,.024),'b79257');
}

export function hoistBed(b){
 const {beam,face}=carpentry(b);
 const [x,h,y]=pivot;
 // The yoke is supported on two opposed timber triangles braced from
 // below the waterline. The immersed tips are part of the same mesh.
 for(const sign of [-1,1]){
  const at=frame(x,h,y+sign*.84);
  for(const k of [-1,1]){
   const leg=(t,w=0)=>at(k*(1-t)*2.19,-6.48+6.52*t,w);
   beam(leg(0),leg(.23),.54,.64,'202b29');
   beam(leg(.23),leg(.38),.54,.64,'323c35');
   beam(leg(.38),leg(.928),.54,.64,oak);
   beam(leg(.378,sign*.263),leg(.929,sign*.263),.061,.331,pine);
   beam(leg(.928),leg(1),.61,.72,'866038');
   beam(at(k*2.19,-6.21,0),at(k*2.19,-6.21,sign*2.99),.59,.61,iron);
  }
  beam(at(-1.61,-4.48,0),at(1.61,-4.48,0),.37,.46,'3d352c');
 }
 beam([x,h,y-1.25],[x,h,y+1.25],.54,.54,bronze);
 for(let i=0;i<forebay.length;i++){
  const a=forebay[i],z=forebay[(i+1)%forebay.length];
  const p=(q,l)=>[q[0],l,q[1]];
  for(const [lo,hi,c] of [[-1.61,-1.19,'243533'],[-1.19,-1.06,'5b8270'],[-1.06,-.75,'364c41'],
   [-.75,-.35,'39342e'],[-.35,.04,'5c4937']]){
   face([p(a,lo),p(z,lo),p(z,hi),p(a,hi)],c);
  }
  beam(p(a,.006),p(z,.006),.29,.121,'705438');
 }
}

function walkingBeam(b){
 const {beam}=carpentry(b);
 beam([-4.31,0,0],[4.72,0,0],.714,.56,oak);
 for(const side of [-1,1]){
  const z=side*.368;
  beam([-4.23,.074,z],[4.51,.074,z],.081,.224,pine);
  beam([-4.24,-.169,z],[4.71,-.169,z],.054,.061,bronze);
  for(const x of [-3.53,4.29])beam([0,1.37,z],[x,.23,z],.093,.114,'a58650');
  beam([0,.06,z],[0,1.37,z],.14,.18,pine);
 }
 for(const x of [-3.53,.02,4.29]){
  beam([x,-.32,0],[x,.32,0],.26,1.14,bronze);
 }
}

// One cast weight, not three fixed blocks. It swings under the short
// end of the jack, keeping the damp registration slip upright. The old
// name mark is cut into its board. A previous immersion has darkened
// the foot of both the board and its metal surround.
function scaleWeight(b){
 const {face,beam}=carpentry(b);
 const octagon=[[-.71,-1],[.71,-1],[1,-.66],[1,.66],[.71,1],[-.71,1],[-1,.66],[-1,-.66]];
 const form=(h,w,z)=>octagon.map(([x,y])=>[x*w,h,z*y]);
 let rim=form(-.63,.44,.31);
 for(const [h,w,d,ink] of [[-1.31,1.03,.76,'9e773a'],[-1.39,1.07,.79,'e7bd6f'],
  [-1.51,1.04,.76,'856138'],[-2.92,1.08,.77,'745938'],[-3.73,1.19,.82,'816941'],
  [-3.88,1.24,.84,'b28443'],[-4.06,1.24,.84,'5a5739'],[-4.14,1.208,.831,'517565'],
  [-4.46,1.13,.79,'2d433e']]){
  const lip=form(h,w,d);
  for(let j=0;j<8;j++){
   const k=(j+1)%8;
   face([rim[j],rim[k],lip[k],lip[j]],ink,0,[.72,.81,.67,1.07,1,.84,.65,.79][j]);
  }
  rim=lip;
 }
 face(rim,'252d2b');
 for(const side of [-1,1]){
  beam([0,0,side*.46],[0,-1.023,side*.364],.182,.25,'775532');
  beam([0,-.023,side*.49],[0,-.023,side*.66],.27,.27,'cf9f58');
 }
 const tag=(x,h,d=.85)=>[x,h,d];
 beam(tag(0,-1.19,.825),tag(0,-4.29,.825),1.054,.117,'3a3128');
 face([tag(-.413,-1.32,.891),tag(.413,-1.32,.891),tag(.413,-3.67,.891),tag(-.413,-3.67,.891)],'d9b675');
 face([tag(-.413,-3.67,.891),tag(.413,-3.67,.891),tag(.413,-4.08,.891),tag(-.413,-4.18,.891)],'9f8653');
 face([tag(-.41,-4.18,.891),tag(.41,-4.08,.891),tag(.41,-4.24,.891),tag(-.41,-4.24,.891)],'466054');
 // A single brush-written 名, with a tapered point at the exit of the sweep.
 const stroke=(x,h,u,v,w=.094)=>{
  const ax=v-h,ay=x-u,k=w/Math.hypot(ax,ay);
  face([tag(x-ax*k,h-ay*k,.906),tag(x+ax*k,h+ay*k,.906),
   tag(u+ax*k*.47,v+ay*k*.47,.906),tag(u-ax*k*.47,v-ay*k*.47,.906)],'2c2a20');
 };
 stroke(-.079,-1.87,-.342,-2.31,.08);
 stroke(-.136,-2.065,.307,-2.065,.081);
 stroke(.261,-2.054,.069,-2.49,.08);stroke(.079,-2.486,-.342,-2.818,.08);
 stroke(-.181,-2.283,.023,-2.52,.071);
 stroke(-.158,-2.747,-.158,-3.341,.072);stroke(-.154,-2.746,.268,-2.746,.071);
 stroke(.26,-2.732,.26,-3.315,.077);stroke(-.162,-3.233,.26,-3.233,.07);
}

function hangingChain(b){
 const {beam}=carpentry(b);
 for(const d of [-1,1]){
  beam([0,fall,d*.46],[0,0,d*.29],.078,.089,'be9254');
 }
 beam([0,0,-.42],[0,0,.42],.14,.14,bronze);
}

function scoop(b){
 const {beam,lathe}=carpentry(b);
 lathe(frame(0,0,0),[[-2.19,.57],[-2.06,.84,bronze],[-1.41,.968,['725630','634628']],
  [-1.28,.997,bronze],[-1.22,.906,'deb764'],[-1.32,.841,'49391f'],[-1.43,.834,'33433a'],
  [-2.071,.592,'242c27']],14,0);
 for(const k of [-1,1])beam([0,0,k*.29],[0,-1.36,k*.932],.096,.103,'4d362e');
}

function carriedWater(b){
 const {face}=carpentry(b);
 const ring=Array.from({length:18},(_,k)=>[cos(k*PI/9),0,sin(k*PI/9)]);
 face(ring,'548077',.085);
}

// A horizontal water surface cuts the tapered interior in an ellipse.
// Bound its narrow end by the actual base, even at the tip of the pour.
// Leave a little clearance inside the fourteen-sided wooden staves.
function levelWater(load,cup,q){
 load.visible=q.fill>.03;
 if(!load.visible)return;
 const c=cos(q.roll),s=sin(q.roll),base=-2.068,lip=-1.32;
 const low=.532*s+c*base,high=min(.79*s+c*lip-.016,q.spout[1]-cup.position.y+.003);
 const y=low+(high-low)*q.fill;
 const pitch=(.79-.532)/(lip-base);
 const k=-s*pitch/c,d=1-k*k,r=(.532+pitch*(y/c-base))/d;
 const left=max((k-1)*r,s<-.0001?(y-c*base)/s:-1);
 const right=min((k+1)*r,s<-.0001?(y-c*lip)/s:1);
 const mid=(left+right)*.5,width=(right-left)*.5;
 load.position.set(cup.position.x+(mid-y*s)/c,cup.position.y+y,cup.position.z);
 load.scale.set(width/c,1,width*Math.sqrt(d));
}

// A closed jet has width when the arm is seen nearly edge-on. The
// raised rim and the water level meet at the same transformed vertex.
function fallingWater(b){
 const {face}=carpentry(b);
 const at=(t,k)=>{
  const r=.087-.045*sin(t*PI)+.055*t*t;
  return [.61*t+r*cos(k*PI/4),-t*t,r*sin(k*PI/4)];
 };
 for(let k=0;k<8;k++){
  for(let i=0;i<10;i++){
   const t=i/10,z=(i+1)/10;
   face([at(t,k),at(t,k+1),at(z,k+1),at(z,k)],
    k===2?'cfd6ab':k<4?'78a89a':'3f776b',.119,.885+.07*sin(i*.67+k));
  }
 }
}

export function dippingJack(make){
 make('IntakeYoke',hoistBed);
 make('ScaleBed',scaleBed,false);
 const bar=make('WeightPushrod',rod,false);
 bar.rotation.y=-thrust;
 const beam=make('Shadoof',walkingBeam),cup=make('Scoop',scoop);
 const weight=make('RegisterWeight',scaleWeight),chain=make('Suspension',hangingChain);
 const drip=make('SpillThread',fallingWater),load=make('ScoopWater',carriedWater);
 beam.position.set(...pivot);
 return (t,open,still)=>{
  const q=dipCycle(t,open,still);
  beam.rotation.z=q.tilt;
  bar.position.set(...bed(.97+.348*sin(q.tilt),0,0));
  cup.position.set(...pivot.map((x,i)=>x+q.hang[i]));
  chain.position.copy(cup.position);
  weight.position.set(...pivot.map((x,i)=>x+q.weight[i]));
  cup.rotation.z=q.roll;
  drip.position.set(...q.spout);
  drip.scale.set(q.pour,max(.001,q.drop),q.pour);drip.visible=q.pour>.01&&q.drop>0;
  levelWater(load,cup,q);
 };
}
