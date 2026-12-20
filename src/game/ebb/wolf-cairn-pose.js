import {lowerMoves} from './cast.js';

const {min,max,cos,sin,PI}=Math;
const unit=t=>min(1,max(0,t));
const rise=t=>{t=unit(t);return t*t*(3-2*t);};
const blend=(a,b,t)=>a+(b-a)*t;

// Sole, heel and outer claws of the shipped WhiteWolf mesh. Solve only
// the leg's reach, never move the actor or rotate its aim to plant a foot.
const sole=[[.154,-.841,-.051],[.145,-.897,.036],[.13,-.919,.177],
 [.056,-.919,.487],[.218,-.919,.487]];
function plant(leg,sign,h,lift){
 leg.scale.y=1;
 leg.updateWorldMatrix(false,false);
 const m=leg.matrixWorld.elements;
 if(m[5]<=.01)return;
 let length=1.138;
 for(const [x,y,z] of sole)length=min(length,(m[13]-h+sign*x*m[1]+z*m[9]) / (-y*m[5]));
 leg.scale.y=length<1?max(.56,length):blend(length,1,lift);
}

export function poseWolf(e,root,g,t,walk,move,down,reduced){
 const a=e.attack,turn=e.pivot,body=g('Body'),head=g('Head'),tail=g('Tail');
 const spec=a&&lowerMoves[a.id],wind=a?.stage==='wind',live=a?.stage==='live',rest=a?.stage==='recover';
 const u=wind?unit(1-a.left/a.wind):live?unit(a.live/(a.duration||spec.release)):0;
 const hang=rest?1-rise(1-a.left/a.recovery):0;
 const soft=reduced?.64:1,side=e.flank>0?1:-1;
 const step=(!a&&!turn&&!down)?move:0;
 const breath=(reduced||a||down||turn)?0:sin(t*2.34+e.id);
 let h=.013*breath+.039*step*sin(2*walk),pitch=.021*breath,yaw=.063*step*sin(walk),bank=0;
 let neck=0,look=0,sweep=0,pull=0,fore=0,hind=0,fan=0,reach=0,jump=0,air=0,wristYaw=0;
 if(turn){
  const n=unit((turn.t-turn.hold)/turn.dur);
  const brace=sin(PI*min(1,turn.t/turn.hold));
  air=sin(PI*n);jump=turn.h*air;
  h-=.194*brace;pitch+=.093*brace-.173*air;bank=air*turn.side*.23;
  look=-turn.side*air*.39;pull=-turn.side*air*.61;
  fore=-.27*brace-.67*air;hind=.27*brace+.65*air;
 }else if(a?.id==='wolfOne'||a?.id==='wolfTwo'){
  const red=a.id==='wolfTwo';
  // First crouch leads with the chin. The return folds the haunches
  // and draws the tail straight behind the shoulders before uncoiling.
  const coil=wind?rise(u*1.34):live?1-rise(u*3.7):0;
  const fly=live?sin(PI*u):0;
  const stop=live?rise((u-.61)/.39):hang;
  jump=fly*(red?.364:.237)*soft*min(1,a.reach/3.2);air=fly;
  h-=coil*(red?.253:.199)+stop*.198;
  pitch+=(red?-.063:.188)*coil-.17*fly+.145*stop;
  neck=(red?.498:.197)*coil+.16*fly+.083*stop;
  fore=-.337*coil-.823*fly-.372*stop;hind=.306*coil+.544*fly-.278*stop;
  fan=.19*coil+.258*stop;
  sweep=(red?-.63:.292)*coil-.431*fly+.278*stop;
  pull=side*((red?.143:.48)*coil-.382*stop);
  if(rest&&a.reach<spec.reach){
   const brake=sin(PI*unit((a.recovery-a.left)/.324))*soft;
   neck-=.43*brake;look=-side*.39*brake;pull+=side*.395*brake;
  }
 }else if(a?.id==='wolfClaws'){
  // The arc first strikes on release. Drive the wrist across the aim
  // before the hit stop, then let it follow through on the far side.
  const release=wind?rise(1-a.left/.121):0;
  const draw=wind?rise(u*1.38)*(1-release):0;
  const slash=live?rise((u-.07)*1.26):hang;
  const cross=live?1-slash:release;
  yaw=side*(.535*draw-.264*cross/soft-.918*slash);
  bank=-side*.117*(draw-slash);look=-.62*yaw;
  h-=.08*cross+.115*slash;pitch+=.118*slash-.087*draw;
  reach=.731*draw+.51*cross+.31*slash;
  wristYaw=.258*draw-.103*cross-.398*slash;pull=-1.15*yaw;
 }else if(a?.id==='wolfHowl'){
  const lift=wind?rise(u*1.19):live?1:hang;
  const bark=live?sin(PI*u):0;
  pitch-=.185*lift;neck-=.684*lift+.216*bark;h-=.04*lift;
  fore=.115*lift;hind=.251*lift;fan=.172*lift;sweep=-.682*lift;
 }else if(down){
  h-=.297*down;pitch+=.136*down;neck=.333*down;
  bank=-side*.112*down;fan=.374*down;fore=-.477*down;hind=.403*down;
  pull=side*.679*down;sweep=-.727*down;
 }
 if(e.hp>0){
  const recoil=unit((e.recoil||0)/.219)*soft;
  root.rotation.x=-.066*recoil;root.rotation.z=-.086*recoil;
 }
 const deck=root.position.y;
 root.position.y+=jump;
 body.rotation.set(pitch,yaw*soft,bank*soft,'YXZ');
 body.position.y=1.005+h;body.scale.set(1,1,1);
 head.rotation.set(neck,look*soft,-.46*bank*soft,'YXZ');
 tail.rotation.set(sweep+.073*breath,pull*soft-.21*step*sin(walk),.157*pull,'YXZ');
 body.updateWorldMatrix(true,false);
 for(const [sign,id] of [[-1,'L'],[1,'R']]){
  const wrist=g('Arm'+id),hip=g('Leg'+id),beat=sin(walk)*step*sign;
  const swipe=sign===side?reach:0;
  wrist.rotation.set(fore-.42*beat-swipe,sign===side?sign*wristYaw:0,sign*fan,'YXZ');
  hip.rotation.set(hind+.36*beat,0,sign*fan*.64,'YXZ');
  const lift=unit(air*1.78),gait=cos(walk)*step*sign;
  plant(wrist,sign,deck+jump*.67,unit(lift+max(0,gait)+swipe*1.8));
  plant(hip,sign,deck+jump*.47,unit(lift+max(0,-gait)));
 }
 return true;
}

export function wolfSocket(e,m,place){
 const sign=e.flank>0?1:-1;
 const paw=m['WhiteWolfArm'+(sign>0?'R':'L')];
 if(e.attack?.id==='wolfClaws')return {
  heel:place(paw,sign*.14,-.756,.1),tip:place(paw,sign*.137,-.912,.489),accents:[]
 };
 const nose=m.WhiteWolfHead;
 return {heel:place(nose,0,-.087,.306),tip:place(nose,0,-.117,.922),accents:[]};
}
