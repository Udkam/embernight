// The first hook lands before the feet turn. The long sweep crosses
// the target on the second beat. Gather the outside leg, then unwind
// across both thighs. A fourth beat is the return of that same edge.
const {PI,min,max,sin}=Math;
const unit=t=>min(1,max(0,t));
function phase(t,a,b){
  const u=unit((t-a)/(b-a));
  return u*u*(3-2*u);
}
const rise=(t,a,b,c,d)=>phase(t,a,b)*(1-phase(t,c,d));

export function wheelArc(g,sweep){
  const {t,beats:[a,b,c,d]}=g;
  // Keep a continuous angle until the stroke is interrupted. The
  // incoming pose then takes the nearest equivalent orientation.
  const u=unit((t-a)/(b-a));
  const orbit=u*u*(2.43-1.43*u);
  const first=d?.29:.48;
  const angle=-first*phase(t,0,a)-(2*PI-1.1-first)*orbit;
  // The knee absorbs the turn already in progress at the second hit.
  const v=unit((t-b)/.058);
  const follow=.56*v*(2-v)*(1-phase(t,c-.025,c+.062));
  const close=phase(t,b+.04,c+.066);
  const returnEdge=phase(t,c-.056,c+.069);
  const last=d?phase(t,d-.073,d+.056):0;
  // With the extra beat, follow the palm back round. Reversing the
  // waist here prevents adding the elbow's tip speed to the spin.
  const whirl=d?phase(t,c+.013,d+.026):0;
  return {
    turn:angle-follow-1.1*close-.27*returnEdge+(2*PI+.67)*whirl+
      (.27-(d?.67:0))*phase(t,(d||c)+.069,g.duration-.013),
    sweep:sweep-returnEdge+last
  };
}

const towards=(a,b,w)=>a+max(-w,min(w,b-a));
export function wheelPads(q,prev,g){
  const {t,beats:[a,b,c,d]}=g,dt=q.t-prev.t;
  const gather=rise(t,0,a*.93,b-.064,b+.021);
  const extra=d?rise(t,c-.016,c+.049,d-.051,d+.018):0;
  const circle=rise(t,a-.016,a+.054,b-.058,b+.018)+extra;
  const stance=(1-extra)*rise(t,b-.047,b+.076,c+.043,g.duration-.021);
  for(const end of ['R','L']){
    const foot=end==='R'?1:-1,axis=foot>0;
    const pivot=axis?gather+extra:circle;
    const kick=axis?.058*rise(t,0,.024,a*.5,a*.96):.153*circle;
    const spread=.185+.079*stance;
    // Tuck the pivot foot beneath the body during the fastest arc.
    // Open into a low stance for the returning edge, then recover.
    const x=foot*(spread-(axis?.136:.067)*pivot);
    const z=foot*(.106*(1-gather)-.113*circle-.245*stance);
    const height=towards(prev['lift'+end],kick,dt*4.8);
    q['x'+end]=towards(prev['x'+end],x,dt*4.1);
    q['z'+end]=towards(prev['z'+end],z,dt*5.6);
    q['toe'+end]=towards(prev['toe'+end],foot*(.18+.32*stance)-.54*circle,dt*13);
    q['tilt'+end]=towards(prev['tilt'+end],axis?.165*circle:.48*circle,dt*14);
    q['lift'+end]=height;
    q['load'+end]=height<.001?1:0;
  }
}

export function wheelForm(act,g,weight){
  if(!weight)return;
  const {t,beats:[a,b,c,d]}=g;
  const spin=weight*rise(t,a-.012,a+.047,b-.045,b+.037);
  const plant=weight*rise(t,b-.04,b+.07,c-.012,c+.093);
  const open=weight*rise(t,c-.06,c+.026,(d||c)+.032,g.duration);
  act.mantle[2]+=.125*spin-.147*plant;
  act.channels.spine[0]+=.106*spin+.08*plant;
  act.crouch+=.048*plant+.01*open;
  if(!act.head)return;
  // Spot the exit before the hook. The empty hand guards the jaw
  // during the pivot, then balances the long cut behind the ribs.
  const seek=weight*sin(2*PI*unit((t-a)/(b-a)));
  act.head[1]-=.45*seek;
  act.head[2]-=.18*spin-.092*plant;
  act.armL[0]-=.41*spin+.76*open;
  act.armL[2]-=.34*spin+.68*open;
  act.channels.forearmL[0]-=.68*spin+.17*plant;
  act.channels.wristL[2]+=.354*open;
  act.channels.gripL*=1-.58*open;
  act.expression.brush[1]+=.3*seek;
  act.expression.earR[0]+=.17*plant;
}
