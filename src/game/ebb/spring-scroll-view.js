import {sealTime} from './spring-scroll-space.js';
import {springDistance} from './spring-lens.js';
import {scrollBed} from './spring-scroll-terrain.js';

const {min,max,cos,sin,hypot}=Math;
const ease=u=>(u=min(1,max(0,u)),u*u*(3-2*u));
const blend=(a,b,k)=>a+(b-a)*k;

// At the low point of a voluntary look the lens faces due north.
// Find the steepest ground ray from the toes to the boom. Each row has
// just two possible extrema, at the grid line and the NW-SE diagonal.
// The 33 shared knots stay fixed until we walk onto a different square.
const banks=new WeakMap();
function slopeBehind(sheet,height){
  const {state,x,z}=sheet;
  if(!state)return 0;
  const {seed}=state;
  const a=Math.floor(x),b=Math.floor(z),u=x-a;
  let row=banks.get(state);
  if(!row||row.seed!==seed||row.a!==a||row.b!==b){
    const knots=row?.knots||new Float64Array(33);
    knots[0]=scrollBed(seed,a,b).floor;
    for(let j=1;j<=16;j++){
      knots[j*2-1]=scrollBed(seed,a+1,b+j).floor;
      knots[j*2]=scrollBed(seed,a,b+j).floor;
    }
    banks.set(state,row={seed,a,b,knots});
  }
  const {knots:k}=row;
  let rise=0;
  for(let j=1;j<=16;j++){
    const d=b+j-z,diagonal=d+u-1;
    const right=k[j*2-1];
    if(diagonal>0)rise=max(rise,(blend(k[j*2-2],right,u)-height-.042)/diagonal);
    rise=max(rise,(blend(k[j*2],right,u)-height-.042)/d);
  }
  return rise;
}

// One fixed elevation, heading and field of view for the entire path
// between the two feathers. In reduced motion the only movement inside
// the bend is the player's own. Use the unbroken ridge as the reference
// so opening the passage and the bird's departure cannot cut the shot.
function quietPass(sheet,p,ratio,radius,arrive){
  const {perch,length,r}=sheet.pass;
  const arc=length*.5+r+2.02;
  const blendIn=arrive*(1-ease((radius-arc)/(18.85-arc)));
  const span=15.35+.64*(arc-6)+.24*perch.y;
  const depth=perch.z-sheet.z;
  const floor=p.floor||0;
  const peak=ease((perch.y-3.4)/4.8);
  return {
    x:p.x+.29*(perch.x-sheet.x)*blendIn,
    y:.675+floor+.42*(perch.y+2.5-floor)*blendIn,
    z:p.y-1.05+(.43*(depth+1.431)+.62)*blendIn,
    w:max(23.65,ratio*blend(13.64,span,blendIn)),
    phi:blend(.571,1.14+.19*peak,blendIn),
    theta:0,vista:0,opening:0,
  };
}

// A high roost can also lie beyond the walker. Measure its projected
// height on the resting lens, before the yaw and zoom of the takeoff.
// The crown is a fixed mark on the cliff, so individual beats of a wing
// cannot pump the frame. The ordinary low shoulders need no adjustment.
function perchMargin(sheet,p,ratio,farBank,followUp,rest,radius){
  const pass=sheet.pass,ledge=pass.perch||pass.bird;
  const base=pass.bird?.base??pass.perch?.y;
  if(!ledge||!Number.isFinite(base))return 0;
  const high=base-(p.floor||0);
  const front=1-farBank;
  const {phi,theta,lead}=rest;
  // Foot lead and the desktop framing offset from theatre.frameFor.
  const along=(ledge.x-sheet.x)*sin(theta)+(ledge.z-sheet.z+1.05+.381-.67*farBank-lead)*cos(theta);
  const rise=high+3.3-.675-(1.48-1.27*farBank);
  const h=max(23.65/ratio,13.64)+.92;
  const vista=.46+.217*front-.22*farBank;
  const scale=1-vista*(rise*sin(phi)+along*cos(phi))/springDistance({h,vista});
  const above=rise*cos(phi)-along*sin(phi)-.337*h*scale;
  // On the uphill side the downward view opens out into the valley.
  // Reserve more height before the second upstroke, even on a short ridge.
  // Rounding the far tip can put a high roost another three metres
  // above the usual framing allowance. Ease out again by distance,
  // never by the instant the second footprint opens the gap.
  return min(6+3*ease((radius-5.9)/2.35),max(0,above,followUp*(high-3.85)));
}

// An opening view down the unpainted river, a travelling shot, and one
// continuous approach to the seal. The existing combat camera owns duels.
export function scrollLook(sheet,p,t,ratio,reduced,stance=null){
  const age=t-sheet.sign,d=hypot(sheet.x,sheet.z-8);
  const entry=(1-ease((t-sheet.entry-1.32)/2.15))*(1-ease((d-1.8)/11));
  const echo=ease((t-sheet.ask)/.52)*(1-ease((t-sheet.ask-1.8)/1.13));
  const nearActor=ease((hypot(sheet.x,sheet.z+48)-3)/9);
  const lifting=reduced?0:max(entry,echo)*nearActor;
  const pace=reduced?0:ease((p.speed-1)/8);
  const signing=!sheet.late&&sheet.sign>=0&&age<4.36&&hypot(sheet.x,sheet.z+48)<7.5;
  const stamp=signing?ease(age/.54)*(1-ease((age-2.73)/1.63)):0;
  const follow=signing?ease((age-sealTime*.82)/1.28):0;
  const frame=stamp*(reduced?0:1);
  // On the far bank the hat can hide the traveller four metres behind
  // the painter. Keep the visitor and boat on the same side of the brim
  // for the whole approach. Turning away at the first lateral step would
  // make the running silhouette cross the crown on its way to the boat.
  const back=stance?stance.z-(sheet.z+48):0;
  const across=stance?sheet.x-stance.x:0;
  const shelter=stance?ease((back+.21)/2.49)*(1-ease((back-5.9)/4.2))*
    (1-ease((Math.abs(across)-3.8)/3.3))*(1-frame):0;
  // During the walk to the prow reserve some foreground for the whole
  // boat, including its stern, clear of the bottom line of dialogue.
  const distance=stance?hypot(sheet.x,sheet.z+48):0;
  const toPier=stance&&(!sheet.signed||sheet.state?.reply||signing)?
    (1-ease((distance-7.72)/6.7))*(1-lifting)*
    (signing?1-ease(age/.54):1):0;
  const leadX=toPier*(.13*(stance?.x||0)-.565*sheet.x);
  const leadZ=toPier*(1.52-.591*(sheet.z+48));
  // Reduced motion holds one steady bearing for the whole landing,
  // including the instant when the traveller puts a paw on the boat.
  const berth=reduced&&stance?1-ease((distance-8)/21):0;
  const wide=blend(max(23.65,ratio*13.64),max(19.17,ratio*11.48),lifting);
  const offset=.69*pace*(1-lifting);
  const ridge=sheet.pass,bird=ridge?.bird;
  // A voluntary look upstream can take in the high flank above the
  // saddle. Ease back into the walking view well before the first print.
  const peak=ridge||sheet.preview;
  const valley=peak&&lifting?sheet.z-peak.z:0;
  const vista=valley>8?lifting*ease((valley-8)/8)*
    (1-ease((Math.abs(sheet.x-peak.x)/valley-.32)/.36))*
    (1-ease((hypot(sheet.x-peak.x,valley)-21)/7)):0;
  // Pitch is damped by the camera. Keep the focal height independent
  // of the grade so crossing a fold cannot jerk the horizon upwards.
  const slope=vista?slopeBehind(sheet,p.floor||0):0;
  const bankLift=vista*ease((slope-.15)/.315);
  // Let the summit enter while the valley is still ahead. Raising the
  // centre follows the longer walk in, so the treeline does not bounce
  // when a neighbouring page becomes visible. Keep the bank underfoot.
  // Use the distance to the boundary of the lookout, rather than a
  // product of ramps. Even at full speed across a corner of the bank,
  // the centre climbs at most .308 metres per metre of accepted travel.
  const distanceToEdge=valley>5?max(0,min(valley-5,28-hypot(sheet.x-peak.x,valley),
    (.86*valley-Math.abs(sheet.x-peak.x))/1.32)):0;
  const height=lifting*.308*distanceToEdge;
  // Approach the shoulder rather than the bird. Seen from uphill, a
  // low lens would put the path, toes and body on one line. Look down
  // into the trail on that side. Leave the low, distant view to V.
  const dx=ridge?sheet.x-ridge.x:0,dz=ridge?sheet.z-ridge.z:0;
  const radius=hypot(dx,dz);
  const start=ridge?.approach;
  const arrive=start?ease(hypot(sheet.x-start.x,sheet.z-start.z)/3.8):1;
  if(reduced&&ridge?.perch&&radius<18.85)return quietPass(sheet,p,ratio,radius,arrive);
  const near=ridge&&!reduced?arrive*(1-ease((radius-8.35)/9.95))*(1-lifting):0;
  const farBank=near?ease((.33-(dx*ridge.nx+dz*ridge.nz)*ridge.nz/3.55)/1.04):0;
  const fromBehind=near*farBank;
  const reveal=near&&bird?.visible?
    near*(1-ease((bird.age-2.02)/1.73)):0;
  const spread=reveal?reveal*ease((bird.age+.07)/.79):0;
  // Open the frame ahead of the first full upstroke. The lens width lags
  // by about a quarter second. Following the tip itself would pump the
  // horizon on every wing beat.
  const flight=reveal?reveal*ease((bird.age-.31)/1.02):0;
  const followUp=flight*(1-.76*pace);
  // Give the lifted head one more beat clear of the top edge while
  // the feet and the destination remain in frame. Yield to movement.
  const crest=flight?followUp*ease((bird.age-1.21)/.76)*(1-pace):0;
  const rock=near*(1-farBank);
  const angle=near?ridge.nx*ridge.nz*2:0;
  // The tall tail wall runs past the western toes. If that end points
  // into the foreground, look along its open flank on BOTH approaches.
  // Do not swing across its summit just as the bird raises its head.
  const ledge=ridge?.perch;
  const wall=ledge?ease((ridge.x-ledge.x)/1.25)*ease((ledge.z-ridge.z)/1.83):0;
  const crestSide=wall*near*farBank;
  // On the outer turn a walker can pass directly behind the resting
  // breast. Look over the ledge before their silhouettes meet. Measure
  // height against the ground, not the moving feathers.
  const depth=ledge?ledge.z-sheet.z:0;
  const high=ledge?ease((ledge.y-(p.floor||0)-3.6)/2.1)*ease((depth+4.84)/7.83):0;
  const over=near*max(wall*farBank,high);
  // With the ledge between the lens and the trail, look down the saddle.
  // Peel away along the windward edge before the near wing crosses the
  // walker's face. With reduced motion the bearing stays fixed.
  const overhead=reveal?over*(1-ease((bird.age-.43)/.89)):0;
  const shoulder=reveal?crestSide*ease(bird.age/.74)*(1-ease((bird.age-1.12)/1.1)):0;
  const rear=fromBehind*(1-.84*spread);
  const backYaw=blend(-.376,.125,wall);
  // Step down to the waterline on the open approach. Leave the high
  // return view alone when a lip is between the lens and the traveller.
  // Keep this keyed to the bank so a beat of the wings cannot rock it.
  const approach=rock*ease((dz+1.42)/4.3)*(1-over);
  const pitch=.571-.142*rock-.095*approach;
  const tilt=pitch+.399*rear-.05*spread;
  const lead=min(3.2,max(0,depth*.48));
  const steep=1.20+.174*high;
  // A projecting shoulder can hide the outer flight feathers before
  // takeoff. Step around it while approaching the near trail, and hold
  // the same bearing as the wings open. Once both feet have left the
  // rock, follow the bird into the lit notch between the distant peaks.
  const flank=reveal?.27*wall*rock*ease((angle-.25)/.6)*(1-ease((bird.age-.69)/.84)):0;
  // When the resting bird faces diagonally into the valley the unfolding
  // wrist can point straight down the lens. Look across the wing from
  // the approach, easing into the usual bearing before the downstroke.
  const takeoff=flank?wall*rock*ease((angle-.84)/.143)*(1-ease((bird.age-.31)/.33)):0;
  // At the southeast lip, look past the right wall into the departure
  // lane. At the opposite corner round the white shoulder on the first
  // recovery, before the second upstroke meets the profile of the beak.
  const opposite=ledge?rock*ease((ledge.x-ridge.x)/1.43)*ease((ledge.z-ridge.z)/2.03):0;
  const swing=flight*wall*rock*ease((angle-.84)/.143);
  const outerLip=reveal?wall*rock*ease((.615-ridge.nz)/.12)*ease((ridge.nz-.2)/.18)*
    (1-ease((bird.age-.46)/.72)):0;
  const bearing=(bank,turn)=>blend(angle*(.125*rock+backYaw*bank)+flank-.31*opposite,-.37*wall,turn);
  const rest={
    phi:blend(pitch+.399*fromBehind,steep,over),
    theta:bearing(fromBehind,over),lead:over*lead,
  };
  const eye=reveal?reveal*max(0,min(1,(bird.base-(p.floor||0))/3.1)):0;
  const margin=reveal?perchMargin(sheet,p,ratio,farBank,followUp,rest,radius):0;
  const outer=reveal*ease((radius-5.82)/3.0)*ease(margin/1.8);
  const lift=reveal*(min(margin*.76,1.29+.31*margin)*(1-.16*followUp)+.94*ease((margin-5.64)/2.04));
  const up=eye*(1.48-1.27*farBank)+.55*spread+3.12*followUp+1.07*crest+lift;
  const width=ratio*(.92*reveal+.83*spread+6.48*followUp+1.32*crest+1.49*reveal*margin);
  return {
    x:blend(p.x+offset*cos(p.drift)+leadX,318.25+.99*follow,frame)+
      (reveal?reveal*.19*max(-7,min(7,bird.x-sheet.x)):0),
    z:blend(p.y-1.05+offset*sin(p.drift)-2.37*lifting+leadZ,-137.37-1.61*follow,frame)+
      .67*rear-.41*spread-.71*followUp+overhead*lead-.97*outer,
    w:blend(wide,max(13.78,ratio*7.72)+2.33*follow,frame)+width+ratio*7.13*vista,
    y:.675+(p.floor||0)+.94*lifting+.87*frame+up+height,
    phi:blend(tilt,steep,overhead)-.355*lifting-.068*frame-.199*vista+.239*bankLift+.13*swing+.307*opposite+.11*outerLip-.08*takeoff+
      (reduced?.245*berth:.253*shelter),
    theta:-.12*frame+bearing(rear,overhead)-.54*shoulder-.132*swing+.17*outerLip+.15*takeoff+
      (reduced?.594*berth:.598*shelter),
    vista:reduced?0:blend(.46,.99,lifting)*(1-frame)+.217*rock-.22*rear,
    opening:lifting,
  };
}
