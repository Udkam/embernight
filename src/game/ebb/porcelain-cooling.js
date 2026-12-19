import {carpentry,interp} from './festival-joinery.js';
import {masonry,thrown,vessel} from './porcelain-forms.js';
import {coolingCut,coolingRise,joinersRecess} from './porcelain-yard.js';
import {draftPhase,kilnDraftGate} from './kiln-spine.js';
import {kilnTrace} from './kiln-trace.js';
import {ebbEstuarySurface as water} from './depth.js';

const {cos,sin,min,max,ceil,hypot,PI}=Math;
const ease=u=>(u=min(1,max(0,u)),u*u*(3-2*u));
const lips=[coolingCut.slice(2,8),coolingCut.slice(8).toReversed()];

// Press the old scorched retaining course against both sides of the
// cut. On the cool side the end of the vault still owns every inch of
// floor. The high, broken ash band belongs to the unloading shore.
function cheek(b,row,side){
 const {face}=carpentry(b),stops=[];
 for(let i=1;i<row.length;i++){
  const a=row[i-1],z=row[i],n=ceil(hypot(a[0]-z[0],a[1]-z[1])/.514);
  for(let j=0;j<=n;j++){
   if(i>1&&!j)continue;
   const [x,y]=interp(a,z,j/n),h=coolingRise(y,x),dry=ease((y-49.32)/2.28);
   const tip=ease((61.08-y)/2.82);
   const scale=dry*tip;
   const cinder=.076*sin(x*4.23+y*2.04)+.031*cos(y*7.43);
   const head=min(.094,h+.052+scale*(.31-.655*h+.13*sin(y*1.636)+cinder));
   // This is the outside of the ramp. Keep the lip itself low. The
   // player's centre never has to climb the dark retaining stones.
   const u=side*min(1,dry+.094)*(.476+.096*sin(y*2.479));
   const at=(w,v)=>[x+u*w,v,y];
   stops.push([
    at(.11,water-.37),at(.054,water+.094),at(.044,water+.173),
    at(.018,h-.121),at(.009,h+.044),at(.214,head*.41+h*.59),
    at(.269,head-.057),at(.421,head),at(1.01,head-.048),
    at(1.34,head-.19),at(1.55,water-.32),
   ]);
  }
 }
 const hues=['242c2d','48605c','38514a','4d392d','76533a',
  '6e4131','9f673b','b78b57','765032','4b392c'];
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],z=stops[i];
  for(let k=0;k<hues.length;k++)
   face([a[k],z[k],z[k+1],a[k+1]],hues[k],0,.879+.071*sin(i*1.74+k*.264));
 }
}

// A full-width rake from the cold vault: coarse transverse push marks
// become finer, warmer lines as the clay cools on the landing. None of
// these are present above open water before the crown wheel turns.
function rakeBed(b){
 const {face}=carpentry(b);
 const edgeAt=(row,y)=>{
  const i=row.findIndex(p=>p[1]>=y);
  if(i<=0)return row[i<0?row.length-1:0][0];
  const a=row[i-1],v=row[i];
  return interp(a,v,(y-a[1])/(v[1]-a[1]))[0];
 };
 const press=(t,y,h=.014)=>{
  const l=edgeAt(lips[1],y),r=edgeAt(lips[0],y),x=l+t*(r-l);
  return [x,coolingRise(y,x)+h,y];
 };
 for(const row of lips)for(let i=1;i<row.length;i++){
  const a=row[i-1],z=row[i],n=ceil((z[1]-a[1])/.24);
  const stone=(j,t)=>{
   const [u,y]=interp(a,z,j/n),x=u+(row===lips[0]?-1:1)*t;
   return [x,coolingRise(y,x)+.009,y];
  };
  for(let j=0;j<n;j++){
   face([stone(j,.004),stone(j,.179),stone(j+1,.179),stone(j+1,.004)],'64402d');
   face([stone(j,.179),stone(j,.218),stone(j+1,.218),stone(j+1,.179)],'a57a4a');
  }
 }
 for(let j=0;j<27;j++){
  const y=49.33+j*.428+.09*sin(j*3.82),warm=y>55.12;
  const t=.052+.031*cos(5*j),offset=.199*sin(j*2.397);
  const arc=(a,v)=>press(.145+.702*a+offset*.507,
   y+.086*sin(a*PI)+.07*cos(j*.634)*a+v*t*sin(PI*a));
  for(let k=0;k<6;k++){
   const a=k/6,v=(k+1)/6;
   face([arc(a,0),arc(a,1),arc(v,1),arc(v,0)],warm?'756047':'4b4741');
  }
 }
}

const gateX=395.282,gateY=49.938;
function rakeGate(b){
 const {face,beam}=carpentry(b);
 // A pressure leaf withdraws down into the flooded part, so neither
 // the crown nor a tall frame hides the cold bowl directly behind it.
 for(let i=0;i<7;i++){
  const x=(i-3)*.307;
  beam([x,-.463,0],[x,1.511+.037*cos(i*1.432),0],.301,.146,i%2?'5c3828':'74422c');
 }
 for(const h of [.151,1.29])beam([-1.12,h,-.014],[1.12,h,-.014],.249,.207,'433428');
 beam([-1.12,1.531,0],[1.12,1.531,0],.218,.103,'a77542');
 for(const sign of [-1,1]){
  const at=(a,r)=>[sign*r*cos(a),.724+r*sin(a),.124];
  for(let i=0;i<16;i++){
   const a=(i-8)*.141,u=a+.141;
   face([at(a,.263),at(u,.263),at(u,.411),at(a,.411)],'cf9852');
  }
 }
}

// This is a bench-sized repair mould for the blue dish at the end of
// the yard. No duplicate of the collectible ear or of the hand-in stand.
// The two nested jaws are permanently closed once the player has mended
// the original bowl on the Shardgate stand.
const bedX=419.11,bedZ=66.472;
function repairBed(b){
 const {beam}=carpentry(b);
 masonry(b,joinersRecess,[[-1.47],[-.081,'37413c'],[.112,'443329'],[.224,'79523c'],
  [.49,'533527'],[.627,'855539'],[.764,'462f25'],[.809,'946643']]);
 for(const step of [-1,1]){
  const a=bedX+step*3.21,z=bedZ+step*.16;
  beam([a,.949,z-.674],[a,.949,z+.674],.224,.281,'473b31');
  for(const v of [-1,1])
   beam([a,.987,z+.572*v],[a-step*.869,1.378,z+1.224*v],.191,.158,'87623f');
 }
 // A stopped brush and a low lacquer cup stay on the unused wedge of
 // the board. Neither is a destination, lamp or large upright tool.
 vessel(b,414.783,.816,66.963,.379);
 thrown(b,(u,h,v)=>[414.783+u,h,66.963+v],[[.937,.231],[1.013,.276,'49281f']],16);
 beam([414.846,.997,66.909],[415.668,1.226,66.455],.055,.058,'ddb57c');
 beam([414.828,.993,66.91],[415.026,1.045,66.828],.084,.071,'543831');
}

const seam=y=>.103*sin(y*3.82)+.087*sin(y*9.07)-.067*y;
const clayLevels=[[.812,.446],[.868,.46,'334351'],[.904,.476,'96864f'],
 [1.081,.729,'3d6372'],[1.327,.941,'557d82'],[1.394,.987,'325265'],
 [1.477,.997,'bcac76'],[1.507,.966,'d3d5bb'],[1.449,.934,'617c82'],
 [1.353,.873,'345874'],[1.301,.844,'c2c498'],[1.244,.798,'356075'],
 [1.097,.643,'a0b9b1'],[1.063,.579,'627e8c'],[1.048,.541,'b8c9b6']];
function halfMould(b,side){
 const {face}=carpentry(b),count=32;
 const p=(i,j)=>{
  const a=(i/count-.5)*PI,[h,r]=clayLevels[j],z=1.698*r*sin(a);
  return [seam(z)+side*(.028+2.968*r*cos(a)),h,z];
 };
 for(let j=1;j<clayLevels.length;j++){
  for(let k=0;k<count;k++){
   face([p(k,j-1),p(k+1,j-1),p(k+1,j),p(k,j)],clayLevels[j][2],0,
    .901+.083*sin(k*.76+j*.096));
  }
 }
 const last=clayLevels.length-1;
 for(let k=0;k<count;k++){
  const a=p(k,last),v=p(k+1,last);
  const notch=q=>[seam(q[2])+side*.028,q[1],q[2]];
  face([a,v,notch(v),notch(a)],'adc0b4');
  face([notch(a),notch(v),[notch(v)[0],.827,v[2]],[notch(a)[0],.827,a[2]]],'7d553f');
 }
 for(const k of [0,count]){
  for(let j=1;j<clayLevels.length;j++){
   const a=p(k,j-1),z=p(k,j);
   face([a,z,[z[0]+side*.121,z[1]-.101,z[2]],[a[0]+side*.121,a[1]-.101,a[2]]],
    '957156');
  }
 }
}
function joinGold(b){
 const {face}=carpentry(b);
 const join=(a,z)=>{
  const stop=([h,r],offset)=>[seam(r)+offset,h+.014,r];
  face([stop(a,-.057),stop(z,-.057),stop(z,.057),stop(a,.057)],'dba952',.087);
 };
 const n=32,t=1.698*clayLevels.at(-1)[1];
 for(let i=0;i<n;i++)join([1.048,t*(2*i/n-1)],[1.048,t*(2*(i+1)/n-1)]);
 for(const k of [-1,1])for(let j=7;j<clayLevels.length;j++){
  const [h,r]=clayLevels[j-1],[u,v]=clayLevels[j];
  join([h,k*1.698*r],[u,k*1.698*v]);
 }
}

export function mountUnloading(make){
 make('ScorchedBanks',b=>lips.forEach((row,i)=>cheek(b,row,i?-1:1)));
 const ash=make('SetterScuffs',rakeBed,false);
 const leaf=make('ColdKilnGate',rakeGate);
 leaf.position.set(gateX,coolingRise(gateY,gateX),gateY);
 make('RepairBed',repairBed);
 const moulds=[-1,1].map(k=>make(k<0?'MouldWest':'MouldEast',b=>halfMould(b,k)));
 const gold=make('JoinedMould',joinGold);
 gold.position.set(bedX,0,bedZ);
 return (s,t,still)=>{
  const open=!!(s.p.openRoutes&kilnDraftGate);
  const phase=open?1:!still&&s.tide?.arc?ease(draftPhase(s)/.81):0;
  leaf.position.y=coolingRise(gateY,gateX)-1.88*phase;
  leaf.visible=!open;
  ash.visible=open;
  gold.visible=kilnTrace(s)==='fitted'&&s.cut?.name!=='kilnJoin';
  const gap=gold.visible?0:.197;
  moulds[0].position.set(bedX-gap,0,bedZ);
  moulds[1].position.set(bedX+gap,0,bedZ);
  return [];
 };
}
