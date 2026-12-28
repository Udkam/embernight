import {clear,lineFree} from '../land.js';
import {touched} from './paint.js';
import {strokePadding} from './strokes.js';
import {paperPlane} from './spring-paper-ink.js';
import {paper,pigment,strip,lip,bead,ripple,ease,sides,
 ink,wash,clay,vermilion,scarlet,cream,gold,jade} from './spring-writing-paper.js';

const {sin,cos,max,min,PI,hypot,asin}=Math;

// Exit marks point out of the true edge and are omitted where a screen
// or an earlier stroke occupies the suggested step.
function exit(b,s,q,a,x,y,side,scale=1){
 const at=paperPlane((p,h)=>[p.x,p.y,b.floor+h],q,a);
 const p=at.world(x,side*y),f=at.world(x,side*(y+.55*scale)),r=s.p.r+.08;
 if(!clear(f,r,s.id)||!lineFree(s.id,p,f,r))return;
 const pad=strokePadding(s.p);
 if((s.fight.strokes||[]).some(z=>!z.hit&&!z.cut&&z.t<z.life&&
  (touched(z,p,pad)||touched(z,f,pad))))return;
 for(const sign of sides){
  const seam=(t,w)=>at(x+.33*sign*(1-t)*scale,side*(y+(.21+.34*t-w)*scale));
  lip(b,2,seam,jade,ink,1,.194);
  strip(b.dye,2,t=>[pigment(seam(t,.016),cream,.938),pigment(seam(t,.093),jade,.81)]);
 }
}

// The hands close from the two corners, with a deliberate pause before
// the last bite. Both radii and the side angles remain fixed throughout.
export function pressForm(b,s,g){
 const {near,reach,half,stageTime:t}=g;
 if(g.stage==='wind'){
  const at=paper(g,g.a,b.floor),u=ease(g.age/g.wind),late=ease(1-(g.wind-g.age)/.175);
  const bite=b.reduced?.55:.18+.39*u+.43*late,light=late?cream:scarlet;
  const polar=(r,a,h)=>at(r*cos(a),r*sin(a),h);
  strip(b.dye,16,v=>{
   const a=(2*v-1)*half;
   return [pigment(polar(near,a),clay,.056),pigment(polar(reach,a),vermilion,.29+.09*u)];
  });
  lip(b,22,(v,w)=>polar(reach-w,(2*v-1)*half),light,clay,1,.215);
  lip(b,14,(v,w)=>polar(near+w,(2*v-1)*half),light,clay);
  for(const side of sides){
   lip(b,6,(v,w)=>{
    const d=near+(reach-near)*v;
    return polar(d,side*(half-w/d));
   },light,clay);
   const edge=(v,w,h)=>polar(reach-w,side*half*(.978-.926*bite*v),h);
   strip(b.dye,10,v=>[pigment(edge(v,.083,.071),clay,.91),
    pigment(edge(v,.322+.11*cos(4*v),.063),vermilion,.64)]);
   lip(b,10,(v,w)=>edge(v,.112+w,.076),cream,clay);
   if(!b.reduced)bead(b,edge(1,.13,.121+.061*u),.064,.064,vermilion,1);
   exit(b,s,g,g.a+side*half,reach-.82,.19,side);
  }
 }else if(g.land){
  const hit=g.stage==='recover',u=hit?t/.19:0;
  if(u>=1)return;
  const at=paper(g.land,g.a,b.floor),o=1-ease(u);
  const travel=hit?1:g.stage==='throw'?ease(t/g.throwTime):0;
  const x=-hypot(g.land.x-g.from.x,g.land.y-g.from.y)*(1-travel);
  const r=b.reduced?.65:.74-.15*travel+.17*ease(u);
  for(const side of sides){
   lip(b,11,(v,w)=>at((r-w)*sin(v*1.97-.91),side*(r-w)*cos(v*1.97-.91)),
    hit?cream:gold,clay,o,.177);
   if(b.reduced)continue;
   if(x<-.61)strip(b.dye,6,v=>[pigment(at(x+(-x-.42)*v,.46*side),clay,.42*v),
    pigment(at(x+(-x-.42)*v,side*(.46+.16*sin(PI*v))),clay,0)]);
   if(hit)for(let i=0;i<4;i++)bead(b,at(.27*i-.32,side*(r+.14+.17*u),
    .091+(.08+.04*i)*sin(PI*u)),.047,.06,clay,.81*o);
  }
 }else{
  const at=paper(g,g.a,b.floor),o=1-ease((t/g.recover-.73)/.27);
  const split=b.reduced?1:ease(t/.18);
  for(const side of sides){
   const edge=(v,w)=>at(3.28-v-.05*w,side*(.56+.62*(1-v)**2+.23*split-w));
   lip(b,8,edge,jade,ink,o,.255);
   lip(b,2,(v,w)=>at(2.28+.3*v,side*(.56+.23*split+.31*v-w)),cream,ink,o,.18);
  }
 }
}

function inkwell(b,e,a,veil){
 const at=paper(e,a.a,b.floor),load=b.reduced?.57:ease(a.winded/(a.wind-a.lock));
 for(const side of sides){
  const edge=(t,w)=>{
   const angle=.26+t*(side>0?3.14:2.74);
   const r=1.18+.103*sin(13*t+load*4)-w;
   return at(cos(angle)*r-.57*t*t,side*r*sin(angle),.069);
  };
  strip(b.dye,18,t=>[pigment(edge(t,0),wash,.86*veil),
   pigment(edge(t,.24+.76*sin(PI*t)),ink,veil)]);
  lip(b,16,(t,d)=>edge(.073+.84*t,.17+d),jade,ink,.79*veil);
  const end=1.65+.58*load;
  strip(b.dye,6,t=>{
   const w=side*(1-t)*(.23+.128*sin(t*PI));
   return [pigment(at(.41+(end-.41)*t,w,.085),cream,veil),
    pigment(at(.72+(end-.72)*t,0,.127),scarlet,veil)];
  });
  if(b.reduced)continue;
  for(let j=1;j<5;j++){
   const t=(load+.423*j)%1;
   bead(b,at(-1.36+.341*j,side*(1.21-.49*t),.147+.35*sin(t*PI)),
    .038,.095,ink,veil*sin(t*PI));
  }
 }
}

export function rush(b,s,e,a,veil){
 if(veil>0)inkwell(b,e,a,veil);
 if(!a.locked&&a.id==='stampRush'){
  // The judge gathers two narrow strokes under the seals while turning.
  // Do not advertise a travel distance until the screens have clipped it.
  const at=paper(e,a.a,b.floor),load=b.reduced?.58:ease(a.winded/(a.wind-a.lock));
  for(const side of sides){
   const first=e.r*.67,span=.61+.81*load;
   lip(b,8,(v,d)=>at(first+span*v,side*(.76+.21*sin(PI*v)-d-.14*load)),
    gold,clay,.95,.19,v=>.21+.79*sin(PI*v));
   if(!b.reduced)for(let j=0;j<3;j++){
    const t=(a.winded*1.67+.337*j)%1;
    bead(b,at(first+span*(1-t),side*(.68+.11*j),.124+.24*sin(PI*t)),.037,.068,
     vermilion,.87*sin(PI*t));
   }
  }
 }
 if(a.contact||!a.locked||a.reach<=.08)return;
 const at=paper(a.origin,a.a,b.floor),live=a.stage==='live';
 const end=a.reach,r=a.width+.891*s.p.r;
 const dot=(e.x-a.origin.x)*cos(a.a)+(e.y-a.origin.y)*sin(a.a);
 const front=live?max(0,min(end,dot)):0,length=end-front;
 const hot=live||a.left<.17,loading=b.reduced?.76:live?1:ease(1-a.left/a.lock);
 const colour=a.red?clay:ink;
 const light=a.red?(hot?cream:scarlet):(a.cue?cream:gold);
 for(const side of sides){
  const x=side>0?end:front;
  lip(b,18,(t,w)=>at(x+side*(r-w)*sin(t*PI),(r-w)*cos(t*PI)),light,colour,1,.179);
  const flank=(t,w)=>at(front+length*t,side*(r-w));
  strip(b.dye,10,t=>[pigment(flank(t,.036),colour,.431),
   pigment(flank(t,r*(.66+.22*sin(7*t))),a.red?vermilion:wash,.067)]);
  lip(b,7,flank,light,colour,1,.216);
  if(length>1.25){
   const point=front+length*(.59+.36*loading),tail=min(2.29,length*.51);
   strip(b.dye,9,t=>[pigment(at(point-tail*(1-t),side*(1-t)*.284,.074),colour,t),
    pigment(at(point-tail*(.89-.89*t),side*.056*(1-t),.078),cream,.78)]);
  }
  if(!live&&length>=2.76)exit(b,s,a.origin,a.a,end*.87,r+.24,side,1.32);
 }
}

// For an arc, inArc widens its angle with asin(pad/d). Keep that
// curve, including the close contact disk behind the attacker's feet.
export function sweep(b,s,a,spec,scribe){
 const burst=spec.type==='burst',at=paper(a.origin,a.a,b.floor),pad=s.p.r*.891;
 const r=spec.reach+(burst?.67:1)*pad,near=pad+.44;
 const wide=d=>burst?PI:spec.spread+asin(min(.99,pad/d));
 const polar=(d,v,h)=>at(d*cos(v),d*sin(v),h);
 const wind=a.stage==='wind',late=wind&&a.left<.19;
 const load=b.reduced?.68:wind?ease(a.winded/a.wind):1;
 const hot=a.red?(late||!wind?cream:scarlet):a.cue?cream:gold;
 const body=scribe?ink:clay,tint=scribe?wash:vermilion;
 const n=burst?62:38;
 if(wind||a.stage==='live'&&!a.contact){
  const tooth=u=>.334+.666*min(1,.64+.37*sin(37.7*u+.7)+.32*cos(56.55*u)+.18*sin(100.53*u));
  lip(b,n,(u,d)=>polar(r-d,wide(r)*(2*u-1)),hot,body,1,.181,tooth);
  if(!burst){
   for(const side of sides)lip(b,12,(u,w)=>{
    const d=near+u*(r-near);
    return polar(d,side*(wide(d)-w/d));
   },hot,body,.87,.15,u=>.98-.58*sin(PI*u)**2);
   lip(b,10,(u,d)=>polar(near-d,wide(near)+2*(PI-wide(near))*u),hot,body,.79);
  }
  // The liquid pulls across the rim in unequal strokes. The footprint
  // stays fixed. Only the width and length of the wet bristles change.
  const parts=burst?5:3;
  for(let i=0;i<parts;i++){
   strip(b.dye,12,t=>{
    const u=(i+.022+t*(.74+.116*load+.071*sin(9*i)))/parts;
    const width=(.11+.27*load+.093*sin(41*u)+.065*cos(138*u))*sin(t*PI);
    const v=(2*u-1)*wide(r);
    return [pigment(polar(r-.076,v),body,.79*tooth(u)),
     pigment(polar(r-.076-max(.005,width),v),tint,.021)];
   });
   if(!b.low)strip(b.dye,8,t=>{
    const u=(i+.19+.77*t)/parts,v=(2*u-1)*wide(r);
    const d=r-.076-(.26+.071*i)*sin(t*PI);
    return [pigment(polar(d,v),tint,.63*sin(t*PI)),
     pigment(polar(d-.057-.038*cos(t*16),v),body,0)];
   });
  }
 }
 if(b.reduced)return;
 if(!burst||wind)return;
 const t=(a.live+(a.stage==='recover'?a.recovery-a.left:0))/.509;
 if(t>=1)return;
 ripple(b,at,r*(.42+.48*ease(t)),1-t,tint);
 for(let i=0;i<(b.low?7:13);i++){
  const v=2.4*i,d=r*(.21+.38*ease(t)+.18*cos(i*3.37));
  bead(b,polar(d,v,.13+(.38+.25*sin(i*4.8))*4*t*(1-t)),.059,.111,tint,1-t);
 }
}
