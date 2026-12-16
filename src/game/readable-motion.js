// Wind-up and hurt direction use the same bearing. The skeleton turns
// into the committed stroke, not after the damage appears on the ground.
const ease=x=>x*x*(3-2*x);
const clamp=x=>Math.max(0,Math.min(1,x));
const wrapped=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function attackFacing(actor){
 const g=actor.swing;
 if(!g||!Number.isFinite(g.faceFrom)||g.beat||g.key==='undertow')return actor.a;
 const from=g.faceAt??0;
 const window=Math.max(.008,Math.min(.086,(g.beats[0]-from)*.646));
 return g.faceFrom+wrapped(actor.a-g.faceFrom)*ease(clamp((g.t-from)/window));
}
export const visualRedirect=(p,g,wanted)=>{
 if(g.t>g.beats[0]-.026||Math.abs(wrapped(wanted-p.a))<.36)return;
 g.faceFrom=attackFacing(p);g.faceAt=g.t;
};
