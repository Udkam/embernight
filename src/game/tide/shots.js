import { areas,sin,clamp,mix,direction,PI } from '../land.js';
import { carriage } from './skyline.js';
import { wards } from './wards.js';
import { trailPose } from './keeper.js';
import {activeChronicle} from './chronicle.js';
import {bowlFrame} from '../ebb/bowl-director.js';
import {paperFrame} from '../ebb/paper-director.js';
import {flueArrival,flueArrivalFrame} from '../ebb/flue-director.js';
import {kilnJoin,kilnJoinFrame} from '../ebb/kiln-director.js';
import {paperScore} from '../ebb/paper-road.js';
import {wakeChoice,wakeFrame} from '../ebb/farewell.js';
import {lockShiftName,shiftFrame} from '../ebb/lock-director.js';
const ease = (u) => clamp(u) ** 2 * (3-2*clamp(u));
const span = (t,a,b) => ease((t-a)/(b-a));

// Orthographic blocking in metre space. Keep the look target and scale
// independent of the aspect ratio so mobile sees the same action.
export function prologue(s, subject, actor, ratio, reduced) {
  const c = s.cut, portrait = ratio<.928;
  const u = reduced ? .5 : ease(c.t/c.rows[c.index][1]);
  const t = c.elapsed, room = c.rows[c.index][0];
  const frame = (x,z,y,width,theta,phi,hide=true) => ({
    x,z,y,theta,phi,room,hide,subject,actors:[],
    w: portrait ? width*.739 : Math.max(width, ratio*width*.486),
  });
  if(c.name==='bowlDown')return bowlFrame(s,frame,subject,reduced);
  if(c.name===flueArrival)return flueArrivalFrame(s,frame,subject,actor,reduced,portrait);
  if(c.name===kilnJoin)return kilnJoinFrame(s,frame,subject,reduced);
  if(c.name===lockShiftName)return shiftFrame(s,frame,subject,actor,reduced,portrait);
  if(wakeChoice(s))return wakeFrame(s,frame,subject,actor,reduced,portrait);
  if(c.name==='inkPrologue'){
    if(paperScore(s))return paperFrame(s,frame,subject,actor,reduced,portrait);
    const o=areas.Landscape,p=s.p;
    const pass=span(t,.72,3.433),quit=span(t,2.92,3.67),nip=span(t,.51,1.38)*(1-quit);
    const master=actor('Shanshui',o.x-1.38+pass*.67,o.y-4.19+pass*.76,t,1.468,1);
    Object.assign(master,{delta:true,book:0,posture:'brush',phase:1,a:direction(master,p),paperScene:nip});
    Object.assign(subject,{x:p.x,y:p.y,a:direction(p,master)});
    const f=frame(mix(master.x-.37,p.x,quit*.6),mix(master.y+.61,p.y,quit*.54),
      1.53-.63*pass,8.96+12.72*pass,reduced?0:.23*(1-pass),.62+.16*pass,quit<.36);
    f.actors.push(master);
    return f;
  }
  if (c.name==='upline' || c.name==='downline') {
    const q=carriage(s);
    Object.assign(subject,{x:q.x,y:q.y,a:c.name==='upline'? -2.697 : .485,floor:q.floor});
    const arc=reduced?0:q.arc;
    const f=frame(q.x,q.y,q.floor+1.13-arc*3.12,12.612+arc*23.512,.179-.39*arc,.37+.362*arc,false);
    f.carriage=q;
    return f;
  }
  if (c.name==='silk') {
    const o=wards.Opera;
    const wide=span(t,1.317,2.837), house=span(t,5.221,7.015);
    const x=reduced ? 0 : -3.288*(1-wide)+3.044*house;
    return frame(o.x+x,o.y-10.664,3.341-1.183*house,
      (reduced?18:8.56+wide*9.746-house*7.013)*(portrait?1.304:1),
      reduced ? 0 : -.049+.08*house,.066);
  }
  if (c.name==='counterweight') {
    const o=wards.Sluices;
    const k=span(t,0,2.17);
    return frame(o.x,o.y-14.822,3.781,31.317+u*1.48,
      reduced ? 0 : .178-.271*k,.263);
  }
  if (c.name === 'kindle') {
    const modern=activeChronicle(s);
    if(modern&&c.index===2){
      // Same playable eastern landing; the medicine light stays in the
      // frame as the next passage, not a separate decorated cinematic room.
      return frame(8.72-.144*u,58.02+.18*u,.833+.282*u,
        (7.138+1.173*u)*(portrait?.765:1),.112-.229*u,.476+.19*u);
    }
    if (s.tide?.arc) {
      // Cut from the children below the lip of the bridge to the cargo
      // caught above them. Both shots use the very same active meshes.
      if(c.index===0)return frame(-4.36+.55*u,32.41-.27*u,-1.38+.131*u,
        (8.96-1.453*u)*(portrait?1.114:1),.158-.25*u,.789-.104*u);
      if(c.index===1){
        if(modern)return frame(-3.349+.31*u,34.822+.308*u,.462+.255*u,
          (8.96-.551*u)*(portrait?1.218:1),-.16+.093*u,.892-.112*u);
        return frame(-3.584+.442*u,36.907-.364*u,.941+.163*u,
          (6.82-1.39*u)*(portrait?1.161:1),-.565+.103*u,.988-.151*u);
      }
    }
    if (c.index === 0) return frame(4.747+u*.422,69.546-.971*u,-3.566+u*.928,
      12.91+1.547*u, .075-.143*u, .427-.094*u);
    if (c.index === 1) return frame(7.569+.29*u,45.46,1.109+.278*u,8.216-.93*u,
      -.317+.201*u,.169+.074*u);
    if (c.index === 2) return frame(4.856+1.877*u,66.31,-.924-1.661*u,
      6.546+1.11*u,.124-.236*u,.231+.137*u);
    const give = span(t,7.74,9.31), look = span(t,9.53,11.58);
    const lift = reduced ? 0 : span(t,10.29,12.01);
    Object.assign(subject,{x:0,y:59.85,a: 2.91 + 1.802*look});
    const f = frame(-.797-.278*u+.908*lift,59.747-1.135*lift,1.364-.356*lift,
      8.75+.617*u+13.276*lift,-.324+.34*u,.354+.422*lift,false);
    f.give = give;
    f.keeper = {x:-1.774-.701*lift,y:59.962+.243*lift,floor:0,a:-.08,speed:0};
    return f;
  }
  if(c.name==='teeth'&&activeChronicle(s)){
    const n=c.index,hop=span(t,2.788,3.498),hear=span(t,4.274,5.168);
    const beast=actor('Hound',-44.18+1.38*hop,-28.97+4.91*hop,t,1.223);
    beast.a=mix(1.32,direction(beast,s.p),hear);beast.z=1.58*sin(PI*hop);
    beast.speed=1.8*Math.max(0,sin(hop*PI));beast.walk=span(t,0,2.17)*1.17+hop*5.17;
    const f=n===0?frame(-44.38+.618*u,-28.45+.581*u,1.074+.53*u,9.02+4.27*u,
        reduced?0:-.242+.176*u,.381+.132*u):
      n===1?frame(-43.811+1.32*u,-26.871+1.912*u,1.876+.913*u,13.91+1.931*u,
        reduced?0:.32-.35*u,.537+.161*u):
        frame(mix(beast.x,s.p.x,.453),mix(beast.y,s.p.y,.564),1.52-1.17*u,17.1+8.93*u,
          reduced?0:-.098*(1-u),.513+.256*u,false);
    f.actors.push(beast);f.strike=t;
    Object.assign(subject,{x:s.p.x,y:s.p.y,a:direction(s.p,beast)});
    return f;
  }
  const bound = span(t,2.456,3.543);
  const beast = actor('Hound',-43,-29.31+bound*4.85,t,1.571);
  beast.a = mix(1.571,direction(beast,s.p),span(t,4.327,6.13));
  beast.z = 2.97*sin(bound*PI);
  const f = c.index === 0 ? frame(-43.564+.987*u,-27.32,1.26+1.552*u,8.256+6.415*u,
      -.209+.134*u,.185+.048*u) :
    c.index === 1 ? frame(-44.037+1.244*u,-27.58+2.12*u,2.724-.52*u,
      16.43-3.87*u,.683-.534*u,.278+.077*u) :
      frame(-42.87,-22.228+3.935*u,1.317,10.415+12.542*u,
        -.126+.126*u,.232+.461*u,false);
  Object.assign(subject,{ x:s.p.x,y:s.p.y,a:direction(s.p,beast) });
  f.actors.push(beast);
  f.strike = t;
  return f;
}

export function keep(s, frame, p) {
  if (!s.tide?.voyage || frame.wardrobe) return null;
  if (frame.keeper) return frame.keeper;
  if (s.cut || s.fight) return null;
  if (s.tide.route === 'turn' && s.tide.turns === 1 && s.tide.turn) {
    const u = s.tide.turn / 432;
    const close = span(u,.327,.573) - span(u,.784,.997);
    if (!close) return null;
    const q = { x:p.x - 1.964 - (1-close)*2.64, y:p.y - .387*close, floor:-2.877*(1-close), speed:3.46*(1-close) };
    q.a = direction(q,p);
    return q;
  }
  if (s.tide.route === 'reply' && s.id === 'Haven' && !s.tide.relaying) {
    const q = { x:2.077, y:-2.659, floor:0, speed:0 };
    q.a = direction(q,p);
    return q;
  }
  return trailPose(s);
}
export function hangLantern(parts, p, pose, t, s, frame, lights) {
  if (!s.tide?.voyage || frame.hide || frame.wardrobe || s.tide.relaying || !s.run) return;
  // Keep the old amber lamp in the cook's hand as the blue lamp swings
  // away from the wheel. The courier wears that same joint afterwards.
  const trade = s.tide.route === 'turn';
  const u = trade && s.tide.turns === 1 && s.tide.turn ? s.tide.turn / 432 : +trade;
  const swap = span(u,.576,.765);
  if (swap && pose) {
    const old = parts.TideWick;
    old.visible = true;
    old.position.set(pose.x+1.043,pose.floor+1.578,pose.y+.516);
    old.rotation.x = -.16;
  }
  const part = swap ? parts.ServiceLamp : parts.TideWick;
  const give = frame.give ?? 1;
  const transfer = Math.sin(PI*give);
  const h = 1.47+(p.floor||0)+(p.z||0)+.037*sin(p.walk*2.4);
  const angle = p.a + 2.12;
  const x = p.x + Math.cos(angle)*.591;
  const y = p.y + Math.sin(angle)*.582;
  const k = clamp(p.speed / 8);
  part.visible = true;
  part.position.set(mix((pose?.x||0)+1.142,x,give),
    mix(1.582,h,give)+.382*transfer,mix((pose?.y || 0)+.741,y,give)+.627*transfer);
  if (swap && swap < 1) {
    part.position.set(mix(-3.86,x,swap),mix(1.274,h,swap)+sin(PI*swap)*.627,mix(37.96,y,swap));
    if (pose) parts.TideWick.position.set(mix(x,pose.x+1.043,swap),mix(h,pose.floor+1.578,swap)+sin(PI*swap)*.394,
      mix(y,pose.y+.516,swap));
  }
  part.rotation.set(.09*sin(t*3.35)+k*.528, -p.a, (.164+.446*k)*sin(t*6.1)+transfer*.216,'YXZ');
  part.scale.setScalar((swap ? .934 : 1)*(.91+k*.039));
  lights.unshift({ x:part.position.x,y:part.position.z,z:part.position.y-.29,
    w:swap ? -.986 : .936+.48*transfer });
}
