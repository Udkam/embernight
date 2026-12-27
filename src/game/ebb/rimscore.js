// Six court scores. These produce ordinary, serializable physical marks:
// cancellation, slow motion, enemy death, damage and saves remain shared.
import {copy,dist,areas,nearestSafe,clear,lineFree,direction,ahead,sin,cos,PI,TAU,clamp,move,wrap} from '../land.js';
import {voice,ring,word,answerTone} from '../contact.js';
import {drawStroke,lane,lineAcross,halo,echoFoot,cable,ash} from './strokes.js';
import {keepsake} from './delta.js';
import {beginSharkWake} from './shark-wake.js';
import {quenchLink} from './glass-runnel.js';
import {steamCadence,steamRadius,secondLeafDelay} from './tea-steam.js';
import {yearStringRadius} from './lion-watch.js';
const {min,max,abs,hypot}=Math;
const aim=(s,q,r=.56)=>nearestSafe(s.id,q,r);
function letter(s,e,p,a,r,wind,spare,second=false){
  // Opening faces the room, even if the player tried to hide in a corner.
  const side=cos(a-direction(p,areas[s.id]))>=0?1:-1;
  const reach=12.462,gap=spare?2.036:1.427,door=side*3.062;
  const hero=s.p,pad=hero.r*.226,dx=hero.x-p.x,dy=hero.y-p.y;
  const hit=(angle,d)=>{
    const x=dx*cos(angle)+dy*sin(angle),y=dy*cos(angle)-dx*sin(angle);
    return abs(x)<=reach+pad&&abs(y)<=r+pad&&abs(x-d)>=gap-pad;
  };
  const clearway=(angle,d,w=0)=>{
    const q=ahead(p,angle,d+w),normal=angle+PI*.5;
    const start=ahead(q,normal,-r-.44),end=ahead(q,normal,r+.44),size=hero.r+.11;
    return clear(start,size,s.id)&&clear(end,size,s.id)&&lineFree(s.id,start,end,size);
  };
  // Only the delayed second crease can pass across the letter-stand. Lock
  // a true crossing before displaying the ink, not while the player moves.
  let slot=door,angle=a;
  if(second&&!clearway(a,door)){
    settle:for(const tilt of [0,-.157,.157])for(const step of [.28,.56,.84]){
      for(const d of [door-side*step,door+side*step]){
        const v=a+tilt;
        if(hit(v,d)!==hit(a,door)||!clearway(v,d)||!lineFree(s.id,hero,ahead(p,v,d),hero.r+.11)||
          ![-.42,.42].some(w=>clearway(v,d,w)))continue;
        slot=d;angle=v;break settle;
      }
    }
  }
  drawStroke(s,e,'letterfold',p,r,wind,.498,21,{shape:'pleat',a:angle,reach,door:slot,gap});
}
function lobes(s,e,p,a,n,r,wind,spin,hole){
  drawStroke(s,e,'flower',p,r,wind,1.121,e.boss?20:12,{shape:'petal',a,lobes:n,hole,spin});
}
function fuse(s,e,p,wait,i,r=1.44,snipped){
  drawStroke(s,e,'fuse',aim(s,p),r,wait,.454,e.boss?20:12,{beat:i,...(snipped?{snipped}:null)});
}
function glass(s,e,centre,a,wind,r,tag){
  drawStroke(s,e,'pane',centre,r,wind,.573,18,{a,shape:'box',pair:tag});
}
export function court(s,e,n){
  const b=s.fight,late=e.phase>1,p=s.p,o=areas[s.id],dir=direction(e,p);
  const spare=keepsake(s,e.book),step=n%2?-1:1;
  if(e.model==='Postmistress'){
    const a=[0,PI/4,-PI*.5,-PI*.25][n%4];
    letter(s,e,p,a,late?2.091:1.841,1.436,spare);
    if(late)letter(s,e,ahead(p,a,.632),a+PI*.5,1.578,2.843,spare,true);
    return late?5.236:4.699;
  }
  if(e.model==='MirrorMoth'){
    const a=n*.524,mirror=direction(o,p);
    const centre=aim(s,dist(o,p)<7.67?p:ahead(o,mirror,7.67),1.893);
    const opposite=aim(s,{x:2*o.x-centre.x,y:2*o.y-centre.y},2.011);
    const width=late?2.267:2.034;
    glass(s,e,centre,a,1.413,width,1);
    if(dist(centre,opposite)>width*1.29)glass(s,e,opposite,-a,1.413,width,1);
    if(!spare){
      const side=aim(s,ahead(centre,a+PI/2,4.171*step),1.935);
      glass(s,e,side,a+.561,2.117,2.001,2);
    }
    if(late)lineAcross(s,e,'mirror',o,mirror+PI/2,9.601,.67,2.475,.41,16,{cuttable:true});
    return late?4.888:5.317;
  }
  if(e.model==='Brewer'){
    const radius=steamRadius(spare);
    const q=aim(s,ahead(p,dir+step*1.148,4.679),radius+.172);
    const make=(sites,wind)=>drawStroke(s,e,'steam',o,19.17,wind,steamCadence.span,22,{shape:'saucer',
      leaves:sites.map((h,i)=>({u:h.x-o.x,v:h.y-o.y,r:radius,index:i+1}))});
    const next=aim(s,ahead(q,direction(q,o)+step*.692,steamCadence.stride),radius+.173);
    const cue=make([q],steamCadence.first);
    if(late){
      // The gift shows the second leaf as soon as the first, rather than
      // requiring the player to wait until the steam begins to lift.
      const second=make([next],steamCadence.second);
      second.veiled=secondLeafDelay(spare);
      second.leaves[0].index=2;
    }else{
      cue.leaves.push({u:next.x-o.x,v:next.y-o.y,r:radius,index:1});
    }
    return late?6.168:5.697;
  }
  if(e.model==='BrassWhale'){
    const q=aim(s,ahead(o,n*PI/2,1.228),1.627);
    const best=direction(q,p)+step*.422, count=spare?4:3;
    const ribs=Array.from({length:count},(_,i)=>({bearing:best+i*TAU/count,
      radius:i?3.116:2.511,gap:late?.414:.548}));
    drawStroke(s,e,'flux',q,13.12,.631,.925,0,{tone:'mint',pull:-1});
    drawStroke(s,e,'jet',q,19.1,2.354,.527,24,{shape:'lee',ribs});
    if(late)halo(s,e,'brine',q,6.973,3.247,.476,17,best,.183,.844);
    return late?5.672:5.246;
  }
  if(e.model==='YearLion'){
    const a=dir+PI*.5,tally=late?7:5;
    let snipped;
    for(let j=0;j<tally;j++){
      const i=j===0?0:(j%2?1:-1)*Math.ceil(j/2);
      const q=ahead(ahead(p,a,i*2.23),dir,late?1.624*(j%2):.619*abs(i));
      // Keep the missing third source on a real stroke, never as a hazard.
      if(spare&&j===2){snipped=aim(s,q);continue;}
      fuse(s,e,q,1.061+j*.231,j+1,yearStringRadius,j===3?snipped:null);
    }
    if(late)halo(s,e,'gong',e,4.832,2.741,.311,19,dir+step*1.618,0,.759);
    return late?4.902:4.571;
  }
  if(e.model==='Orchardist'){
    const q=aim(s,ahead(p,dir+PI,3.158),2.427);
    lobes(s,e,q,direction(q,p),late?7:5,late?8.387:7.561,1.713,step*(late?.361:.169),spare?2.364:.411);
    if(late)drawStroke(s,e,'dew',p,1.746,2.916,.266,18);
    return late?5.614:4.681;
  }
  return 6;
}

export function playOuter(s,e,a){
  const p=s.p,d=direction(e,p),w=a.wind,reach=dist(p,e);
  switch(a.id){
    case 'sortType':
      for(const i of [-1,1]){
        const q=aim(s,ahead(p,d+PI*.5,2.918*i));
        drawStroke(s,e,'syllable',q,1.264,w+.324,.22,11,{shape:'box',a:d,side:i});
      }
      cable(s,e,p,d+PI/2,w+.196,3.269);break;
    case 'snowMail':if(!a.postFlight&&!a.verbBeat)letter(s,e,p,d,1.373,w+.991,keepsake(s,0));break;
    case 'silverTail':
      lane(s,e,'tailglint',e,d+PI*.47,5.327,.57,w+.824,.576,12,{spin:-1.47});
      break;
    case 'lobBead':{
      const side=e.flank*PI*.489;
      const q=aim(s,ahead(p,d+side,2.369));
      const v=aim(s,ahead(p,d-side,2.369));
      const first=drawStroke(s,e,'bead',q,1.313,w+.252,.259,12);
      drawStroke(s,e,'bead',v,1.313,w+1.016,.259,12);
      const line=lane(s,e,'refraction',q,direction(q,v),dist(q,v),.37,w+.783,.253,12);
      quenchLink(s,first,line);
      break;
    }
    case 'mirrorCast':if(!a.verbBeat)glass(s,e,p,d,w+.723,1.567,1);break;
    case 'steepTea':drawStroke(s,e,'flux',p,3.185,w+.16,1.027,0,{pull:1});
      ash(s,e,ahead(p,d,2.186),w+.966,9);break;
    case 'clawHold':drawStroke(s,e,'crate',e,3.648,w+.546,.314,13,{shape:'wedge',a:d,reach:.692});break;
    case 'finUp':beginSharkWake(s,e,a,w+.848);break;
    case 'knockWatch':
      for(let j=0;j<2;j++)halo(s,e,'watch',e,j?6.397:3.27,w+.361+.639*j,.358,12,d+(j?.28:-.52),0,.687);
      break;
    case 'bowLion':if(!a.verbBeat)for(let i=0;i<3;i++)fuse(s,e,ahead(e,d+i*TAU/3,4.32),w+.412+.165*i,i+1);break;
    case 'dropSeed':lobes(s,e,p,d,4,3.621,w+.73,0,.527);break;
    case 'sow':
      if(!a.verbBeat)for(const side of [-1,1]){
        const bud=drawStroke(s,e,'bud',aim(s,ahead(p,d+PI*.5,side*2.189)),1.428,w+.873,1.113,14);
        if(bud&&s.spring&&s.id==='Aurora'&&e.model==='Orchardist')(a.springBuds??=[]).push(bud.id);
      }
      break;
  }
}
export function settleOuter(s,e,a){
  if(a.id==='swiftV'){
    const source=a.origin;
    lane(s,e,'postmark',e,direction(e,source),dist(source,e),.543,.858,.221,12);
  }else if(a.id==='pondKick'){
    halo(s,e,'ripples',e,3.075,.761,.383,13,direction(e,s.p)+PI*.691,0,.654);
  }else if(a.id==='kindleTrail'){
    const d=dist(a.origin,e),a0=direction(a.origin,e);
    for(let i=0;i<4;i++)fuse(s,e,ahead(a.origin,a0,d*(1-i/4)),.804+.19*i,i+1,1.186);
  }else if(a.id==='baleen'){
    for(const j of [-1,1])lane(s,e,'foam',e,a.a+PI*.5*j,6.223,.714,1.142,.538,14);
  }
}
export function slipOuter(s,e,dt){
  if(e.model!=='CaseCrab'||e.windCD<=0||dist(e,s.p)>5.662)return false;
  const angle=direction(e,s.p)+PI*.5*e.flank;
  move(e,cos(angle)*dt*e.speed,sin(angle)*dt*e.speed,s.id,true);
  e.walk+=dt*e.speed;e.speedNow=e.speed;
  e.a+=clamp(wrap(direction(e,s.p)-e.a),-dt*e.turn,dt*e.turn);
  return true;
}
