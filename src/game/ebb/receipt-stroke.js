import {dist,TAU,clamp} from '../land.js';
import {attackCue} from '../contact.js';

const ink='#291f2b',seal='#ed987a',paper='#ffedbd',brass='#ecc679';
const shapes={quick:'lane',step:'lane',charged:'box',brace:'wedge',form:'ring'};
const spent=z=>z.cut||z.hit||z.t>=z.life;
export function receiptLive(z){
 return !spent(z)&&z.t>=z.wind&&(z.kind==='receipt'||
   z.kind==='ledgerBead'&&(!z.verbBeat||!!z.verbThrown));
}

// A torn receipt stores the original heading and position. The player
// and the collector have both moved since. Read the locked marks, even
// when only the follow-up survives in a mid-combination save.
function copyBeat(b,z){
 const last=b.counterfoil?.last;
 if(!last||last.turn!==z.foilCast)return 0;
 if(z.foilVerb==='quick')return Math.sin(z.a-last.a)>0?2:1;
 if(z.foilVerb==='step')return dist(z,last)>.01?2:1;
 return 0;
}
export function paintReceipt(d,s,z,path,circular,a,reduced){
 if(z.kind!=='receipt'||!Object.hasOwn(shapes,z.foilVerb)||shapes[z.foilVerb]!==z.shape)return false;
 if(spent(z))return true;
 const pad=s.p.r*.226,r=z.r+pad,live=receiptLive(z),left=z.wind-z.t;
 const guard=z.foilVerb==='brace',due=left<=attackCue(s);
 const edge=live?paper:guard?brass:due?'#ffbd91':seal;
 const outline=points=>{
  d.shape(points,live?(guard?'#c99d4e60':'#c948375d'):due?'#ae643236':null,ink,live?4.78:3.65);
  d.shape(points,null,edge,live?2.74:due?2.13:1.61);
 };
 if(z.shape==='lane'){
  const end=z.reach+pad,beat=copyBeat(s.fight,z);
  outline([path(-pad,-r),path(end,-r),path(end,r),path(-pad,r)]);
  // Stamp both shoulders of the offset dash or diverging quick cuts.
  // No moving stripe: the whole strip comes down in a single beat.
  for(const side of [-1,1])for(let i=0;i<beat;i++){
   const x=z.reach*.69+i*.32;
   d.segment(...path(x,side*(r-.06)),...path(x-.15,side*r*.42),edge,2.13);
  }
 }else if(z.shape==='box'){
  outline([path(-r,-r),path(r,-r),path(r,r),path(-r,r)]);
  // The heavy seal closes at the corners. The centre always stays clear
  // of a second, misleading rectangular boundary.
  const inset=live?.11:reduced?.29:.16+.39*clamp(left/z.wind);
  for(const i of [-1,1])for(const k of [-1,1]){
   const u=i*(r-inset),v=k*(r-inset);
   d.shape([path(u-.48*i,v),path(u,v),path(u,v-.48*k)],null,edge,2.21,false);
  }
 }else if(z.shape==='wedge'){
  outline([path(0,0),...circular(r,a-z.reach,z.reach*2)]);
  // Only this copied response can be parried. A shield on the locked
  // centre line matches the paper, with a visible face on the guard cue.
  const u=r*.66;
  const shield=[[.22,-.39],[.22,.39],[-.08,.35],[-.34,0],[-.08,-.35]];
  d.shape(shield.map(([x,y])=>path(u+x,y)),due&&!live?paper:ink,brass,1.88);
 }else{
  const inner=z.r-z.reach-pad,outer=r+z.reach,start=a+z.gap,span=TAU-2*z.gap;
  outline([...circular(outer,start,span,72),...circular(inner,start,span,72).reverse()]);
  for(const side of [-1,1]){
   const end=side*(z.gap+.048);
   const tip=q=>path(q*Math.cos(end),q*Math.sin(end));
   d.segment(...tip(inner+.097),...tip(outer-.097),edge,2.22);
  }
 }
 return true;
}

export function paintLedgerBead(d,z,project,t,ready,reduced,pad=0){
 if(z.kind!=='ledgerBead')return false;
 if(spent(z))return true;
 const live=ready&&receiptLive(z),second=z.verbStep===2;
 const left=z.wind-z.t,close=left<=.29&&(!second||z.verbThrown);
 const tone=live?paper:close?'#ffd099':second?'#d8a495':'#e0bb86';
 const radius=z.r+pad;
 const at=(a,r)=>project({x:z.x+r*Math.cos(a),y:z.y+r*Math.sin(a)});
 const rim=Array.from({length:40},(_,i)=>at(i*TAU/40,radius));
 d.shape(rim,live?'#db843660':close?'#c97a3828':null,ink,4);
 d.shape(rim,null,tone,live?2.65:close?2.21:1.61);
 // Engrave both sides of the actual rim. Either group is enough if the
 // collector hides the bead itself. Keep each mark inside the footprint.
 for(const u of [-.72,2.24]){
  for(let i=0;i<z.verbStep;i++){
   const angle=u+(i-(z.verbStep-1)*.5)*.23;
   const from=at(angle,radius-.29),to=at(angle,radius-.02);
   d.segment(...from,...to,ink,4.88);d.segment(...from,...to,tone,2.45);
  }
 }
 const [qx,qy]=project(z);
 if(!live&&Number.isFinite(z.sourceX)&&Number.isFinite(z.sourceY)){
  d.segment(...project({x:z.sourceX,y:z.sourceY},.422),qx,qy,'#a1685528',1.20);
 }
 // The second bead stays suspended while the first falls, including in
 // the interval between marks. Reduced motion keeps the two distinct holds.
 const lift=live?.1:reduced?(close?.32:.78):second?
  .28+.83*clamp(left/.39):.31+.82*4*t*(1-t);
 const [bx,by]=project(z,lift);
 d.segment(qx,qy,bx,by,'#e7bb925e',1.43);
 d.diamond(bx,by,10.62,second?'#8d4e40':'#936230',tone,2.02);
 for(const dy of second?[-1.78,1.78]:[0])d.segment(bx-3.05,by+dy,bx+3.05,by+dy,'#fff2d1',1.79);
 if(live)d.circle(qx,qy,9.21,'#f9ae5251',tone,1.22);
 return true;
}
