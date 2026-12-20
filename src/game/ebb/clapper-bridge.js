// The three lines are a local instrument. Only the original letter is
// written to the voyage. Neither holding a cord nor ringing it is a key.
export const clapperRoom='Clappers';
const plucks=new WeakMap(),span=1.49,first=.228,second=first+.639;
export const ropeSpread=1.34;
export const cordHole=(at,k)=>({x:at.x+ropeSpread*(k-1),y:at.y});
const clean=s=>s.id===clapperRoom&&!s.death&&!s.fight&&!s.cut&&!s.countdown;
const pinched=s=>clean(s)&&s.tide?.arc?.readings?.includes(clapperRoom);
export function pullOffer(s,at,far){
 if(far||!at||!pinched(s))return null;
 const held=plucks.get(s);
 if(held&&s.now-held.at<second+.13)return null;
 const k=Math.max(0,Math.min(2,1+Math.round((s.p.x-at.x)/ropeSpread)));
 const pos=cordHole(at,k),d=Math.hypot(pos.x-s.p.x,pos.y-s.p.y);
 if(d>1.37)return null;
 return {id:'plankCord',name:'望仔的三孔板',action:['牵左线','牵中线','牵右线'][k],k,pos,d};
}

export function catchCord(s,at,k=1,initial=false){
 if(!pinched(s)||!at||![0,1,2].includes(k))return;
 plucks.set(s,{at:s.now,k,pos:at,toll:0,initial});
}

// Knock once on the near plank and again in the hollow of the bridge.
// Both a voluntary rehearsal and the attack use the same sound pair.
function knock(s,voice,pos,outside,pitch,level){
 voice(s,'stave',level,(outside?.79:1.21)*pitch,pos);
 voice(s,'peg',level*.42,(outside?.739:.957)*pitch,pos,.037);
}
export function soundWatch(s,z,voice){
 if(s.id===clapperRoom&&z.kind==='watch'&&z.shape==='ring')
  knock(s,voice,z,z.r>5,1,.52);
}
export function bridgeBeat(s,voice){
 const q=plucks.get(s);
 if(!q)return;
 const t=s.now-q.at;
 if(!pinched(s)||t<0||t>=span){plucks.delete(s);return;}
 if(s.panel)return;
 if(q.toll<2&&t>=(q.toll?second:first)){
  knock(s,voice,q.pos,!!q.toll,[.859,1,1.174][q.k],.44);
  q.toll++;
 }
}

const unit=t=>Math.min(1,Math.max(0,t));
const ease=t=>unit(t)**2*(3-2*unit(t));
function swing(d,still,wind){
 if(d<-wind||d>.351||still)return 0;
 return d<0?ease((d+wind)/wind):1-ease(d/.351);
}
export function clapperPose(s,still=false){
 const read=!!s.tide?.arc?.readings?.includes(clapperRoom);
 const won=s.tide?.ledger?.undertowClappers==='won';
 const live=s.id===clapperRoom&&!!s.fight&&!s.death&&!s.cut;
 const pull=pinched(s)?plucks.get(s):null;
 const age=pull?s.now-pull.at:-1;
 const envelope=age>=0&&age<span?ease(age/first)*(1-ease((age-second)/.46)):0;
 const strikes=[0,0],echoes=[0,0];
 const brush=(k,d,wind=.38)=>{
  strikes[k]=Math.max(strikes[k],swing(d,still,wind));
  if(d>=0&&d<.347)echoes[k]=Math.max(echoes[k],still?.71:1-ease(d/.347));
 };
 if(live){
  for(const z of s.fight.strokes||[]){
   if(z.kind!=='watch'||z.shape!=='ring'||z.cut||z.t>=z.life||z.veiled>z.t)continue;
   brush(+(z.r>5),z.t-z.wind);
  }
 }else if(pull){
  brush(0,age-first,first);brush(1,age-second);
 }
 // The first tug is made when the letter is opened. The clock remains
 // still while reading it. Later tugs lift a lantern already burning.
 const lit=read&&!live&&(!pull?.initial||pull.toll>0);
 const lift=still||!pull?0:envelope*[.748,1,.884][pull.k];
 return {read,lit,letter:!live&&won&&!read,live,lift,strikes,echoes,
  thread:pull&&age<span?pull.k:-1,
  light:lit?.624+.266*(still?0:envelope):0,
  line:!pull||still?-1:age<first?unit(age/first):age>.92?unit(1-(age-.92)/.448):1};
}
