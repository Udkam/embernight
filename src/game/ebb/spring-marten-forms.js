import {wheelPads,wheelForm} from './spring-marten-wheel.js';

// Footwork and upper-body accents share the accepted move clock. A new
// command may interrupt any part of the recovery. No wind-up is inserted.
const {min,max,abs,sin,cos,PI}=Math;
const ease=(start,end,t)=>{
  const x=max(0,min(1,(t-start)/(end-start)));
  return x*x*(3-2*x);
};
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const approach=(x,y,d)=>x+max(-d,min(d,y-x));

// Heel spacing in metres at contact, stagger of the two feet, and
// outward toe turn. Each step has a different supporting leg and finish.
const stances={
  cut:    [.213,.211,-.024,.27],
  draw:   [.225,.184, .017,.43],
  finish: [.276,.191,-.017,.57],
  slip:   [.216,.192,-.032,.56],
  dive:   [.249,.217, .019,.48],
  chase:  [.183,.201, .009,.17],
  cleave: [.224,.172,-.009,.26],
  quake:  [.242,.201,-.012,.34]
};

// One cycle from toe off to the next plant of this same leg. The toe
// drives back low, comes up under the tail, then reaches heel first.
// Feed these offsets into the ordinary ankle solver before its speed cap.
export function freeStep(q,side,u,air){
  if(!air||!q.run||q.pose||q.dash||q.skid||q.launch)return;
  const v=u>0?.5*air:1-.5*air;
  const arc=q.run*(.44+.56*q.paceBlend);
  const step=arc*max(0,q.forward)*(1-.76*abs(q.torque));
  const press=pulse(v,0,.139,.244,.485);
  const fold=pulse(v,.124,.359,.432,.67);
  const reach=pulse(v,.476,.673,.79,1);
  const round=arc*pulse(v,.06,.39,.51,.94);
  return {
    x:side*round*(.034+.015*side*q.lateral),
    z:step*(-.091*press-.069*fold+.083*reach),
    lift:step*(.049*fold-.036*press-.036*reach),
    tilt:step*(.3*press+.313*fold-.103*reach),
    toe:round*(.124*side-.175*q.lateral-.11*q.torque)
  };
}

export function formPads(q,a){
  const g=q.pose?.swing,stance=stances[g?.slip?'slip':g?.key];
  if(g?.key==='wheel'&&a)return wheelPads(q,a,g);
  if(!stance||!a)return;
  const [width,reach,shift,open]=stance,dt=q.t-a.t;
  const t=g.t,hit=g.beats[0],u=t/hit;
  // Draw the passing foot under the hip before opening the final sweep.
  const sweep=g.key==='finish',switchFeet=sweep||g.key==='draw'||g.slip;
  const change=ease(sweep?.16:0,.96,u);
  const back=1-ease(hit+.049,g.duration-.014,t);
  const stride=(switchFeet?2*change-1:change)*back;
  const sink=back*ease(0,.78,u);
  for(const k of ['L','R']){
    const side=k==='R'?1:-1,lead=g.side===side;
    const step=lead?pulse(u,0,.41,.49,.96):pulse(u,.5,.89,.99,1.35);
    // Keep the rear pad down while pushing against a nearby opponent.
    const turn=sweep||g.slip;
    const up=step*(lead?turn?.137:g.key==='dive'?.161:.087:q.speed<1.8?0:.04);
    const x=.189+sink*(width-.189)-(lead&&turn?.091*step:0);
    const z=.003+shift*sink+side*g.side*reach*stride;
    const toe=side*(.145+sink*(open-.145)*(lead?.33:1));
    const height=approach(a['lift'+k],up,dt*4.8);
    q['x'+k]=approach(a['x'+k],side*x,dt*4.8);
    q['z'+k]=approach(a['z'+k],z,dt*6.2);
    q['toe'+k]=approach(a['toe'+k],toe,dt*13);
    q['tilt'+k]=approach(a['tilt'+k],(lead?-.22:.35)*step,dt*19);
    q['lift'+k]=height;
    q['load'+k]=height<.001&&step<.01?1:0;
  }
}

// As the right knee drives forward the carrying elbow comes through and
// the knife elbow opens behind the ribs. The head keeps a steadier line
// than the shoulders. Interruption is driven by the real arm weights.
export function boundBody(act,q,pose,free){
  if(!q.run||!free||pose.inspect||pose.end)return;
  const drive=q.run*free*(pose.reduced?.39:1)*(.47+.53*q.paceBlend);
  const w=drive*max(0,q.forward)*(1-.62*abs(q.torque));
  const u=2*PI*q.phase;
  // Drive the elbow on the measured opposite step. Normalise the shorter
  // walking arc before applying drive so that a small step stays light.
  // The ribs and the freely swinging lamp follow on a later beat.
  const arm=-q.armWave/(.65+.34*q.paceBlend);
  const push=arm*w,turn=sin(u+.16)*w;
  const load=cos(2*u-.34)*w;
  const lean=.064*w+.079*load;
  const {mantle,armR,channels:c,head}=act;
  mantle[0]+=lean;
  mantle[1]-=.097*push;
  c.spine[0]+=.43*lean;
  c.spine[1]+=.088*turn;
  c.chest[0]+=.03*load;
  c.chest[1]+=.19*push;
  c.clavicleR[1]+=.121*push;
  c.clavicleR[2]+=.087*w;
  // Open the outside elbow as the hand passes the hip. The brush
  // travels on the inside of that arc, even as the forearm folds.
  const back=w*ease(0,1,arm);
  armR[0]+=.679*push-.172*w;
  armR[1]-=.326*back;
  armR[2]+=.186*w-.063*turn+.18*back;
  c.forearmR[0]-=.247*w+.115*turn;
  c.wristR[0]+=.16*w-.32*push;
  c.wristR[2]-=.109*turn;
  act.crouch-=.005*load;
  if(!head)return;
  head[0]-=1.15*lean;
  head[1]-=.117*turn;
  act.armL[0]-=(pose.fight?.45:.098)*push;
  c.clavicleL[1]+=.094*push;
  act.expression.brush[0]-=.073*load;
  act.expression.brush[1]+=.134*turn;
}

// Let the torso draw the line before the arm follows. Only the wrist
// rotates the hilt. The blade stays rigidly attached to the gripping paw.
function blade(act,g,w){
  if(g?.key==='wheel')return wheelForm(act,g,w);
  if(!w||!stances[g?.slip?'slip':g?.key])return;
  const {channels:c,armR,armL,head,mantle}=act;
  const t=g.t,hit=g.beats[0],u=t/hit,age=t-hit;
  const wind=w*pulse(u,0,.56,.63,1.1);
  const land=w*pulse(u,.45,.96,1.19,1.85);
  const follow=w*pulse(age,-.012,.05,.079,.166);
  let coil=0,bow=0,edge=0,elbow=0,open=0,drop=0,lean=0;
  switch(g.slip?'slip':g.key){
    case 'cut':
      // Outside shoulder up, then slice from the ear towards the far knee.
      coil=.138*wind-.079*follow;
      bow=.064*land+.057*follow;
      edge=-.29*wind+.157*follow;
      elbow=.095*wind-.051*land;
      open=.51*wind-.74*follow;
      drop=.071*land+.032*follow;
      lean=-.085*wind+.117*follow;
      break;
    case 'draw':
      // Slip back over the other thigh. Lead with a low elbow, then
      // turn the palm up and let the point rise past the shoulder.
      coil=-.153*wind+.172*follow;
      bow=.102*wind-.094*follow;
      edge=.142*wind-.326*follow;
      elbow=-.097*wind+.098*follow;
      open=-.57*wind+.84*follow;
      drop=.108*wind+.062*land;
      lean=.118*wind-.158*follow;
      break;
    case 'slip': {
      // Kou bu: turn the toes in, wrap the knife low against the hip,
      // then unwind from the supporting ankle and raise the elbow.
      // Enter on the side from which the player actually left the line.
      const bank=sin(g.slipAngle-g.a);
      const low=w*pulse(u,.01,.42,.58,.96);
      const spring=w*pulse(age,-.048,.018,.069,.191);
      coil=(.256+.121*bank)*low-.281*spring;
      bow=.146*low-.104*spring;
      edge=.056*low-.117*spring;
      elbow=.235*low+.118*spring;
      drop=.078*low;
      open=-.62*low+.97*spring;
      lean=(.157+.097*bank)*low-.221*spring;
      c.clavicleR[1]-=.128*low;
      c.wristR[1]+=.18*low;
      break;
    }
    case 'dive': {
      // The off hand parts the air. Keep one knee up until the back
      // of the blade has turned over, then land in an open bow stance.
      const crest=w*pulse(u,0,.44,.63,.98);
      const stamp=w*pulse(age,-.058,.043,.094,.222);
      coil=-.21*crest+.21*stamp;
      bow=-.073*crest+.178*stamp;
      edge=-.095*crest+.163*land;
      elbow=.174*crest-.072*stamp;
      drop=.117*stamp;
      open=1.02*crest-.88*stamp;
      lean=-.175*crest+.203*stamp;
      break;
    }
    case 'finish':
      // A broad, low stance. Waist turns first, point follows across
      // the waistline while the free hand sweeps the opposite arc.
      coil=.281*wind-.235*follow;
      bow=.084*land+.06*follow;
      edge=.026*wind+.071*follow;
      elbow=.213*wind+.086*land;
      open=1.13*wind-1.21*follow;
      drop=.116*land+.068*wind+.075*follow;
      lean=-.106*wind+.147*follow;
      break;
    case 'chase':
      coil=-.118*wind+.112*follow;
      bow=.134*land;edge=-.127*land;elbow=.126*wind;
      open=-.67*land;drop=.056*land;lean=-.09*land;
      break;
    default: {
      // Fold under the hanging hook. The larger cut stays down after
      // the blow, then lifts the elbow to draw the belly off the ground.
      const deep=g.key==='quake',drive=deep?1:.74;
      coil=drive*(.124*wind-.078*land);
      bow=drive*(-.125*wind+.09*land);
      edge=drive*(.113*wind-.17*land-.061*follow);
      elbow=.134*wind+.046*land;
      open=drive*(.68*wind-.41*land);
      drop=drive*(.066*wind+.04*land);
      lean=.109*wind-.081*land;
    }
  }
  act.crouch+=drop;
  mantle[1]+=.58*coil;
  mantle[2]+=.64*lean;
  c.spine[0]+=.54*bow;
  c.spine[1]+=.67*coil;
  c.spine[2]+=.36*lean;
  c.chest[0]+=.46*bow;
  c.chest[1]-=.32*coil;
  c.clavicleR[1]+=.39*coil;
  c.clavicleR[2]+=.39*elbow;
  armR[0]+=.58*edge;
  armR[2]+=elbow;
  c.forearmR[0]-=.34*elbow;
  c.forearmR[1]-=.51*coil;
  c.wristR[0]+=.54*edge;
  c.wristR[2]+=.44*edge-.71*lean;
  // Oppose the rear heel rather than translating both shoulders at
  // once. Keep the loaded leg and the hip socket under the arm.
  const waist=(g.side||1)*(.117*wind-.09*land-.17*follow);
  act.shift=(act.shift||0)-.188*waist;
  mantle[1]+=waist;
  c.spine[1]-=.78*waist;
  if(!head)return;
  head[0]-=.74*bow;
  head[1]-=.83*coil;
  head[2]-=.73*lean;
  c.gaze[0]-=.006*coil;
  armL[0]-=.82*open;
  armL[1]+=.62*open;
  armL[2]-=.72*abs(open);
  c.forearmL[0]-=.43*abs(open);
  c.wristL[2]+=.49*open;
  c.clavicleL[2]-=.145*abs(open);
  c.thumbL+=.109*abs(open);
  c.wristL[1]+=.28*follow-.21*land;
  c.gripL*=1-.74*min(1,abs(open));
  act.expression.brush[1]-=.69*coil;
  act.expression.brush[0]+=.51*drop;
}

// The ribs above set the swing plane. Work in fractions of the accepted
// wind-up up to contact, then in seconds for the moving hand to settle.
// Protraction and elevation are clavicle angles, elbow offsets are metres.
export function bladeDrive(out,g,weight){
  if(!g||!weight)return;
  const hit=g.beats[0],u=g.t/hit,age=g.t-hit;
  const gather=weight*pulse(u,0,.32,.43,.82);
  const shoulder=weight*pulse(u,.26,.84,1.06,1.71);
  const send=weight*pulse(u,.54,.99,1.12,1.57);
  const brake=weight*pulse(age,.003,.055,.083,.162);
  const settle=weight*pulse(age,.055,.121,.164,.29);
  switch(g.key){
    case 'cut': {
      // Check the first recoil under the chin. Lead with the scapula,
      // release the fist over the front knee, then fold the elbow.
      const lead=(1-(1-weight)**4)*pulse(u,0,.26,.36,.68);
      out.reach+=.31*lead+.29*gather+.38*shoulder-.14*brake;
      out.rise+=.086*gather-.082*send;
      out.front+=.071*lead+.057*gather+.064*send;
      out.wide+=-.029*gather+.046*brake;
      out.high+=.024*gather-.016*brake;
      out.pitch+=.10*gather;
      out.turn-=.175*weight*pulse(u,.04,.47,.63,.99);
      out.roll+=.18*shoulder-.14*brake;
      break;
    }
    case 'draw':
      // Tuck below the ribs while the fingers open. The elbow lifts
      // first, the little finger carries the edge up after it closes.
      out.reach+=.43*shoulder+.08*send+.35*brake+.108*settle;
      out.rise+=-.09*gather-.056*shoulder+.11*brake;
      out.wide+=.058*gather+.052*shoulder-.028*brake;
      out.front+=.026*gather+.083*send+.111*brake+.051*settle;
      out.high+=-.039*gather+.027*shoulder;
      out.pitch+=-.093*weight*pulse(u,0,.41,.58,.98)+.051*brake;
      out.roll+=-.2*shoulder+.16*brake;
      break;
    case 'finish':
      // Change feet. Take the hilt outside the hip before the long
      // sweep, then keep a bend in the catching arm across the body.
      out.reach+=.31*gather+.35*shoulder-.23*settle;
      out.rise+=.091*gather-.117*send+.066*settle;
      out.wide+=.037*gather+.061*brake+.028*settle;
      out.front+=.077*gather+.054*send+.035*brake;
      out.high+=-.028*shoulder+.039*settle;
      out.pitch-=.11*gather;
      out.roll+=.27*shoulder-.19*settle;
      break;
    case 'lift':
      out.reach+=(g.slip?.42:.32)*shoulder+.17*send;
      out.rise+=-.092*gather+.109*brake;
      out.wide+=.054*gather+.035*shoulder;
      out.front+=.059*send+.028*brake;
      out.high+=-.022*gather+.026*send;
      out.roll-=.19*shoulder;
      break;
    case 'dive':
      out.reach+=.29*shoulder+.23*send;
      out.rise+=.095*gather-.088*brake;
      out.wide+=.038*shoulder+.047*brake;
      // Lead the recovery with the elbow while the point skims low.
      out.front+=.058*send+.145*weight*pulse(age,.012,.082,.125,.204);
      out.high+=.031*gather-.025*brake;
      out.roll+=.13*shoulder;
      break;
    default:return;
  }
  out.bend+=weight;
}

export function martenForm(act,p,q,pose){
  if(!q.tracked||pose.story||pose.inspect||pose.end)return;
  const weight=pose.reduced?.63:1;
  const inherited=pose.inherited||0;
  if(inherited){
    const give=q.dash?1-ease(.002,.052,.179*q.dash):1;
    blade(act,q.entry?.from.swing??q.entry?.cut?.from.swing,inherited*weight*give);
  }
  blade(act,p.swing,(pose.strike-inherited)*weight);
  if(q.impact)receive(act,q,pose,weight);
  if(q.launch)launch(act,q,pose,weight);
}

// Compress over the near thigh. The outside shoulder and the empty paw
// take the fall, then recover a little later than the eyes.
function receive(act,q,pose,weight){
  const {at,power,across,ahead,braced}=q.impact,t=q.t-at;
  // A firm guard absorbs a small shove, but a guard break still needs
  // the full catch step and shoulder recoil.
  const w=weight*power*(1-(pose.parry||0))*(braced?.36+.64*power:1);
  const hit=w*pulse(t,0,.054,.079,.193);
  const catchStep=w*pulse(t,.046,.129,.155,.277);
  const spring=w*pulse(t,.12,.2,.22,.317);
  const roll=across*(.162*hit+.087*catchStep-.047*spring);
  const bow=ahead*(.114*hit-.169*catchStep+.058*spring);
  const {channels:c,head,mantle}=act;
  act.crouch+=.033*hit+.058*catchStep;
  mantle[2]+=roll;
  mantle[0]+=bow;
  c.spine[2]+=.48*roll;
  c.chest[1]-=.137*across*hit;
  c.forearmR[0]-=.144*catchStep;
  c.wristR[0]-=.098*hit;
  // As the sword-side shoulder absorbs the blow, turn the point up.
  // Leave the centre and opposite-side reactions untouched.
  c.forearmR[2]+=.24*max(0,-roll);
  c.wristR[2]+=.19*max(0,-roll);
  if(!head)return;
  head[2]-=.73*roll;
  head[0]+=.084*hit-.143*catchStep;
  act.expression.shut=max(act.expression.shut,.78*hit);
  act.expression.blinkL=max(act.expression.blinkL,.79*hit);
  act.expression.blinkR=max(act.expression.blinkR,.84*hit);
  act.armL[2]-=.617*catchStep;
  c.forearmL[0]-=.224*catchStep;
  c.gripL*=1-.86*catchStep;
  act.expression.brush[2]+=.2*across*(catchStep-spring);
}

// A step across the line leads with the near shoulder. On a reverse step
// first look back under the arm and drive off the previously loaded heel.
function launch(act,q,pose,weight){
  const {at,side,reverse,support}=q.launch,t=q.t-at;
  const w=weight*(1-max(pose.parry||0,pose.strike||0,pose.charge||0));
  const push=w*pulse(t,0,.039,.057,.119);
  const arc=w*pulse(t,.027,.089,.109,.168);
  const land=w*pulse(t,.114,.166,.18,.256);
  const reach=side*(.265*push+.123*arc-.14*land)+reverse*support*(.154*arc-.128*land);
  const {mantle,channels:c,head}=act;
  mantle[2]+=reach;
  mantle[1]-=.137*side*arc;
  c.spine[0]+=.099*reverse*push-.077*land;
  c.spine[2]+=.39*reach;
  c.chest[1]+=.206*side*push-.178*side*land;
  c.clavicleR[2]-=.087*side*arc;
  // The shoulder drops into the turn; counter-roll the carrying elbow.
  // Otherwise a lateral launch drives the long outer edge into the bank.
  const lift=max(0,-reach);
  c.clavicleR[2]-=.53*reach;
  act.armR[2]-=.64*reach;
  c.forearmR[0]-=.121*reverse*arc+.086*land+.46*lift;
  c.wristR[0]-=.075*land;
  if(!head)return;
  head[2]-=.55*reach;
  head[1]-=.196*side*push;
  head[0]-=.11*reverse*push;
  act.armL[2]-=.32*abs(side)*arc+.221*reverse*land;
  c.forearmL[0]-=.21*reverse*arc;
  act.expression.brush[2]-=.62*reach;
  act.expression.earL[0]-=.11*side*arc;
  act.expression.earR[0]+=.11*side*arc;
}

export function launchStep(q,side,foot,detail){
  const {at,side:across,reverse,support}=q.launch,t=q.t-at;
  const push=detail*pulse(t,0,.037,.048,.092);
  const pass=detail*pulse(t,.028,.079,.097,.151);
  const brake=detail*pulse(t,.118,.155,.166,.23);
  const rear=side<0;
  const drive=side===support?1:.24,inside=max(0,side*across);
  // First extend the driving leg, then draw the hock under the belly.
  // The reaching foot opens to the side before the other heel rolls down.
  foot.z+=side*(.081*push+.034*pass+.059*brake)-.057*reverse*drive*push;
  foot.x+=side*(.086*inside*pass+.044*reverse*brake)-.036*across*push;
  foot.lift+=(rear?.067:.024)*pass+.034*inside*push+(rear?.033:0)*brake*(1-ease(.154,.182,t));
  foot.toe+=.242*side*brake-.29*across*pass;
  foot.tilt+=rear?.164*push+.217*brake:-.157*brake;
}
