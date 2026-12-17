import {patterns} from './catalog.js';
import {clamp} from './land.js';

const fan=patterns.lateGlow;
const smooth=u=>{const x=clamp(u);return x*x*(3-2*x);};

// Read the same live clocks which release the two projectiles. No decoration
// can preserve a promise about the second bead after the attacker is cut down.
export function mothVolley(e){
  const a=e?.attack;
  if(e?.model!=='Moth'||!(e.hp>0)||e.stagger||e.stun||a?.id!=='lateGlow')return null;
  const handed=e.side<0?-1:1;
  if(a.stage==='wind'){
    const coil=smooth(1-a.left/fan.wind);
    return {beat:a.locked?'aim-set':'wind',handed,coil,lead:0,spare:0};
  }
  if(e.darts>0){
    const p=clamp(1-e.darts/fan.second);
    return {beat:'second-held',handed,coil:0,lead:1-smooth(p/.84),spare:smooth((p-.42)/.58)};
  }
  return null;
}

// Both wing joints still use the existing skeleton. Held wing stays folded;
// the wing that released opens first and only comes down after its partner
// has started to wind. Neither pose tries to paint a false ground hit zone.
export function mothWings(volley,k){
  if(!volley)return null;
  const lead=k===volley.handed;
  if(volley.beat==='second-held'){
    const flare=lead?volley.lead:volley.spare;
    const fold=lead?.23:.89;
    return [mixTurn(.26,-.14,flare),k*mixTurn(.21+.77*fold,-.79,flare),k*mixTurn(-.07+.48*fold,-.49,flare)];
  }
  const c=volley.coil;
  return [.06+.2*c,k*(.19+(lead?.51:.92)*c),k*(.127+(lead?.34:.65)*c)];
}

const mixTurn=(a,b,t)=>a+(b-a)*t;
