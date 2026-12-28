import {wickFrame,wickLane,wickApproach} from './spring-wick.js';
import {wickHint} from './spring-wick-view-hud.js';

// Only amend the public text snapshot. Its horizontal axes are x/y, like hero.
export function describeWick(text,s,opts){
  const q=wickFrame(s);
  if(!q)return;
  const hint=wickHint(s,opts),{shadow}=q,{lamp,gate,delay,finish}=wickLane;
  const {adjust,held}=wickApproach(s.p,q);
  text.objective=hint?.line??s.panel?.title??'借影 · 灯芯巷';
  text.site=null;
  delete text.tide.signalHere;
  text.wick={
    phase:q.phase,action:hint?.action??null,delay,pending:q.pending,done:q.done,
    recalling:q.pending&&!!q.recall,canRecall:!!hint&&q.canRecall,
    shadow:{x:+shadow.x.toFixed(2),y:+shadow.z.toFixed(2),angle:shadow.a,lit:q.echo},
    lamp:{x:lamp.x,y:lamp.z,r:lamp.r,lit:q.lit,marked:q.marked},
    gate:{x:gate.x,y:gate.z,half:gate.half,open:q.open,braced:q.braced,passed:q.passed,
      adjust,held,remaining:q.open&&!held?+Math.max(0,q.until-q.t).toFixed(3):0},
    finishX:finish,
  };
}
