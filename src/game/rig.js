import {installGroveWellTone} from './tide/grove-well-tone.js';
import {fitMarten,martenSample,poseMarten} from './ebb/spring-marten.js';
import {travellingFrame} from './ebb/spring-marten-basis.js';
import {setGrip} from './ebb/spring-marten-grip.js';
import {drawGrip} from './ebb/spring-marten-stride.js';
import {wheelArc} from './ebb/spring-marten-wheel.js';
import {cloneMarten} from './ebb/spring-rig.js';
import {rootReady} from './ebb/nursery-way.js';
import {springBeat,springPage} from './ebb/spring-beat.js';
import {bindClash} from './ebb/spring-clash.js';
import {springGuardSocket} from './ebb/aurora-pruner.js';
import {groveFixtures,groveClearance} from './tide/grove-clearance.js';
import {groveAllowed} from './tide/grove-bank.js';
import {grovePresent} from './tide/grove-read.js';
import { rigDock } from './tide/dockfall.js';
import {pierBell} from './tide/pier-watch-layout.js';
import {tubeGesture} from './tide/pipe-echo.js';
import {splitLive} from './tide/first-fork.js';
import {wharfLook} from './tide/wharf-set.js';
import {mountDockWinch} from './tide/wreck-hoist.js';
import {pierPalette} from './tide/pier-pigment.js';
import {havenFixtures} from './tide/haven-refit.js';
import {refitOilCourt} from './tide/upper-yard.js';
import {oilFixtures,oilClearance,pressLantern} from './tide/oil-clearance.js';
import {trimTownCanopy,townGalleries,oldThresholdRails} from './tide/town-clearance.js';
import {beastCrossing,beastNeckLive,beastCrownObstructs} from './tide/beast-apron.js';
import {section} from './tide/town-layout.js';
import {retreatDykeGrove} from './tide/dyke-grove-stand.js';
import {firstPerformance,courierWeight,openingMoth,bootSoleY,settleBoots} from './tide/first-motion.js';
import {groundLatch,holdPlantedFoot} from './tide/stride-plant.js';
import {readStride,strideContact,stanceFractions} from './tide/stride-contact.js';
import {combatGait,landCombatStep} from './combat-stride.js';
import {spoonLip} from './ebb/seventh-seat.js';
import * as T from '../vendor/three.min.js';
import {stoopAtCarrier} from './ebb/theater-stoop.js';
import { keep, hangLantern } from './tide/shots.js';
import { streets, lanes } from './tide/ground.js';
import { pawLift, riverPose } from './tide/puppets.js';
import { gateHands } from './tide/gate-strikes.js';
import { streetPose, sockets, joints } from './tide/joints.js';
import { gesture } from './anticipation.js';
import { origins } from './pivots.js';
import { areas, roads, places, local, dist, direction, clamp, mix, raised, lift } from './land.js';
import { moves, patterns, bestiary } from './catalog.js';
import { turnToThree } from './swordsman.js';
import {signals as handSignal} from './tide/story.js';
import {poseOffer} from './ebb/hand-offer.js';
import { attackFacing } from './readable-motion.js';
import {mothVolley,mothWings} from './moth-volley.js';
import {balanceWitness} from './ebb/counter-scale.js';
import { poseLow, lowerSocket } from './ebb/kinetics.js';
import {poseRulekeeper} from './ebb/rulekeeper-pose.js';
import {poleStarRead,posePoleStar,poleStarSocket,lightPoleStar} from './ebb/pole-star-motion.js';
import {poseWhale,whaleSocket,ventWhale} from './ebb/whale-motion.js';
import {poseBell,bellSocket,lightAnswer} from './ebb/carillon-motion.js';
import {coatInstruments} from './ebb/whale-bell-patina.js';
import {poseEclipse,eclipseSocket} from './ebb/eclipse-motion.js';
import {poseOrrery,orrerySocket} from './ebb/orrery-motion.js';
import {settleSkyFeet} from './ebb/sky-strike.js';
import {halfBowlPose} from './ebb/flue-performance.js';
import {seatTurtle} from './ebb/turtle-burden-shell.js';
import {poseTurtle,turtleSocket} from './ebb/turtle-burden-pose.js';
import {poseArcade,arcadeSocket} from './ebb/arcade-motion.js';
import {poseBasin,basinSocket} from './ebb/silver-basin-pose.js';
import {poseEscapement} from './ebb/catch-motion.js';
import {poseIcePaws} from './ebb/floe-motion.js';
import {poseSummit} from './ebb/summit-motion.js';
import {poseAnchorite,anchoriteSocket} from './ebb/anchorite-pose.js';
import {frameSluice} from './tide/sluice-motion.js';
import {poseCaseCrab} from './ebb/keel-strand-crab.js';
import {moonCut,moonSampler,raisedEdge} from './moonblade-trail.js';
import {springMartenFx} from './ebb/spring-marten-fx.js';
import {springGhosts} from './ebb/spring-dash.js';
import {fitSpringSeal} from './ebb/spring-seal-model.js';
import {fitSpringScribe} from './ebb/spring-scribe-model.js';
import {bindSealPrint} from './ebb/spring-seal-print.js';
import {pressGrip} from './ebb/spring-press-trial.js';
import {rideSeal} from './ebb/spring-seal-grip.js';
import {poseScrollSign} from './ebb/spring-scroll-sign.js';
import {poseMartenInteract} from './ebb/spring-marten-interact.js';
import {poseMartenPetal} from './ebb/spring-marten-petal.js';
import {poseScrollBrush} from './ebb/spring-scroll-boat-brush.js';
import {faintBrush} from './ebb/spring-ink-step.js';
import { bells } from './contact.js';
import { objects, spot } from './libretto.js';

const { PI, sin, cos, abs, min, max, exp } = Math;
const signs = [
  ['L', -1],
  ['R', 1],
];
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

function motion(g,hook) {
  const d = moves[g.key],
    t = g.t;
  const multi = g.key === 'flurry' || g.key === 'wheel';
  const lift = g.key === 'lift';
  const last = g.beats.at(-1);
  const recover = ease((t - last - .066) / max(.01,g.duration - last - .066));
  const through = (beat => ease(
    (t - beat + (multi ? .055 : d.heavy ? .091 : .057)) / (multi ? .112 : d.heavy ? .176 : .124)
  ));
  // The wrist rolls over between beats. Keep the elbow on the preceding
  // follow-through until the return cut begins, even on a held hit frame.
  let side=d.side;
  let sweep=through(g.beats[0]);
  const wheel=hook&&g.key==='wheel'?wheelArc(g,sweep):null;
  if(wheel)sweep=wheel.sweep;
  if(g.key==='flurry') {
    const [a,b,c]=g.beats;
    const roll=(u,v)=>ease((t-u-.037)/max(.01,v-u-.08));
    side=1-2*roll(a,b)+2*roll(b,c);
    sweep+=through(c)-through(b);
  }
  const twist = mix(1,-.896,sweep) * d.side * (d.heavy ? 1.882 : 1.513);
  let slash = twist,
    arm = d.side * (0.343 - 0.713 * sweep);
  let lean = 0.088 + sin(sweep * PI) * 0.211,
    angle = arm;
  if (lift) {
    slash *= 0.653;
    angle = 1.083 - 2.18 * sweep;
    lean = 0.523 - 0.827 * sweep;
  }
  if (['quake', 'cleave', 'dive', 'execute', 'tide', 'pounce'].includes(g.key)) {
    const overhead = -1.342 + 1.919 * sweep;
    angle = overhead;
    lean = -0.201 + 0.688 * sweep;
    slash = twist * 0.572;
  }
  const swivel = wheel?wheel.turn:g.key === 'wheel' ? -2 * PI * g.beats.length * clamp(t / (g.duration - 0.056)) : 0;
  return { slash, angle, lean, swivel, recover, lift, side };
}
function pilgrim(actor, p, t, size = 1, end = 0, work=null, step=null, edgeOnly=false, acting=null) {
  const { root, parts: m, mat } = actor;
  const sample=m.Mantle.userData?.marten?martenSample(p,t,acting,true):null;
  const now=sample?.now;
  // A hit may clear the command before the clock resumes. Hold the grip
  // from that exact sample through hit-stop, including a broken guard.
  if(now?.tracked&&p.hurt&&!now.hurt&&!acting?.ago&&!acting?.inspect&&!acting?.story)
    p={...p,...now.pose,hurt:0,z:now.z};
  const g = p.swing,
    dash = now?.tracked&&(p.dodge===true||now.descent&&now.dash)?{t:now.dash*.179}:p.dodge,
    run = now?.run??clamp(p.speed / 5),
    swinger = now?.armWave??step?.swing??sin(p.walk * 2.68),
    swing = swinger * run;
  const pulse = sin(t * 2.573),
    hop = abs(swinger) * 0.089 * run;
  // Keep the chest and weapon on the aimed heading. Footwork and the cape
  // react to the direction of travel, including side steps and backing up.
  const trail = run && !dash && !g ? (p.drift ?? p.a) - p.a : 0;
  const forward = now?.forward??cos(trail),
    lateral = now?.lateral??sin(trail);
  const brace = p.guard > 0 || p.guardTail > 0,
    ouch = clamp(p.hurt / 0.379)*(now?.tracked?ease(now.recoil??1):1);
  let charge = clamp(p.charge * 4);
  let lean = 0.055 + run * 0.199 * forward - 0.37 * ouch,
    spin = 0,
    shoulder = sample?0:0.063*swing,
    angle = -0.317 + 0.064 * pulse - 0.225 * run;
  let wrist = -0.65,
    blade = 0.833 + run * 0.131 - 0.042 * pulse,
    arm = -0.176 + 0.147 * swing,
    reach = 0.17;
  let neck = -0.167 + 0.032 * pulse + 0.051 * run,
    head = 0.068 * sin(t * 0.965);
  const roll = !dash ? 0 : dash===true ? 1 :
    ease(dash.t/(now?.tracked ? .071 : .04))*ease((.179-dash.t)/(now?.tracked ? .078 : .055));
  function raised(v,previous,age=0) {
    if(!(v.guardCD>0))return 1;
    // A rising cut is already travelling towards the guard. Keep that
    // momentum through contact rather than holding a half-raised blade
    // at the last pre-impact angle during a successful deflection.
    const rising=previous?.key==='draw'||previous?.key==='lift';
    const u=clamp((.489-v.guardCD+age)/.036);
    const up=rising?mix(ease(u),u,.25):ease((.49-v.guardCD)/.054);
    return up*ease(max(v.guard,v.guardHeld?v.guardTail:0)/.059);
  }
  let parry=0,strike=0,inherited=0,tuck=roll;
  function cut(action,weight=1) {
    const q = motion(action,sample);
    let raise=now?.tracked?drawGrip(action):ease(action.t/min(.081,action.beats[0]*.618));
    // While running the hook is folded along the forearm. Let that
    // fold release before the elbow reaches full extension.
    if(action===g&&now?.tracked&&!now.entry&&action.key==='cut'){
      raise+=.68*raise*(1-raise)*now.run;
    }
    const go=raise*(1-q.recover)*weight;
    // A-Que's wrist and elbow already raise the long hook. Keep the
    // upward cut's pitch near its strike, easing off at floor and ear.
    if(sample&&q.lift)q.angle=.11*Math.tanh(q.angle/.11);
    if(action===g)spin=q.swivel+spin*(1-go);
    else if(q.swivel)spin=Math.atan2(sin(q.swivel),cos(q.swivel))*weight;
    shoulder = mix(shoulder, q.slash * 0.46, go);
    lean = mix(lean, q.lean, go);
    angle = mix(angle, q.angle * 0.662, go);
    blade = mix(blade, q.slash * 0.21, go);
    wrist = mix(wrist, q.lift ? 0.249 : -q.side * 1.279, go);
    arm = mix(arm, -0.427 + q.angle * 0.42, go);
    reach = mix(reach, q.slash * 0.358, go);
    head = mix(head,-shoulder*.658,go);
    return go;
  }
  function block(parry) {
    // Brake a previous wheel over the planted leg before crossing the
    // blade. Preserve the first turn as the heel loads.
    const prior=now?.entry?.cut||now?.entry;
    if(parry&&prior?.from.swing?.key==='wheel')
      spin*=1-ease((now.t-prior.at-.023)/.066);
    shoulder = mix(shoulder,-.284,parry);
    lean = mix(lean,.201,parry);
    arm = mix(arm,-.63,parry);
    reach = mix(reach,-.354,parry);
    blade = mix(blade,-.92,parry);
    angle = mix(angle,-.54,parry);
    wrist = mix(wrist,1.22,parry);
    head = mix(head,.307,parry);
  }
  function drawBack(charge) {
    lean = mix(lean,-.073,charge);
    shoulder = mix(shoulder,.74,charge);
    arm = mix(arm,-1.081,charge);
    reach = mix(reach,1.183,charge);
    blade = mix(blade,.36,charge);
    angle = mix(angle,-.472,charge);
    wrist = mix(wrist,-1.276,charge);
    head = mix(head,-shoulder*.642,charge);
  }
  function foldDash() {
    // Lift the edge off the floor first. Let the wrist fold in behind
    // the elbow without delaying the launch of either foot.
    const exit=now?.entry?.dashTurn!=null;
    const fold=exit?tuck*tuck:roll;
    lean = mix(lean,.842,tuck);
    shoulder = mix(shoulder,-.284,tuck);
    arm = mix(arm,.718,tuck);
    reach = mix(reach,.579,tuck);
    blade = mix(blade,1.947,fold);
    angle = mix(angle,-.273,exit?1-(1-tuck)**3:roll);
    neck = mix(neck,-.646,roll);
    wrist = mix(wrist,-1.11,fold);
  }
  // Only the garden marten records an outgoing pose. Start a new action
  // from that grip, using the very same curves as the live and sampled arm.
  if(now?.entry){
    const {from,at,cut:under}=now.entry;
    const age=now.t-at,held=g||now.handover,fade=held?1:1-ease(age/.109);
    if(dash&&now.entry.dashTurn!=null){
      // The dodge has already changed the game's heading. Unwind the last
      // visible cut on the model, keeping both hands on the original arc.
      const look=head;
      const prior=under?cut(under.from.swing):0;
      const last=cut(from.swing);
      inherited=(last+prior*(1-last))*fade;
      head=mix(look,head,fade);
      const turn=spin-now.entry.dashTurn;
      spin=(spin?Math.atan2(sin(turn),cos(turn)):turn)*fade;
      tuck=min(roll,1-fade);
    }else if(from.swing)inherited=cut(from.swing,fade);
    else if(from.charge){
      charge=clamp(from.charge*4)*fade*(1-ease((now.entry.release||0)/.109));
      drawBack(charge);
    }else{
      if(under)inherited=cut(under.from.swing,1-ease((now.t-under.at)/.109));
      parry=raised(from,under?.from.swing,now.glow>.26?age:0)*
        (held?1-ease((now.entry.release||0)/.16):1-ease(age/.16));
      if(now.handover?.to==='charge')parry*=1-ease(age/.16);
      if(now.glow>.26)parry=max(parry,ease(age/.029)*(1-ease((age-.032)/.128)));
      block(parry);
      inherited*=1-parry;
    }
  }
  if (g) {
    strike=cut(g);
    if(now?.entry){parry*=1-strike;charge*=1-strike;inherited*=1-strike;}
  } else if (brace) {
    if(now?.descent)foldDash();
    parry=raised(p,now?.entry?.from.swing);
    block(parry);
    if(now?.descent)tuck*=1-parry;
    if(now?.handover)charge*=1-parry;
    inherited*=1-parry;
  } else if (dash) {
    foldDash();
    if(now?.handover){
      head=mix(head,.068*sin(t*.965),tuck);
      parry*=1-tuck;charge*=1-tuck;
    }
  } else if (p.charge) {
    drawBack(charge);
    if(now?.handover)parry*=1-charge;
    inherited*=1-charge;
  }
  strike+=inherited;
  if(work){
    // The weapon sits off the face until the body gathers across a front foot.
    angle+=work.loose*.362-work.load*.247+work.carry*.242;
    wrist-=work.loose*.185+work.load*.184;
    blade+=work.loose*.194-work.load*.259+work.reach*.184;
    arm+=work.loose*.146-work.load*.214+work.reach*.179+work.carry*.127;
    reach+=work.loose*.087+work.load*.124-work.carry*.12;
    shoulder+=work.load*.146-work.reach*.197;
    lean-=work.load*.104+work.carry*.073;
    lean+=work.reach*.191;
  }
  root.visible = true;
  if(sample)travellingFrame(root,size,m.Visor);
  else root.scale.setScalar(size);
  const facing=now?.tracked&&!acting?.story&&!acting?.inspect?now.bearing:attackFacing(p);
  root.rotation.set(0, turnToThree(facing) + (sample?-spin:spin), -end * 0.87, 'YXZ');
  root.position.set(p.x, (p.floor || 0) + 0.029 + hop + (p.z || 0) - end * 0.28, p.y);
  m.Mantle.position.y = (m.Mantle.userData?.restHeight ?? .682) + (work?.loose ? .022:.028) * pulse - strike * .043 - end * .078 - (work?.load||0)*.037;
  m.Mantle.rotation.set(
    lean + end * 0.732,
    shoulder,
    (sample?0:-0.058*swing) + 0.251 * ouch + 0.123 * lateral * run,
    'YXZ',
  );
  m.Moonblade.rotation.set(angle, blade, wrist, 'YXZ');
  const sway=.156+.068*pulse+.16*run;
  m.ArmR.rotation.set(arm,reach,sway,'YXZ');
  if(sample){
    const body=now.tracked&&(p.dodge===true||now.descent)?{...p,z:now.z}:p;
    poseMarten(actor,body,t,edgeOnly,{run,strike,inherited,roll,tuck,parry,charge,ouch,swing,lateral,forward,lean,head,shoulder,end,...acting,sample});
    if(!edgeOnly)mat.uniforms.flash.value=max(ouch*.746,p.parryGlow>.168?.327:p.blink>.28?.144+.14*sin(t*25):0);
    return;
  }
  if(edgeOnly)return;
  m.Visor.rotation.set((m.SeedBasket ? .64 : 1) * neck + 0.167 * end, head, 0.046 * swing - 0.19 * ouch);
  m.ArmL.rotation.set(mix(.207+swing*.794+strike*.414,-1.204,parry),mix(shoulder*.72,.543,parry),-sway,'YXZ');
  for (const [side, sign] of signs) {
    const step = sign * swing,
      right = sign === 1;
    const lunge = strike * (right ? -0.477 : 0.386);
    m['Thigh' + side].rotation.set(
      mix(step * 0.907 * forward - 0.171 * run + lunge,sign * .827 - .228,roll),
      -0.282 * lateral * run,
      lateral * step * 0.519 - sign * 0.088 * run * abs(lateral),
      'YXZ',
    );
    m['Shin' + side].rotation.x = mix(
      run * (.132 + .863 * max(0, -sign * cos(p.walk * 2.68))) + strike*.263, .687, roll);
    if(work){
      m['Thigh'+side].rotation.x+=sign*(.079*work.loose-.177*work.load+.139*work.carry);
      m['Shin'+side].rotation.x+=.046*work.loose+.095*work.load-.079*work.reach;
    }
    const ribbon = m['Silk' + side];
    if (m.SeedBasket) {
      const gust=sin(t*3.213+sign*.642+p.walk*.611);
      ribbon.rotation.set(mix(-.036-.159*run-.042*gust,-.562,roll),
        -.035*sign-.081*shoulder+.064*lateral*run,.028*gust+.021*swing);
      continue;
    }
    ribbon.rotation.y = sign * .292 + .094*sin(t*3.213) - shoulder*.827 + .596*lateral*run;
    ribbon.rotation.x = mix(-.002-run*.277,-.973,roll);
    for (let j = 0; j < 7; j++) {
      const f = m['Tail' + side + j];
      const ph = t * 5.11 + p.walk*.914 - j * 0.921 + sign * 0.842;
      f.rotation.set(
        0.139 * sin(ph) + 0.027 - 0.082 * (1 - run),
        0.119 * sin(ph * 0.814) + sign * 0.019,
        0.166 * cos(ph) + sign * 0.054,
      );
    }
  }
  if(work){
    const legs=[m.ShinL,m.ShinR];
    for(const limb of legs)limb.updateWorldMatrix(true,false);
    const before=legs.map(limb=>bootSoleY(limb.matrixWorld.elements));
    const lift=settleBoots(p.floor||0,before[0],before[1]);
    root.position.y+=lift;
    actor.opening={stage:work.stage,floor:p.floor||0,lift,soles:before.map(z=>z+lift),blade:m.Moonblade.rotation.toArray().slice(0,3)};
  }else actor.opening=null;
  mat.uniforms.flash.value = max(
    ouch * 0.746,
    p.parryGlow > 0.168 ? 0.327 : p.blink > 0.28 ? 0.144 + 0.14 * sin(t * 25) : 0,
  );
}
function rival(e, item, t) {
  const a = e.attack,
    go = a?.stage === 'live';
  let swing = null;
  if (a) {
    const key = a.id === 'glassDive' ? 'dive' : e.quote || 'cut';
    const d = moves[key],
      hold = a.stage === 'wind';
    const u = hold ? clamp(1 - a.left / a.wind) : go ? a.live / patterns[a.id].release : 1;
    const first = d.beats[0];
    const at = hold
      ? first * (0.71 * ease(u / 0.72) + 0.29 * ease((u - 0.818) / 0.182))
      : go
        ? first + u * (d.dur * 0.852 - first)
        : d.dur - min(1, a.left / a.recovery) * 0.148 * d.dur;
    swing = { key, t: at, duration: d.dur, beats: d.beats, beat: d.beats.filter((x) => x < at).length };
  }
  const falling = e.hp <= 0 ? clamp(1 - e.fallen / 0.632) : 0;
  const r = clamp(1 - e.gather / 0.661);
  const body = {
    ...e,
    swing,
    speed: e.speedNow,
    guard: e.guard || 0,
    guardTail: 0,
    charge: 0,
    hurt: e.recoil || 0,
    blink: 0,
    parryGlow: 0,
    dodge: go && patterns[a.id].type === 'line',
    z: e.z,
  };
  pilgrim(item, body, t, e.size * (0.119 + 0.881 * ease(r)) * (1 - 0.683 * falling), falling);
  item.root.visible = r > 0.003;
  item.mat.uniforms.flash.value = 0.758 * clamp(e.flash * 9);
  if (e.stagger > 0) item.parts.Mantle.rotation.x += 0.588;
}
function act(e, item, t, pose,reduced=false, first=false,rookRails=false,watch=false) {
  item.opening=null;
  if (e.model === 'Glass') {
    rival(e, item, t);
    return;
  }
  const { root, parts: m, mat } = item,
    model = e.model,
    wind = e.attack?.stage === 'wind',
    live = e.attack?.stage === 'live';
  const pattern = patterns[e.attack?.id];
  const air = bestiary[model].fly,
    death = e.hp <= 0 ? 1 - e.fallen / 0.632 : 0;
  const { load, drive: thrust, release, follow, pause, cast, twist: torque } = pose;
  const run = pattern?.type === 'line',
    fall = pattern?.type === 'burst';
  const down = e.stagger ? 1 : e.stun ? 0.341 : 0;
  const recoil = clamp(e.recoil / 0.219);
  const step = e.walk * (e.boss ? 1.427 : 2.676),
    moving = clamp(e.speedNow / 2.35);
  const shiver = sin(t * 3.115 + e.id);
  const drop = 1 - ease((death - 0.188) / 0.813);
  // The keeper at the pool should read at his actual scale on the
  // first frame. Gathering still protects him during the opening pose.
  const keeper=mat.defines?.SPRING_PRUNER===1;
  const size = e.size * max(0.011, drop * (keeper?1:ease(1 - e.gather / 0.603)));
  root.visible = true;
  root.scale.setScalar(size);
  root.position.set(e.x, (e.floor || 0) + e.z + 0.023 - 0.219 * ease(death), e.y);
  root.rotation.set(
    (air ? -0.13 : 0) - 0.214 * recoil + 0.379 * down,
    turnToThree(e.a),
    -0.23 * recoil + 0.048 * shiver + death * 1.417,
    'YXZ',
  );
  mat.uniforms.flash.value = max((keeper?.372:.648) * clamp(e.flash / 0.107), e.phaseTime ? 0.184 + 0.131 * shiver : 0);
  if(model==='Rulekeeper'){
    poseRulekeeper(e,root,m,step,moving,down,reduced);
    return;
  }
  if(model==='SiltWarden'||model==='StarSurveyor'){
    posePoleStar(e,item,pose,step,moving,reduced);
    return;
  }
  if (poseLow(e,item,t,pose,step,moving,down,reduced,rookRails))return;
  if (streetPose(e,item,t,pose,step,moving,down,watch))return;
  if (riverPose(e, item, t, pose, step, moving, down, reduced)) return;
  if (model === 'Moth' || model === 'Crane') {
    const crane = model === 'Crane',
      flap = sin(t * (crane ? 7.231 : 19.583) + e.id);
    const airBeat = flap * (1 - 0.89 * pause) * (1 - 0.69 * thrust);
    const volley=crane?null:mothVolley(e);
    const tuck = run ? 1 : 0.53;
    // Hold the wings against the upstroke, then fan or dive through the line.
    root.position.y += 0.19 * load + 0.128 * pause - 0.128 * thrust;
    root.rotation.x += (run ? 0.156 : -0.32) * load + (run ? 0.26 : 0.152) * thrust + 0.043 * shiver;
    root.rotation.z += 0.136 * e.side * load + sin(t * 2.583 + e.id) * 0.114 * (1 - load);
    for (const [side, k] of signs) {
      const joint = m[model + 'Wing' + side];
      if (crane)
        joint.rotation.set(
          0.122 + 0.254 * load,
          k * (-0.122 + 0.94 * tuck * load - 0.216 * thrust),
          k * (down ? -0.812 : 0.571 * airBeat + 0.159 + 0.716 * load - 0.768 * thrust),
        );
      else if(volley)joint.rotation.set(...mothWings(volley,k));
      else
        joint.rotation.set(
          0.11 * shiver + 0.116 * load,
          k * (0.876 * airBeat - 0.218 + 0.855 * load - 0.65 * thrust),
          k * (down ? -0.661 : 0.314 * airBeat + 0.623 * load - 0.494 * thrust),
        );
    }
    if (!crane) {
      const posture=first?openingMoth(e,{reduced}):null;
      root.rotation.z += (posture?.bank??e.bank??0)*.646;
      if(posture){
        const {stage,curl,throw:send,return:settle}=posture;
        root.rotation.x+=.174*curl-.218*send+.121*settle;
        root.rotation.z-=.055*shiver*(stage==='hover'?1:.314);
        root.position.y+=stage==='hover'?(reduced?0:.036*sin(t*4.611+e.id)):.118*curl-.079*send-.069*settle;
        item.opening={...posture,pitch:root.rotation.x,roll:root.rotation.z,altitude:root.position.y};
      }
      const pull = (run ? 0.484 : 0.144) * load+(volley?.coil||0)*.079;
      m.MothBreast.scale.set(1 - pull, 1 - pull * 0.62, 1 + pull * 0.55 + thrust * 0.21);
      m.MothBreast.rotation.x = -0.36 * load + 0.22 * thrust+(volley?.spare||0)*.217;
      mat.uniforms.flash.value = max(mat.uniforms.flash.value, e.charged ? 0.167 : 0);
    }
    if (crane) {
      m.CraneRibbon.rotation.set(0.346 + 0.341 * cos(t * 4.017), 0.119 * shiver, 0.24 * sin(t * 4.131));
    }
  } else if (model === 'Beetle') {
    const body = m.BeetleCarapace;
    body.rotation.set(
      down ? 0.474 : (fall ? -0.39 : 0.18) * load + 0.274 * thrust + 0.044 * shiver,
      0,
      0.118 * sin(step * 2),
    );
    body.position.y = 0.58478 + 0.053 * sin(step * 2) - 0.184 * load + 0.127 * thrust;
    for (let j = 0; j < 6; j++) {
      const leg = m['BeetleLeg' + j],
        phase = step + (j % 2) * PI;
      leg.rotation.z =
        (j < 3 ? 1 : -1) * (0.181 * max(0, sin(phase)) + 0.051 * cos(t * 8 + j)) +
        (j < 3 ? 1 : -1) * (0.393 * load - 0.163 * thrust);
      leg.rotation.y = 0.295 * cos(phase);
    }
  } else if (model === 'Hound') {
    m.HoundSpine.position.y =
      1.116 + 0.151 * moving * abs(sin(step)) + shiver * 0.061 - (run ? 0.397 : 0.207) * load + 0.126 * thrust;
    m.HoundSpine.rotation.set(
      load * (fall ? -0.21 : run ? 0.294 : 0.13) - 0.216 * thrust,
      torque * 0.383,
      0.067 * sin(step * 2),
    );
    m.HoundHead.rotation.set(
      (fall ? -0.64 : run ? 0.045 : -0.301) * load + 0.419 * thrust - 0.125 + down * 0.632,
      0.198 * torque,
      0.066 * shiver,
    );
    m.HoundJaw.rotation.x = 0.115 + 0.072 * shiver + (fall ? 0.84 : run ? 0.32 : 0.691) * load + 0.146 * thrust;
    for (const [side,k] of signs) {
      const jaw = m['Mantle'+side];
      jaw.visible = e.collar >= (side === 'L' ? 1 : 2);
      jaw.rotation.set(-load*.157, k*(.17*thrust+.049*shiver),k*.067*load);
    }
    for (const [side, k] of signs) {
      for (const [group, u] of [
        ['Front', 1],
        ['Rear', -1],
      ]) {
        m['Hound' + group + side].rotation.x =
          k * u * sin(step) * moving * 0.722 + u * (load * 0.52 - 0.47 * thrust) -
          (u > 0 ? 1.01 * pawLift(e, k, pose) : 0);
      }
    }
    if (e.phaseTime && e.phase === 2) {
      const u = 1 - e.phaseTime / e.leap, close = sin(PI * clamp((u - 0.41) / 0.247));
      m.HoundHead.rotation.x -= 0.78 * close;
      m.HoundJaw.rotation.x += 0.935 * close;
    }
    for (let i = 0; i < 5; i++)
      m['HoundTail' + i].rotation.set(0.139 * sin(5.14 * t - i * 0.841), 0.329 * sin(t * 3.71 - i * 0.613), 0);
  } else {
    const king = model === 'Warden';
    const torso = m[king ? 'Regalia' : model + 'Spine'];
    const head = m[king ? 'Crowned' : model + 'Helm'];
    const w = king ? 1.118 : 0.716;
    torso.position.y =
      w +
      shiver * 0.043 +
      moving * abs(sin(step)) * 0.089 -
      load * (run ? 0.226 : 0.131) -
      down * 0.088 +
      0.082 * thrust;
    torso.rotation.set(
      load * (run ? 0.292 : -0.136) + thrust * 0.394 + moving * 0.138,
      0.571 * torque,
      -0.084 * load * e.side,
      'YXZ',
    );
    head.rotation.set(
      -0.131 + 0.032 * shiver + (run ? -0.176 : 0.146) * load + 0.161 * down,
      -0.496 * torque,
      -0.143 * recoil,
    );
    for (const [side, k] of signs) {
      const arm = m[model + 'Arm' + side];
      m[model + 'Leg' + side].rotation.x =
        k * (moving * 0.866 * sin(step) * (1 - load) + 0.414 * thrust - 0.363 * load);
      if (k === 1) {
        arm.rotation.set(
          -0.289 - (run ? 0.27 : fall ? 1.47 : 0.897) * load + 0.336 * thrust + 0.211 * cast,
          0.391 + 0.831 * torque - 0.452 * thrust,
          0.216 + load * (run ? 0.115 : 0.626),
          'YXZ',
        );
      } else {
        arm.rotation.set(
          model === 'Bastion'
            ? -0.051 - 0.378 * load - 0.643 * thrust
            : 0.199 + moving * 0.457 * sin(step) - 0.897 * load + 0.376 * thrust,
          -0.121,
          -0.213,
        );
      }
      if (king) {
        const spread = e.phase >= 2 ? 1 : 0.001;
        m['Wake' + side].rotation.set(0.137 * sin(t * 4.913 + k), -0.286 * torque - 0.146 * k, 0.177 * k);
        m['Shard' + side].scale.setScalar(spread);
        m['Shard' + side].rotation.set(
          0.156 * sin(t * 5.2),
          k * (0.238 + 0.17 * shiver - 0.781 * thrust),
          k * (0.101 + 0.31 * load + 0.082 * shiver),
        );
      }
    }
    const blade = m[king ? 'LastMoon' : model + 'Fang'];
    if (blade)
      blade.rotation.set(
        0.331 * release * follow - 0.244 - 0.269 * load + 0.12 * thrust,
        0.429 * torque + 0.286 - 0.379 * thrust,
        -0.78 + (run ? 0.361 : 0.853) * thrust - 0.343 * pause,
        'YXZ',
      );
    if (king) {
      m.Eclipse.rotation.z = t * (e.phase === 3 ? -1.317 : e.phase === 2 ? 0.719 : 0.194);
      if (e.dial) {
        const q = clamp(e.dial.t / e.dial.delay);
        const strike = ease((q - 0.872) / 0.128);
        const lift = ease(q / 0.388);
        m.WardenArmR.rotation.set(-0.447 - lift * 1.43 + strike * 2.318, 0.443, 0.349, 'YXZ');
        m.WardenArmL.rotation.x = -0.377 - lift * 0.781 + strike * 0.85;
        blade.rotation.z = -0.273 + strike * 1.113;
        torso.rotation.x = -0.144 * lift + 0.519 * strike;
      }
      if (e.finalBreath != null) {
        const u = e.finalBreath;
        const k = 1 - ease((u - 0.506) / 0.567);
        root.scale.setScalar(size * k);
        root.position.y = -0.154 - 0.528 * u;
        head.rotation.x = 0.172 + 0.578 * u;
        torso.rotation.x = 0.127 + 0.295 * u;
        m.WardenArmR.rotation.x = 1.416 - u * 0.691;
        blade.rotation.z = -0.342 + u;
        mat.uniforms.flash.value = 0.487 * u;
      }
    }
  }
}

// Socket positions are in the joint's authoring space, before the Sculta
// group, emission and camera transforms. Convert back to simulation XYZ.
const pin = new T.Vector3();
function place(part, x, y, z) {
  pin.set(x, y, z).applyMatrix4(part.matrixWorld);
  return { x: pin.x, y: pin.z, z: pin.y };
}
const mixPin=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,z:(a.z+b.z)*.5});
function drawHeat(item, e, pose, windups, beams, bellHand) {
  const { parts: m, root, mat } = item,
    u = mat.uniforms,
    a = e.attack;
  u.wick.value.w = 0;
  if (!e.hp || !a || a.stage === 'recover') return;
  if(a.contact&&(e.model==='SiltWarden'||e.model==='StarSurveyor'||e.model==='BrassWhale'||e.model==='Carillon'||
    e.model==='Eclipse'||e.model==='Orrery'||e.model==='BackCityTurtle'))return;
  const spec = patterns[a.id];
  const cue = !!a.cue && !a.red;
  const power = cue ? 1.26 : a.red ? pose.heat * 1.18 : pose.heat * 0.666;
  const w = e.model;
  let heel, tip;
  root.updateMatrixWorld(true);
  const blade = m[w === 'Glass' ? 'Moonblade' : w === 'Warden' ? 'LastMoon' : w + 'Fang'];
  const joint=basinSocket(item,place)||arcadeSocket(item,place)||turtleSocket(e,m,place)||poleStarSocket(e,m,place)||whaleSocket(e,m,place)||bellSocket(e,m,place)||
    eclipseSocket(e,m,place)||orrerySocket(e,m,place)||anchoriteSocket(m,bellHand,place)||
    lowerSocket(e,m,place)||(sockets[w]&&joints(e,m,place));
  if(joint) ({heel,tip}=joint);
  else if (blade && !(w === 'Bastion' && a.id === 'bash')) {
    const l = w === 'Warden' ? 1.62 : w === 'Glass' ? 1 : 0.777;
    heel = place(blade, 0, 0, 0.23 * l);
    tip = place(blade, 0, 0.45 * l, 1.77 * l);
  } else if (w === 'Hauler') {
    heel = place(m.HaulerHook, 0, 0, 0);
    tip = place(m.HaulerHook, 0.04, 0.36, 0.473);
  } else if (w === 'Twins') {
    const hands=gateHands(a.id);
    const arm = m['TwinsFist' + ((hands[0] ?? e.side) > 0 ? 'R' : 'L')];
    heel = place(arm, 0, -0.212, 0);
    tip = place(arm, 0, -0.858, 0);
    if(hands.length===2){
      const right=m.TwinsFistR;
      heel=mixPin(heel,place(right,0,-.212,0));
      tip=mixPin(tip,place(right,0,-.858,0));
    }
  } else if (w === 'Snail') {
    heel = place(m.SnailShell, 0, 0, 0);
    tip = place(m.SnailShell, 0, 0.16, 0.57);
  } else if (w === 'Bastion') {
    heel = place(m.BastionArmL, 0.18, -0.79, 0.82);
    tip = place(m.BastionArmL, 0.18, 0.362, 0.89);
  } else if (w === 'Hound') {
    heel = place(m.HoundHead, 0, -0.11, 0.58);
    tip = place(m.HoundHead, 0, -0.32, 1.31);
  } else if (w === 'Beetle') {
    heel = place(m.BeetleCarapace, 0, 0.21, 0.23);
    tip = place(m.BeetleCarapace, 0, 0.11, 0.733);
  } else if (w === 'Cantor') {
    heel = place(m.CantorArmR, 0.09, 0.27, 0.585);
    tip = place(m.CantorArmR, 0.09, 0.96, 0.583);
  } else if (w === 'Crane') {
    heel = place(m.CraneBody, 0, 0.77, 0.81);
    tip = place(m.CraneBody, 0, 0.546, 1.642);
  } else {
    heel = place(root, 0, 0.09, 0.218);
    tip = place(root, 0, 0.119, 0.635);
  }
  const type = spec.type === 'ward' ? 2 : a.red ? -1 : cue ? 1 : 0;
  u.wick.value.set(tip.x, tip.z, tip.y, power);
  u.tang.value.set(heel.x, heel.z, heel.y, type);
  const accents = joint?.accents || [];
  if (cue || a.red) {
    for (const side of w==='Twins' ? gateHands(a.id) : [-1, 1]) {
      if (w === 'Hound') accents.push(place(m.HoundHead, 0.811 * side, 1.461, 0.392));
      else if (w === 'Twins') accents.push(place(m['TwinsFist' + (side > 0 ? 'R' : 'L')], 0, -0.89, 0));
      else if (w === 'Beetle') accents.push(place(m.BeetleCarapace, side * 0.295, 0.421, 0.14));
      else if (w === 'Crane')
        accents.push(place(m['CraneWing' + (side > 0 ? 'R' : 'L')], side * 1.71, 0.221, -0.286));
    }
  }
  windups.push({ e, a, spec, tip, heel, cue, pose, power, accents });
  if (power > 0.15) beams.push({ ...tip, w: cue ? 1.96 : power * 1.37, wick: true });
}

// All views use the same carrier, including the pose sampled for the blade
// and the actor reflected in the water. The pivots remain separate from
// the transform that restores each quantized mesh.
export function fitSeedKeeper(nodes, kit, material) {
  const hero=kit.getObjectByName('Pilgrim');
  const joints=['Mantle','ArmR','ArmL','Moonblade','ThighL','ThighR','ShinL',
    'ShinR','Visor','SilkL','SilkR'];
  const body=['PaintedFace','Corneas','LashesAndDrops','GinkgoPin','LinenWrap','RedCowl','SeedBasket',
    'LinenSleeveL','LinenSleeveR','TemperedEdge','BreechesL','BreechesR',
    'BoundBootL','BoundBootR','FoldL','FoldR'];
  if (!hero || joints.some(k=>!hero.getObjectByName(k)) ||
      body.some(k=>!hero.getObjectByName(k)?.isMesh))
    throw Error('Missing seed carrier surface or joint');
  const retired=new Set();
  hero.traverse(o=>{
    if (!o.isMesh) return;
    if (!['position','normal','color','uv'].every(k=>o.geometry.hasAttribute(k)))
      throw Error('Missing seed carrier vertex data for '+o.name);
    if (o.name==='PaintedFace' || o.name==='Corneas') {
      const g=o.geometry, {uv1,color_1}=g.attributes;
      if (uv1?.itemSize!==2 || color_1?.itemSize!==4 ||
          uv1.count!==g.attributes.position.count || color_1.count!==uv1.count)
        throw Error('Missing portrait coordinates or blend for '+o.name);
      g.setAttribute('portraitUV',uv1);
      g.setAttribute('portraitMix',color_1);
    }
    if (['PaintedFace','Corneas','LashesAndDrops'].includes(o.name)) {
      const g=o.geometry, lid=g.morphAttributes.position?.[o.morphTargetDictionary?.Blink];
      if (!g.morphTargetsRelative || lid?.count!==g.attributes.position.count)
        throw Error('Missing eyelid shape for '+o.name);
      g.setAttribute('lidTravel',lid);
    }
    if (o.name==='GinkgoPin') {
      const g=o.geometry;
      if (!g.hasAttribute('uv1')) throw Error('Missing hair directions');
      g.setAttribute('combUV',g.attributes.uv1);
    }
    retired.add(o.material);
    o.material=material;
  });
  for (const m of retired) if (m!==material) m.dispose();
  const mantle=hero.getObjectByName('Mantle');
  mantle.userData.restHeight=mantle.position.y;
  nodes.Pilgrim=hero;
}

// Quantization folds a childless node's offset into its mesh transform.
// Restore the original Sculta group pivot without moving any vertices.
export function mount(scene, model, light, stage, keeperKit, spring=false) {
  const nodes = {},
    leaves = [],
    unused = new Set();
  const environment = light.material();
  model.traverse((o) => {
    if (o.isMesh) {
      unused.add(o.material);
      o.material = environment;
      if (origins[o.name]) leaves.push(o);
    }
  });
  for (const m of unused) m.dispose();
  for (const mesh of leaves) {
    const pivot = new T.Group();
    pivot.position.fromArray(origins[mesh.name]);
    pivot.name = mesh.name;
    mesh.name += '_surface';
    mesh.position.sub(pivot.position);
    mesh.parent.add(pivot);
    pivot.add(mesh);
  }
  model.traverse((o) => {
    if (o.name) nodes[o.name] = o;
  });
  if (spring) fitMarten(nodes,keeperKit,environment);
  else if (keeperKit) fitSeedKeeper(nodes, keeperKit, environment);
  scene.add(model);
  const dockWinch=mountDockWinch(nodes.Winch,light);
  const pierColour=pierPalette(nodes);
  nodes.Actors.visible = false;
  const minuteMat = light.material(0);
  nodes.VigilMinute.traverse((o) => {
    if (o.isMesh) o.material = minuteMat;
  });

  function make(name, kind = 1) {
    // The original city contains a clock node named Orrery and a light
    // named Eclipse. Cast roots always come from their own model kit.
    const prototype=bestiary[name]?.delta ? stage.parts[name] : nodes[name] || stage.parts[name];
    if(!prototype) throw Error('Missing Sculta prototype '+name);
    const root = spring&&name==='Pilgrim'?cloneMarten(prototype):prototype.clone(true);
    if(kind===1&&name==='BackCityTurtle')seatTurtle(root);
    if(kind===1&&(name==='BrassWhale'||name==='Carillon'))coatInstruments(root,name);
    root.visible = true;
    const parts = {},
      mat = light.material(kind);
    if (spring && name==='Pilgrim' && kind===1) mat.defines={...mat.defines,SPRING_MARTEN:1};
    if (spring && name==='Orchardist') mat.defines={...mat.defines,SPRING_PRUNER:1};
    if (spring && name==='Shanshui'){
      fitSpringScribe(root);
      mat.defines={...mat.defines,SPRING_SCRIBE:1};
      mat.uniforms.soak={value:0};
      mat.uniforms.paperAir={value:0};
    }
    if (spring && name==='NailSeal'){
      fitSpringSeal(root);
      mat.defines={...mat.defines,SPRING_NAIL_SEAL:1};
    }
    if (spring && ['Kite','Radical','Seedling'].includes(name))
      mat.defines={...mat.defines,SPRING_CRITTER:1};
    root.traverse((o) => {
      if (o.isMesh) {
        o.material = mat;
        // The mirror floor has a separate render pass. No ground mesh
        // belongs to this layer, including the opening's freestanding glass.
        if (kind > 0) o.layers.enable(2);
      }
      if (o.name) parts[o.name] = o;
    });
    if (name==='Pilgrim' && kind===1 && parts.Corneas && light.portraitMaterial) {
      parts.PaintedFace.material=parts.Corneas.material=light.portraitMaterial(mat,'skin');
      parts.LashesAndDrops.material=light.portraitMaterial(mat,'lashes');
      parts.GinkgoPin.material=light.portraitMaterial(mat,'hair');
    }
    scene.add(root);
    return { root, parts, mat };
  }

  // Static lamps are read back from the emissive Sculta vertices themselves.
  // Grouping close emitters lets the same flames inform local light and motes.
  model.updateMatrixWorld(true);
  for(const [name,masks] of Object.entries(oldThresholdRails)){
    nodes[name]?.traverse(o=>{if(o.isMesh)trimTownCanopy(o,masks);});
  }
  for(const name of ['HavenFoundation','HavenStone']){
    nodes[name]?.traverse(o=>{if(o.isMesh)trimTownCanopy(o,townGalleries[name]);});
  }
  // The old foreground tree sheet covered the east-dyke cuts even when the
  // character's collision was clear. Set the grove's outer edge back; keep
  // the inner stand, shrine lamps, and the physical tree obstacles intact.
  nodes.GroveFresco?.traverse(o=>{if(o.isMesh)retreatDykeGrove(o);});
  const neckStand=[];
  for(const n of [nodes.GroveFresco,nodes.HuntFresco])n?.traverse(o=>{
    if(!o.isMesh)return;
    const old=o.geometry;
    if(retreatDykeGrove(o,range=>beastCrownObstructs(range,(x,y)=>section(beastCrossing,x,y)))){
      neckStand.push({o,old,newer:o.geometry});o.geometry=old;
    }
  });
  let neckOpen=false;
  const retiredOil=oilFixtures(nodes),openPress=oilClearance(nodes,stage.parts);
  const groveLamp=groveFixtures(nodes),clearBank=groveClearance(nodes,stage.parts);
  const market=havenFixtures(nodes);
  const retiredPier=new Set();
  for(const prop of [nodes.DocksProp0,nodes.DocksProp1,nodes.DocksProp2,
    nodes.DocksFoundation,nodes.DocksFresco,nodes.DocksStone])
    prop?.traverse(o=>{if(o.isMesh)retiredPier.add(o);});
  const clusters = new Map(),
    v = new T.Vector3();
  for (const part of model.children) {
    if (part === nodes.Actors || part === nodes.Steps) continue;
    part.traverse((o) => {
      if (!o.isMesh || o.parent === nodes['Way' + lift.id] ||
          (o.parent?.name?.startsWith('Way') && !lanes.includes(Number(o.parent.name.slice(3))))) return;
      const retiredNeckLamp=o===nodes.Way10||o.parent===nodes.Way10||o.parent?.parent===nodes.Way10;
      const oldOilLamp=retiredOil.has(o);
      const oldPierLamp=retiredPier.has(o);
      const oldMarket=market.masks.get(o)||0;
      const a = o.geometry.attributes;
      for (let k = 0; k < a.position.count; k += 3) {
        const g = 1 - a.uv.getY(k);
        if (g < 0.623) continue;
        v.fromBufferAttribute(a.position, k).applyMatrix4(o.matrixWorld);
        if (v.y < -0.95) continue;
        const cool = a.color.getZ(k) > a.color.getX(k) * 1.37;
        const oldWood=groveLamp(o,v);
        const key = [Math.round(v.x / 1.726), Math.round(v.z / 1.79), Math.round(v.y / 2.776),+cool,+retiredNeckLamp,+oldOilLamp,+oldPierLamp,oldMarket,oldWood].join('/');
        if (!clusters.has(key)) clusters.set(key, { x: 0, y: 0, z: 0, cool, n: 0, retiredNeckLamp, oldOilLamp, oldPierLamp, oldMarket, oldWood, sources: [] });
        const q = clusters.get(key);
        if (q.sources.at(-1) !== o) q.sources.push(o);
        q.x += v.x;
        q.y += v.z;
        q.z += v.y;
        q.n++;
      }
    });
  }
  // The first city shares coordinates with the river districts. Keep the
  // owners of each glow outside the render receipt. A cutaway can hide a
  // lamp, a whole district or just one of two meshes feeding the same glow.
  const sources = [...clusters.values()].map(q => q.sources);
  function visibleSource(o) {
    for (; o && o !== model; o = o.parent) if (!o.visible) return false;
    return o === model;
  }
  const lamps = [...clusters.values()].map((q) => ({
    x: q.x / q.n,
    y: q.y / q.n,
    z: q.z / q.n,
    retiredNeckLamp:q.retiredNeckLamp,
    oldOilLamp:q.oldOilLamp,
    oldPierLamp:q.oldPierLamp,
    oldMarket:q.oldMarket,
    oldWood:q.oldWood,
    w: (q.cool ? -1 : 1) * clamp(0.613 + Math.log2(q.n + 1) * 0.162, 0.665, 2.116),
  }));
  const wheels = [
    'Winch',
    'HollowWheel',
    'FurnaceWheel',
    'NaveWheel00',
    'NaveWheel01',
    'NaveWheel20',
    'NaveWheel21',
  ].map((k) => nodes[k]);
  const props = places.flatMap((o) =>
    o.props.map(([x, y, r, type], j) => {
      const mesh = nodes[o.id + 'Prop' + j],
        mat = light.material();
      mat.side = T.FrontSide;
      mat.transparent = true;
      mat.depthWrite = true;
      mesh.traverse((v) => {
        if (v.isMesh) v.material = mat;
      });
      return { x: o.x + x, y: o.y + y, r, type, mat, mesh };
    }),
  );
  const scenery = light.material();
  const huntFires = [nodes.HuntWick0, nodes.HuntWick1];
  const far = Array.from({ length: 27 }, (_, k) => {
    const m = nodes.Vista.clone(true);
    m.traverse((v) => {
      if (v.isMesh) v.material = scenery;
    });
    scene.add(m);
    const x = ((k % 5) - 2) * 25.83 + 5.3 * cos(k * 8),
      y = (Math.floor(k / 5) - 2.52) * 29.645 - 5 + 2 * sin(k);
    m.position.set(x, -3.021 + 1.421 * cos(k * 7.251), y);
    m.rotation.y = 0.28 * sin(k * 8.418);
    m.scale.setScalar(1.242 + 0.28 * cos(k * 5.871));
    return { m, x, y };
  });
  const hero = make('Pilgrim'),
    spirit = make('Pilgrim', 2),
    sister = make('Pilgrim', 3),
    merchant = make('Keeper');
  hero.root.traverse((o) => {
    if (o.isMesh) o.layers.enable(1);
  });
  const ghosts = Array.from({ length: 4 }, () => make('Pilgrim', 2));
  const borrowedFlowers=spring?[spirit,sister,...ghosts].map(a=>a.parts.StolenSpring):[];
  const chippedRim=spring?new T.Vector3():null;
  const reactors = Array.from({ length: 2 }, () => ({ stand: make('Altar'), jewel: make('Seal'), bronze: make('AnswerBell') }));
  const statue = make('Shade'),
    homeScene = make('Threshold', 0),
    mother = make('Lamplighter');
  const departing = make('PaperBird'),
    city = make('Nocturne', 0),
    mirror = make('Palimpsest', 0);
  const unique = { Crown: 'Seal', Bower: 'Testament', Crypt: 'Engraving', Hollow: 'KeepsakeChest' };
  const propsItems = Object.fromEntries(
    Object.keys(objects)
      .filter((k) => !['Haven', 'Chapel'].includes(k))
      .map((id) => [id, make(unique[id] || 'Altar')]),
  );
  const ceramics = [],
    pool = {},
    seen = new Set(),
    active = [];
  function getActor(e) {
    const list = pool[e.model] || (pool[e.model] = []);
    let item = list.find((i) => !seen.has(i));
    if (!item) {
      item = e.mirror ? make('Pilgrim', 4) : make(e.model);
      list.push(item);
    }
    seen.add(item);
    active.push({ item, e });
    return item;
  }
  const dock=rigDock(make);
  let phantom,groveWellTuning=null;
  const plant=groundLatch();
  // A historical grip samples the same hillside as its living shoulder.
  let page=null;
  const edgePose=(arm,p,t,source,ago,reduced)=>
    pilgrim(arm,p,t,1,0,null,null,true,spring?{source,ago,reduced,fight:!page||page.combat,scroll:page}:null);
  const moon=moonSampler(hero,edgePose,place);
  const martenFx=spring?springMartenFx(hero,edgePose,place):null;
  const pinClash=spring?bindClash(springGuardSocket,arm=>raisedEdge(arm,place)):null;
  const pinSeal=spring?bindSealPrint(lowerSocket,place):null;
  function draw(s, t, frame) {
    page=frame.scroll||null;
    let clash=null,sealPrint=null,brushTip=null;
    const { center, mode, subject } = frame,
      x = center.x,
      z = center.z;
    const width = center.w * 0.5,
      depth = center.depth;
    const room = areas[frame.room];
    if(room.id==='Grove'||s.id==='Grove'){
      if(!groveWellTuning)groveWellTuning=installGroveWellTone(nodes);
      groveWellTuning(!!s.tide);
    }
    const inView = (a, b, r = 4) => Math.abs(a - x) < width + r && Math.abs(b - z) < depth + r;
    const title = mode === 'title',
      film = mode === 'film' || mode === 'ending';
    const p = subject || s.p;
    const grip=spring&&!subject&&!frame.actors&&pressGrip(s);
    const cover = [p, ...s.enemies.filter(e=>e.targetable!==false)];
    for (const o of places)
      nodes[o.id].visible =
        film || title ? !frame.wardrobe && !frame.home && !frame.river && o.id === room.id :
          (!s.tide || (o.id !== 'Steps' && streets.includes(o.id))) && inView(o.x, o.y, 22.031);
    if (s.id==='Opera' && !s.fight && p.y<-44.77) nodes.Hunt.visible=false;
    const raise = frame.sluice ?? (raised(s) ? 1 : 0);
    if (frame.sluice != null) nodes.Mirror.visible = true;
    const showNeck=beastNeckLive(s,frame);
    if(showNeck!==neckOpen){
      neckStand.forEach(({o,old,newer})=>{o.geometry=showNeck?newer:old;});
      neckOpen=showNeck;
    }
    // Long bridges have separate pivots and a shared metre-space parent.
    for (const link of roads)
      nodes['Way' + link.id].visible = !(showNeck&&link.id===10) && (!film||frame.quay===true&&link.id===0) && !title && (!s.tide || lanes.includes(link.id)) && inView(link.center.x, link.center.y, 13.6);
    const span = nodes['Way' + lift.id];
    if (frame.sluice != null) span.visible = true;
    span.position.y = (raise - 1) * 7.315;
    nodes.WindDrumEast.rotation.z = raise * 9.741;
    nodes.WindDrumWest.rotation.z = -raise * 9.741;
    for (const { m, x, y } of far) m.visible = inView(x, y, 18.4) && (!film || y < z - 10);
    for (const q of props) {
      const d = q.type === 'tree' ? 2.484 : q.type === 'bell' ? 1.181 : 1.421;
      const overlap = cover.some(
        (v) => abs(v.x - q.x) < q.r * d + 0.387 && v.y < q.y + 0.331 && v.y > q.y - q.r * (d * 1.753 + 0.845),
      );
      q.mat.uniforms.pier.value = overlap ? (q.type === 'tree' ? 0.018 : 0.118) : 1;
      q.mesh.visible = !film || (!overlap && !(q.y > z + 2.6 && abs(q.x - x) < width + 0.742));
    }
    if (s.tide) nodes.DocksProp0.visible = false;
    const refit=wharfLook(s,frame);
    nodes.DocksStone.visible=!refit;
    const modernDock=!!(refit&&s.tide.voyage&&s.tide.chronicle?.modern);
    const marketCut=market.apply(s,frame);
    pierColour(modernDock);
    if(modernDock)nodes.DocksProp1.visible=false;
    dockWinch(s,frame,refit,modernDock);
    nodes.DocksFoundation.visible=nodes.DocksFresco.visible=!(refit&&s.tide.voyage);
    if (splitLive(s)&&!film&&!title) nodes.GroveProp3.visible=false;
    const wood=grovePresent(s,frame);
    nodes.GroveFoundation.visible=nodes.GroveFresco.visible=nodes.GroveStone.visible=!wood;
    if(wood)nodes.GroveProp0.visible=nodes.GroveProp1.visible=nodes.GroveProp2.visible=false;
    const embers = s.fight?.lamps || (s.tide?.ledger.hunt ? [0, 0] : [1, 1]);
    for (let j = 0; j < 2; j++) huntFires[j].visible = !!embers[j];
    const oilCourt=refitOilCourt(s,frame,nodes);
    const pressOpen=showNeck&&!!s.p.groveRoot;
    clearBank.restore();
    openPress(pressOpen,showNeck&&!s.panel&&!s.fight&&(s.id==='Steps'||s.id==='Grove'||s.id==='Haven'));
    const bell = nodes.Chime;
    const end = s.cut?.name === 'strike' || s.cut?.name === 'sever' || s.cut?.name === 'whisper';
    // Each hand has a real Sculta pivot. The clock winds back after the bells
    // appear, then stops when the last decision is made.
    const dial = s.fight?.id === 'Crown' ? s.fight.dial : null;
    const minute = dial ?? (end || s.ending ? 0 : -0.638 - t * 0.028);
    nodes.VigilMinute.rotation.y = minute;
    minuteMat.uniforms.wick.value.w = 0;
    const toll = s.fields.find((f) => f.kind === 'dial');
    if (toll) {
      const { x, y, a } = toll;
      minuteMat.uniforms.wick.value.set(
        x + 7.35 * cos(a),
        0.157,
        y + 7.35 * sin(a),
        (toll.cue ? 1.51 : toll.red ? 1.14 : 0.822) *
          clamp(toll.t / 0.267) *
          clamp((toll.life - toll.t) / 0.213),
      );
      minuteMat.uniforms.tang.value.set(x, 0.131, y, toll.red ? -1 : toll.cue ? 1 : 0);
    }
    nodes.VigilHour.rotation.y = 2.424 + minute / 12;
    bell.rotation.x = (end ? 0.241 : 0.044) * sin(t * (end ? 4.76 : 1.059));
    nodes.Clapper.rotation.x = (end ? 0.783 : 0.123) * sin(t * (end ? 5.293 : 1.354));
    nodes.Clapper.position.y = -3.39 - (s.cut?.name === 'sever' ? min(6, s.cut.t * s.cut.t * 3.4) : 0);
    for (let k = 0; k < wheels.length; k++) wheels[k].rotation.z = (k % 2 ? 1 : -1) * t * (0.093 + k * 0.008);
    const opening=firstPerformance(s,frame);
    const pace=!spring&&!opening&&combatGait(s,p,frame);
    const returned=spring&&rootReady(s);
    const acting=spring?{fight:!!s.fight,returned,inspect:!!subject,reduced:!!frame.reduced,sight:frame.sunrise||null,scroll:page}:null;
    let body=stage.keel?.braced?.(s,p,frame)||p,actorTime=t;
    if(spring&&s.panel){
      const m=s.panel,preview=subject&&m.lookAt&&m.pose===-2;
      const scene=preview?'Aurora':springPage(s,returned);
      if(scene){
        const age=max(0,(m.elapsed||0)-(preview?m.since:0));
        acting.story=springBeat(scene,age,returned,frame.reduced);
        // Dialogue freezes the journey, but both the paper and the 3D
        // actor have a one-second phrase. Don't change the saved actor.
        if(!preview){
          body={...body,speed:0,dodge:null,swing:null,charge:0};
          if(!frame.reduced)actorTime+=min(1,age);
        }
      }
    }
    pilgrim(hero,body,actorTime,subject?.scale||1,s.death?clamp(s.death/.68):0,
      opening?courierWeight(p):null,pace,false,acting);
    if(spring)poseMartenInteract(hero,s,frame,body);
    if(spring)poseMartenPetal(hero,s,frame,body);
    if(grip)rideSeal(hero.root,grip,frame.reduced,hero.parts,p);
    if(frame.scroll)poseScrollSign(hero,frame.scroll,s.now,frame.reduced,body,stage.scrollTiles);
    if(spring){
      // Canal mirror temporarily adds its private layer to visible meshes.
      // After the root opens the stolen blossom lives in the reflection.
      const petals=hero.parts.StolenSpring;
      for(const flower of borrowedFlowers)flower.visible=!returned;
      if(returned)petals.layers.disableAll();
      else {petals.layers.set(0);petals.layers.enable(1);petals.layers.enable(2);}
    }else if(!s.fight&&!s.cut&&!s.death)stoopAtCarrier(p,hero);
    hero.stride=null;
    if(pace)landCombatStep(s,p,hero,pace);
    if(!spring&&!opening&&readStride(s,p,frame)){
      const legs=[hero.parts.ShinL,hero.parts.ShinR];
      for(const leg of legs)leg.updateWorldMatrix(true,false);
      const raw=strideContact(p,legs.map(v=>v.matrixWorld.elements));
      const loads=stanceFractions(raw.boots);
      let contact=raw;
      if(loads.some(v=>v>.004)){
        // Extend the stance instead of dropping the whole body to chase
        // the older airborne pose. The two feet cross-fade at contact.
        for(const [i,side] of ['L','R'].entries()){
          hero.parts['Thigh'+side].rotation.x*=1-.34*loads[i];
          legs[i].rotation.x*=1-.68*loads[i];
          legs[i].updateWorldMatrix(true,false);
        }
        contact=strideContact(p,legs.map(v=>v.matrixWorld.elements));
      }
      const targets=plant(s,p,contact.boots),thighs=[hero.parts.ThighL,hero.parts.ThighR];
      const baseline=contact;
      const slide=targets.map((a,i)=>a?{...holdPlantedFoot(thighs[i],legs[i],a),anchor:[a.x,a.y],weight:a.weight}:null);
      if(slide.some(q=>q?.moved)){
        const check=()=>strideContact(p,legs.map(v=>v.matrixWorld.elements));
        const gap=q=>abs(min(...q.boots.map(v=>v.error))+q.lift-.014);
        const limit=max(.021,gap(baseline)+.012);
        contact=check();
        if(gap(contact)>limit){
          // A horizontal correction must not bring back airborne feet.
          // Retract only the new angle, against the same actual grade.
          const before=thighs.map((o,i)=>[o.rotation.x-(slide[i]?.pitch||0),o.rotation.z-(slide[i]?.roll||0)]);
          let strength=1;
          for(const k of [.56,.26,0]){
            for(let j=0;j<2;j++){
              if(!slide[j]?.moved)continue;
              const q=slide[j],rot=thighs[j].rotation;
              rot.x=before[j][0]+k*q.pitch;rot.z=before[j][1]+k*q.roll;
              legs[j].updateWorldMatrix(true,false);
            }
            contact=check();strength=k;
            if(gap(contact)<=limit)break;
          }
          for(const [i,q] of slide.entries()){
            if(!q?.moved)continue;
            q.pitch*=strength;q.roll*=strength;q.moved=strength>0;
            q.after=Math.hypot(q.anchor[0]-contact.boots[i].x,q.anchor[1]-contact.boots[i].y);
          }
        }
      }
      hero.root.position.y+=contact.lift;
      hero.stride={...contact,rawErrors:raw.boots.map(b=>b.error),unplanted:raw.boots.map(b=>[b.x,b.y]),
        slide,phase:p.walk,floor:p.floor||0,velocity:p.speed};
    }else plant(s,p,null);
    hero.root.visible = !frame.hide && (!s.tide?.relaying || !!frame.wardrobe);
    hero.parts.Moonblade.visible = !(
      frame.home || frame.wake?.meal || frame.wake?.answer ||
      frame.give != null || frame.houndGate ||
      frame.river ||
      (film && ['whisper', 'garden', 'vow', 'tomb', 'forge', 'temple'].includes(s.cut?.name))
    );
    if (frame.ferry) {
      hero.parts.ArmR.rotation.x = -0.532 - 0.49 * frame.ferry;
      hero.parts.Moonblade.rotation.y = 0.269 + 0.721 * frame.ferry;
      hero.parts.Visor.rotation.x = 0.337 - 0.39 * frame.ferry;
    }
    // A carried flower, a wall or a seat can still turn the hilt after
    // the base pose. Close the same fingers around its final orientation.
    if(spring&&(frame.ferry||page||frame.petalClasp||grip))
      setGrip(hero.parts,hero.gripFraction);
    if (frame.give != null) {
      hero.parts.ArmR.rotation.x = -.291 - .744*sin(PI*frame.give);
      hero.parts.Visor.rotation.x = .157+.279*sin(PI*frame.give);
    }
    if(frame.houndGate){
      const q=frame.houndArrival;
      hero.parts.ArmR.rotation.x=-.28-1.14*q.pulse;
      hero.parts.Visor.rotation.x=.1+.18*q.listening;
    }
    const reply=frame.wake?.answer?.gesture;
    if(reply&&!frame.hide){
      hero.parts.ArmR.rotation.x=-.28-1.08*reply.hand+.15*reply.release;
      hero.parts.ArmR.rotation.z=-.091+.18*reply.hand;
      hero.parts.Visor.rotation.x=.17+.19*reply.hand;
    }
    const rehear=!film&&!title&&!frame.wardrobe?tubeGesture(s,frame.reduced):0;
    if(rehear){
      hero.parts.ArmL.rotation.x-=.92*rehear;
      hero.parts.Visor.rotation.x+=.24*rehear;
    }
    poseOffer(s,hero,frame,place,handSignal);
    stage.keel?.steady?.(s,hero,frame,place);
    const twins = spring?springGhosts(p,s.fx,frame.reduced):s.fx.filter((q) => q.kind === 'ghost').slice(-4);
    ghosts.forEach((g, i) => {
      const f = twins[i];
      if (!f || subject || s.tide?.relaying) {
        g.root.visible = false;
        return;
      }
      pilgrim(g, { ...p, floor: f.floor, a: f.a, x: f.x, y: f.y, dodge: true, swing: null }, t - f.t,1,0,null,null,false,spring?{...acting,source:p,ago:f.t}:null);
      if(!s.fight&&!s.cut&&!s.death)stoopAtCarrier(f,g);
      g.mat.uniforms.fade.value = (spring?(i?.079:.126):.402) * (1 - f.t / f.time);
      g.mat.depthWrite = false;
    });
    if ((!subject || frame.wardrobe) && p.clone > 0) {
      pilgrim(spirit, { ...p, x: p.x - 0.77, y: p.y + 0.571 }, t - 0.066,1,0,null,null,false,spring?{...acting,source:p,ago:.066}:null);
      spirit.mat.depthWrite = false;
      spirit.mat.uniforms.fade.value = 0.463 * min(1, p.clone * 4);
    } else spirit.root.visible = false;
    if ((!subject || frame.wardrobe) && p.twin > 0) {
      pilgrim(sister, { ...p, x: p.x + 0.837, y: p.y + 0.493 }, t - 0.124,1,0,null,null,false,spring?{...acting,source:p,ago:.124}:null);
      sister.mat.depthWrite = false;
      sister.mat.uniforms.fade.value = 0.48 * min(1, p.twin * 4);
    } else sister.root.visible = false;
    for (const item of active) item.item.root.visible = false;
    active.length = 0;
    seen.clear();
    const poses = frame.actors || s.enemies;
    const windups = [],
      beams = [], falls=[];
    if(phantom)phantom.root.visible=false;
    const scale=frame.actors?null:balanceWitness(s);
    for (const e of poses) {
      if(e.model==='Rulekeeper'&&e.phaseTime>0)continue;
      if(e.model==='SiltWarden'&&e.targetable===false)continue;
      const item = getActor(e);
      let pose = gesture(e);
      if(spring&&e.model==='Orchardist')pose={...pose,prunerPartner:p,prunerBlade:hero.parts.Moonblade};
      if(grip&&grip.owner===e.id)pose={...pose,pressGrip:grip,pressTarget:p};
      if(e.model==='SiltWarden'||e.model==='StarSurveyor')pose=poleStarRead(s,e,pose);
      if(scale&&(e.id===scale.owner.id||e.id===scale.peer.id)){
        const z=scale.mark,loaded=clamp(z.t/z.wind),drive=clamp((z.t-z.wind)*10.36);
        const coiling=e.id===scale.owner.id;
        pose={...pose,load:loaded*(1-drive*.75),drive:drive*(coiling?.18:.91),
          twist:loaded*(coiling?-.54:.92),release:drive,follow:drive*.6};
      }
      act(e, item, t, pose,frame.reduced,opening&&s.fight?.key==='pier',s.fight?.rookRails===1,
        s.id==='Hunt'&&s.fight?.key==='watch');
      if(frame.scroll?.won&&frame.actors&&e.model==='Shanshui')
        poseScrollBrush(item,frame.scroll,s.now,frame.reduced);
      if(pinClash&&e.model==='Orchardist')
        clash=pinClash(s,e,hero.parts.Moonblade,item.parts.OrchardistArmR);
      if(e.model==='CaseCrab')poseCaseCrab(s,e,item,frame.reduced);
      if(e.model==='KilnOx')halfBowlPose(e,item);
      if(e.model==='BackCityTurtle')poseTurtle(s,e,item,frame.reduced);
      if(e.model==='Prism'||e.model==='Lens'||e.model==='Comet')poseArcade(s,e,item,frame.reduced,stage.actorBatch);
      if(e.model==='Lune')poseBasin(s,e,item,frame.reduced);
      if(e.model==='Cog'||e.model==='Spring'||e.model==='Pendulum'||e.model==='Magnet')poseEscapement(s,e,item,frame.reduced);
      if(e.model==='Fox'||e.model==='Otter')poseIcePaws(s,e,item,frame.reduced);
      if(e.model==='Musk'||e.model==='Icicle')poseSummit(s,e,item,frame.reduced);
      const bellHand=e.model==='Anchorite'&&poseAnchorite(s,e,item,pose,frame.reduced);
      if(e.model==='BrassWhale'){
        const outlets=poseWhale(s,e,item,frame.reduced);
        if(outlets)ventWhale(item,outlets,beams,place);
      }
      const answer=e.model==='Carillon'&&poseBell(s,e,item,frame.reduced);
      if(e.model==='Eclipse')poseEclipse(s,e,item,frame.reduced);
      if(e.model==='Orrery')poseOrrery(s,e,item,frame.reduced);
      if(e.model==='Eclipse'||e.model==='Orrery')settleSkyFeet(e,item);
      if(frame.houndArrival&&e.model==='Hound'&&!e.arrivalPose){
        const q=frame.houndArrival,m=item.parts,plant=q.land;
        const gather=q.load*(1-q.push);
        m.HoundFrontR.rotation.x-=.78*gather+1.18*q.h-.38*plant;
        m.HoundFrontL.rotation.x-=.54*gather+.92*q.h-.29*plant;
        m.HoundRearR.rotation.x+=.71*q.h; m.HoundRearL.rotation.x+=.52*q.h;
        m.HoundSpine.position.y-=.23*gather+.30*plant;
        m.HoundHead.rotation.x-=.14*q.listening+.25*gather-.27*q.look;
        m.HoundJaw.rotation.x+=.45*plant+.41*q.look*(1-q.stop);
      }
      if (frame.strike && e.model === 'Hound') {
        const beat = frame.strike, m = item.parts;
        const paw = (t) => Math.sin(PI*clamp((beat-t+.357)/.357))**2;
        const rise = Math.sin(PI*clamp((beat-2.46)/1.086));
        m.HoundFrontR.rotation.x -= 1.24*paw(.564)+1.241*rise;
        m.HoundFrontL.rotation.x -= 1.24*paw(1.167)+.741*rise;
        m.HoundRearR.rotation.x += 1.12*rise;
        m.HoundRearL.rotation.x += .748*rise;
        m.HoundSpine.rotation.x += .237*sin(2*PI*clamp((beat-2.456)/1.086));
        m.HoundSpine.position.y -= .275*paw(2.51)+.347*paw(3.74);
        m.HoundJaw.rotation.x += .897*paw(1.94)+.74*rise+.39*paw(5.49);
        m.HoundHead.rotation.x -= .32*paw(1.94)+.303*rise;
      }
      const veil=spring&&item.mat.uniforms.soak?faintBrush(s,e):0;
      if(spring&&item.mat.uniforms.soak){
        item.mat.uniforms.soak.value=frame.reduced?.61*veil:veil;
        item.mat.uniforms.paperAir.value=e.paperAir||0;
        if(e.paperAir>=1)item.root.visible=false;
        if(veil>=.999&&!frame.reduced)item.root.visible=false;
      }
      if(veil<.72)drawHeat(item, e, pose, windups, beams, bellHand);
      else item.mat.uniforms.wick.value.w=0;
      if(pinSeal&&e.model==='NailSeal')sealPrint=pinSeal(s,e,item);
      if(spring&&e.model==='Shanshui'&&e.hp>0&&e.attack?.stage==='recover'){
        item.root.updateMatrixWorld(true);
        brushTip=lowerSocket(e,item.parts,place)?.tip;
      }
      if(answer)lightAnswer(item,answer,beams,place);
      if(pose.mark)lightPoleStar(s,e,item,pose.mark,beams,place);
      if(e.model==='Ark' && e.hp) {
        item.root.updateMatrixWorld(true);
        const m=item.parts;
        falls.push({from:place(m.ArkBoom,0,1.98,1.625),to:place(m.ArkLoad,0,.86,0),e});
      }
      if(e.image && e.hp && e.model==='Hart'){
        phantom ||= make('Hart',2);
        const copy={...e,...e.image,apparition:true,attack:null,speedNow:0,phaseTime:0};
        act(copy,phantom,t-.421,gesture(copy));
        phantom.mat.depthWrite=false;
        phantom.mat.uniforms.fade.value=.658*clamp(e.image.t*5)*clamp((7.16-e.image.t)*3);
      }
    }
    if(s.id==='Hunt'&&s.fight?.key==='watch')frameSluice(s,hero,active);
    const keeper = keep(s,frame,p);
    const home = spot('Haven');
    const carried = !!s.tide?.relaying && !frame.wardrobe;
    const handoff = frame.give == null ? 0 : sin(PI*frame.give);
    const gait = Math.min(1,(keeper?.speed || 0)*.22);
    const step = sin(t*10.786)*gait;
    merchant.root.visible = !!keeper || (!s.tide && inView(areas.Haven.x,areas.Haven.y));
    merchant.root.position.set(keeper?.x ?? home.x,(keeper?.floor || 0) + .046 +
      .161*abs(step)+(carried && p.dodge ? .151 : 0),keeper?.y ?? home.y);
    merchant.root.rotation.set(.163*gait+(carried && p.dodge ? .376 : 0),
      turnToThree(keeper?.a ?? (dist(p,home) < 7 ? direction(home,p) : 1.391)),
      .094*step-.194*handoff,'YXZ');
    merchant.parts.Lid.position.y = 1.81+.046*sin(t*2.757)+.143*abs(step);
    merchant.parts.Spoon.rotation.set(-.226+.486*sin(t*1.532)-.654*handoff-
      (carried && p.guard ? .847 : 0),.24+.492*handoff,-.148*sin(t*2.41)-.432*step);
    merchant.supper=null;
    if(frame.wake?.meal&&keeper?.target){
      const spoon=merchant.parts.Spoon,m=frame.wake.meal;
      merchant.parts.Lid.position.y=1.81+.028*m.quiet;
      const from=new T.Vector3().fromArray(spoonLip).normalize();
      merchant.root.updateWorldMatrix(true,false);
      const pivot=spoon.getWorldPosition(new T.Vector3());
      const dest=new T.Vector3(keeper.target.x,keeper.target.h,keeper.target.y);
      const aim=dest.clone().sub(pivot).applyQuaternion(merchant.root.quaternion.clone().invert()).normalize();
      spoon.quaternion.setFromUnitVectors(from,aim);
      const tip=spoon.localToWorld(new T.Vector3().fromArray(spoonLip));
      merchant.supper={touch:m.touch,bowl:m.cup,target:keeper.target,world:tip.toArray(),miss:tip.distanceTo(dest)};
    }
    frame.companion = keeper;
    if (merchant.root.userData.controlled !== carried) {
      merchant.root.userData.controlled = carried;
      merchant.root.traverse((o) => { if (o.isMesh) o.layers[carried ? 'enable' : 'disable'](1); });
    }
    statue.root.visible = !s.tide && inView(areas.Chapel.x, areas.Chapel.y) && s.fight?.id !== 'Chapel';
    const chapel = spot('Chapel');
    statue.root.position.set(chapel.x, 0.021, chapel.y);
    statue.root.rotation.y = 0.431;
    statue.parts.ShadeHelm.rotation.x = 0.367 + 0.081 * sin(t * 2.471);
    statue.parts.ShadeArmR.rotation.set(0.103, 1.257, 0.334);

    const cine = s.cut?.name,
      beat = s.cut?.t || 0;
    mirror.root.visible = !!frame.glass;
    if (frame.glass) {
      const rise = frame.glass.split,
        beat = frame.glass.t,
        shards = mirror.parts;
      const mx = room.x,
        mz = room.y - 3.28;
      mirror.root.position.set(mx, 0, mz);
      shards.Inscriptions.rotation.z = -t * 0.174 - rise * 1.007;
      for (let j = 0; j < 11; j++) {
        const a = ((j + 0.5) * PI * 2) / 11,
          k = clamp(rise * 2.39 - ((j * 17) % 11) * 0.078);
        const q = shards['Sliver' + j],
          spread = ease(k);
        q.position.set(
          cos(a) * spread * 2.845,
          2.631 + sin(a) * spread * 2.326 - 0.496 * k * k * k,
          spread * (0.633 + 0.33 * (j % 4)),
        );
        q.rotation.set(0.636 * k * sin(a), 1.285 * k * cos(a), k * 0.433);
        q.scale.setScalar(1 - 0.576 * spread);
      }
      for (const side of [-1, 1]) {
        beams.push({ x: mx + side * 3.756, y: mz, z: 3.454, w: 1.483 });
        beams.push({ x: mx + side * 2.817, y: mz + 0.672, z: 1.131, w: 1.139 });
      }
      beams.push({ x: mx, y: mz + 1.339, z: 2.388, w: -(0.577 + 2.463 * ease(beat)) });
    }
    city.root.visible = !!frame.river;
    if (frame.river) {
      const { x: cx, z: cz, u, track, heave } = frame.river;
      city.root.position.set(cx, 0, cz);
      city.parts.RiverBoat.position.x = -4.873 + track;
      city.parts.RiverBoat.position.y = -3.823 + heave;
      city.parts.Orrery.rotation.z = t * 0.041;
      city.parts.RiverBoat.rotation.z = 0.011 * sin(t * 1.68 + 0.446);
      for (const sign of [-1, 1]) {
        beams.push({ x: cx + sign * 19.068, y: cz + 8.172, z: 4.831, w: 2.273 });
        beams.push({ x: cx + sign * 5.341, y: cz - 10.194, z: 3.732, w: 1.831 });
      }
      for (const k of [-2.6, 2.1])
        for (const sign of [-1, 1]) {
          beams.push({
            x: cx - 4.873 + track + 1.446 * (0.9774 * k + 0.222 * sign),
            y: cz + 11.441 - 1.446 * (-0.211 * k + 1.026 * sign),
            z: -1.902 + heave,
            w: 1.792,
          });
        }
    }
    const lightkeeper = !!frame.home || (cine === 'whisper' && room.id === 'Bower');
    homeScene.root.visible = !!frame.home;
    mother.root.visible = lightkeeper;
    if (frame.home) {
      const f = frame.home,
        open = f.arrival ? ease((beat - 0.217) / 1.56) : 1;
      homeScene.root.position.set(f.x, 0, f.z);
      homeScene.parts.DoorEast.position.x = 1.031 + 1.823 * open;
      homeScene.parts.DoorWest.position.x = -1.031 - 1.331 * open;
      mother.root.position.set(f.x + 0.212, 0.026, f.z - 1.59 + open * 0.96);
      mother.root.rotation.y = -0.137;
      for (const side of [-1, 1]) {
        beams.push({ x: f.x + side * 2.78, y: f.z + 0.975, z: 2.56, w: 1.929 });
        beams.push({ x: f.x + side * 1.371, y: f.z - 2.467, z: 1.969, w: 1.476 });
      }
      beams.push({ x: f.x - 0.81, y: f.z - 2.77, z: 1.503, w: 2.8 });
    } else if (lightkeeper) {
      const place = spot('Bower');
      mother.root.position.set(place.x + 1.933, 0.066, place.y + 0.096);
      mother.root.rotation.y = -1.029 + 0.142 * sin(t);
    }
    if (lightkeeper) {
      const m = mother.parts;
      m.HearthMask.rotation.set(
        -0.092 + 0.136 * ease(beat * 0.763),
        -0.154 + 0.117 * sin(t * 2.713),
        0.087 + 0.091 * sin(t * 1.716),
      );
      m.FarewellArm.rotation.x = 0.792 - 0.89 * ease((beat - 0.934) * 0.796);
      m.FarewellArm.rotation.z = 0.277 * sin(t * 4.071);
      m.LanternArm.rotation.x = -0.205 + 0.115 * sin(t * 3.217);
      const v = mother.root.position;
      beams.push({ x: v.x + 0.67, y: v.z + 0.615, z: 0.742, w: 1.094 });
    }
    departing.root.visible = cine === 'whisper' && room.id === 'Crown';
    if (departing.root.visible) {
      const u = ease((beat - 0.573) / 2.649);
      departing.root.position.set(room.x + 0.576 + 0.643 * u, 1.652 + 0.882 * u, room.y - 6.316 - 0.847 * u);
      departing.root.rotation.set(-0.226, u * 0.673, 0.148 * sin(4.233 * t));
      departing.parts.CreaseL.rotation.z = -0.112 - 0.677 * sin(t * 7.047);
      departing.parts.CreaseR.rotation.z = -departing.parts.CreaseL.rotation.z;
      departing.parts.GummedFlap.rotation.x = -2.411 * (1 - u);
      departing.parts.Script.position.y = 0.619 - 0.821 * ease(u * 1.746);
      beams.push({ x: room.x + 0.623, y: room.y - 6.422, z: 1.762, w: -0.668 });
    }
    for (const [key, item] of Object.entries(propsItems)) {
      const o = spot(key);
      item.root.visible =
        !frame.wardrobe && (!s.tide || (key === 'Docks' && !film&&!modernDock)) &&
        inView(o.x, o.y) &&
        (!s.fight || s.fight.id !== key) &&
        (key !== 'Crown' || s.done.Crown);
      if (!item.root.visible) continue;
      const m = item.parts;
      item.root.position.set(o.x, key === 'Crown' ? 1.584 + sin(3 * t) * 0.23 : 0.014, o.y);
      item.root.rotation.y = key === 'Crown' ? t * 1.662 : key === 'Docks' ? 0.182 * sin(t) : 0;
      if (key === 'Hollow') {
        const rise =
          cine === 'vow'
            ? ease((beat - 0.64) / 1.44)
            : s.done.Hollow
              ? 1
              : 0.056 * (0.5 + 0.5 * sin(t * 3.842));
        m.BloodLid.rotation.x = -1.85 * rise;
        item.root.rotation.z = cine === 'vow' ? 0.037 * sin(beat * 39.08) * clamp(1 - beat) : 0;
        beams.push({ ...o, z: 1.02, w: 0.751 + 1.19 * rise });
      } else if (key === 'Crypt') {
        for (let i = 0; i < 2; i++) {
          const q = cine === 'tomb' ? ease((beat - 0.348 - i * 0.978) / 0.756) : s.done.Crypt ? 1 : 0.11;
          m['NameStrip' + i].position.z = 0.241 + q * 0.251;
          beams.push({ x: o.x + (i === 0 ? 0.243 : -0.243), y: o.y + 0.748, z: 1.526, w: 0.047 + 0.505 * q });
        }
      } else if (key === 'Bower') {
        const near = cine === 'garden' || cine === 'whisper',
          v = near ? ease((beat - 0.214) / 1.46) : 0;
        m.PaperBird.position.y = 1.512 + 0.743 * v + 0.099 * sin(t * 2.929);
        m.PaperBird.rotation.set(-0.296 - 0.197 * v, 0.139 * sin(t * 2.294) + v * 0.193, 0.08 * sin(t * 3.861));
        m.PaperBird.scale.setScalar(s.done.Bower && !near ? 0.506 : 1);
        m.GummedFlap.rotation.x = -2.79 * ease(v * 1.47);
        m.Script.position.y = -0.204 + 0.924 * ease((v - 0.42) / 0.58);
        m.Script.position.z = 0.035;
        m.CreaseL.rotation.z = -(0.424 + 0.469 * sin(t * 6.14)) * (1 - 0.651 * v);
        m.CreaseR.rotation.z = -m.CreaseL.rotation.z;
        beams.push({ ...o, z: 0.91, w: -1.261 });
      } else {
        if (cine === 'whisper' || cine === 'silence' || cine === 'sever' || cine === 'strike')
          item.root.visible = false;
        beams.push({ ...o, z: 1.417, w: key === 'Crown' ? 1.17 : -1.23 });
      }
    }
    for (let i = 0; i < s.jars.length; i++) {
      const j = s.jars[i];
      if (!ceramics[i]) ceramics.push(make('Pitcher'));
      const q = ceramics[i];
      const rinsing=wood&&j.site==='Grove';
      const onBank=!j.cracked&&inView(j.x,j.y)&&(!subject||frame.quay===true&&j.site==='Docks');
      q.root.visible=onBank&&!rinsing&&!(oilCourt&&j.site==='Hunt');
      q.root.position.set(j.x, 0.01, j.y);
      q.root.scale.setScalar(j.hot ? 1.16 : 0.931);
      q.mat.uniforms.flash.value = j.hot ? 0.221 + 0.201 * sin(t * 6.055 + i) : 0;
      if (j.hot && (q.root.visible||rinsing&&onBank)) beams.push({ ...j, z: rinsing?1.083:0.59, w: 0.531 });
    }
    const pier=pierBell(s);
    const peals = bells(s).filter(b=>b!==pier);
    reactors.forEach(({ stand, jewel, bronze }, i) => {
      const o = peals[i];
      bronze.root.visible = !!o?.answer;
      jewel.root.visible = stand.root.visible = !!o && !o.answer;
      if (o?.answer) {
        const charge = clamp(1 - o.charge / 1.4), pulse = sin(t*8.35);
        bronze.root.position.set(o.x, 0, o.y);
        bronze.parts.AnswerBellBronze.rotation.z = pulse * (.03 + charge*.395) - .27*clamp(o.flash/.124);
        bronze.mat.uniforms.flash.value = max(clamp(o.flash/.14),(.17+.12*pulse)*charge);
        beams.push({ ...o, z: 1.38, w: 1.05+1.37*charge });
      } else if (o) {
        stand.root.position.set(o.x, 0, o.y);
        jewel.root.position.set(o.x, 2.711 + 0.131 * sin(4.7 * t), o.y);
        jewel.root.rotation.y = t * 1.745;
        jewel.root.scale.setScalar(1.285);
        jewel.mat.uniforms.flash.value = stand.mat.uniforms.flash.value = clamp(o.flash / 0.14);
        beams.push({ ...o, z: 1.919, w: 2.073 });
      }
    });
    if (span.visible && raise > 0.18) {
      for (const q of [lift.from, lift.to])
        for (const k of [-1, 1]) {
          beams.push({
            x: q.x + k * (lift.width * 0.5 + 0.103),
            y: q.y,
            z: span.position.y + 1.421,
            w: 1.231 * raise,
          });
        }
    }
    const activeLamps = frame.wardrobe ? [] : lamps.filter(
      (q, i) =>
        inView(q.x, q.y, 6) && !(showNeck&&q.retiredNeckLamp) &&
        (!s.tide || sources[i].some(visibleSource)) &&
        !stage.keel?.retiredLight?.(s,frame,q) &&
        !(modernDock&&(q.oldPierLamp||Math.abs(q.x)<3.6&&q.y>45.82&&q.y<46.44)) &&
        !(marketCut&q.oldMarket) &&
        !(wood&&q.oldWood||showNeck&&q.oldWood===2&&groveAllowed(s)) &&
        !(oilCourt&&q.oldOilLamp)&&!(pressOpen&&pressLantern(q)) &&
        (!s.tide || !areas.Hunt.walls.some((w, j) => j < 2 && !embers[j] && dist(q, w) < 1.64)) &&
        (!film || (q.y < z + 4.964 && Math.abs(q.x - room.x) < 18 && Math.abs(q.y - room.y) < 16)),
    );
    for (const q of activeLamps) q.d2 = (q.x - x) ** 2 + (q.y - z) ** 2 + 0.172 * q.z * q.z;
    activeLamps.sort((a, b) => a.d2 - b.d2);
    const blade=moon(s,t,frame);
    if(blade?.light)beams.push(blade.light);
    else if (p.swing?.beat&&(!blade||!moonCut(p.swing.key)))
      beams.push({ x: p.x + cos(p.a) * 1.472, y: p.y + sin(p.a) * 1.472, z: (p.floor || 0) + 1.057, w: -1.087 });
    for (const f of s.fields)
      if (f.kind === 'ember' || (f.kind === 'jet' && f.t > f.delay)) {
        if(s.spring&&Number.isFinite(f.landing))
          beams.push({...f,z:(f.floor||0)+.19,w:.47*clamp((f.life-f.t)*5.6)});
        else beams.push({ ...f, z: 1.04, w: 1.631 });
      }
    if (p.parryGlow > 0.061) beams.unshift({ x: p.x, y: p.y, z: 1.084, w: 2.161 });
    const loads=dock(s,t,frame,beams);
    const glows = beams.concat(stage.draw(clash?{...s,fx:clash.fx}:s, t, frame), activeLamps);
    clearBank.draw(s,frame,showNeck,wood);
    hangLantern(stage.parts,p,keeper,t,s,frame,glows,hero,merchant);
    return {
      p,
      // The step away from the clip is an acting offset. Leave the actual
      // interaction point and all gameplay queries at the accepted foot.
      paperFoot:spring&&s.id==='NameEaves'&&!s.fight&&!frame.hide?
        {x:hero.root.position.x,y:hero.root.position.z,floor:p.floor}:null,
      room: frame.wardrobe ? { ...room, id:'Inkwell', walls:[] } : frame.river
        ? { ...room, x: frame.river.x, y: frame.river.z, walls: [], river: true }
        : frame.home
          ? { ...room, x: frame.home.x, y: frame.home.z, walls: [] }
          : s.tide && room.id === 'Steps' ? { ...room, walls: [] } : room,
      lamps: glows,
      // The outer notch is on +X in the source sculpture.
      chippedRim:spring?hero.parts.EarR.localToWorld(chippedRim.set(.109,.192,.006)):null,
      windups, falls, loads, blade, clash, martenFx, sealPrint, brushTip,
    };
  }
  function facing() {
    const axis = new T.Vector3(0, 0, 1).applyQuaternion(hero.root.quaternion);
    return Math.atan2(axis.z, axis.x);
  }
  function bearings() {
    return Object.fromEntries(
      active.map(({ item, e }) => {
        const v = new T.Vector3(0, 0, 1).applyQuaternion(item.root.quaternion);
        return [e.id, { key: e.model, angle: Math.atan2(v.z, v.x), heading: e.a }];
      }),
    );
  }
  function minuteHand() {
    const v = new T.Vector3(0, 0, -1).applyQuaternion(nodes.VigilMinute.quaternion);
    return Math.atan2(v.z, v.x);
  }
  function lionJoints(){
    const pair=active.find(q=>q.e.model==='YearLion'&&q.e.hp>0);
    if(!pair)return null;
    const {item,e}=pair,m=item.parts;
    item.root.updateMatrixWorld(true);
    const joint=(k,x=0,y=0,z=0)=>m['YearLion'+k]?place(m['YearLion'+k],x,y,z):null;
    const turn=k=>m['YearLion'+k]?.rotation.toArray().slice(0,3);
    return {heading:e.a,body:[item.root.position.x,item.root.position.y,item.root.position.z],
      head:joint('Head',0,0,.69),jaw:joint('Jaw',0,0,.627),coat:joint('RearCloth86',0,.242,-.418),
      paw:joint('ArmL',0,-.65,.062),foot:joint('LegR',0,-.65,.06),
      headAngles:turn('Head'),shoulder:turn('FrontCloth86'),rear:turn('RearCloth86'),jawAngle:turn('Jaw')?.[0]};
  }
  function swallowJoints(){
    return active.filter(({e})=>e.model==='Forktail'&&e.hp).map(({e,item})=>({
      id:e.id,kind:e.attack?.id||null,phase:e.attack?.stage||null,
      visible:item.root.visible,root:item.root.position.toArray(),
      joints:Object.fromEntries(['Body','Head','WingL','WingR','TailL','TailR'].map(k=>[k,item.parts['Forktail'+k]?.rotation.toArray().slice(0,3)])),
    }));
  }
  function mothJoints(){
    return active.filter(({e})=>e.model==='Moth'&&e.hp).map(({item,e})=>({
      id:e.id,left:item.parts.MothWingL.rotation.toArray().slice(0,3),
      right:item.parts.MothWingR.rotation.toArray().slice(0,3),
    }));
  }
  function brushJoints(){
    const a=active.find(q=>q.e.model==='Shanshui'&&q.e.hp);
    if(!a)return null;
    const {item,e}=a,part=item.root.userData.brushWeight;
    return part?{...part,x:item.root.position.x,y:item.root.position.z,ax:e.x,ay:e.y}:null;
  }
  function seatJoints(){return merchant.supper||null;}
  function openingJoints(){
    return {courier:hero.opening||null,moths:active.filter(({e,item})=>e.model==='Moth'&&item.opening)
      .map(({e,item})=>({id:e.id,...item.opening}))};
  }
  return { draw, facing, bearings, minuteHand,lionJoints,mothJoints,swallowJoints,openingJoints,brushJoints,strideJoints:()=>hero.stride,seatJoints,lampCount: lamps.length };
}
