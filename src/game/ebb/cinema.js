// The set uses discrete frames. The actor, collisions, warning clocks,
 // camera and input keep their ordinary continuous time.
import {areas,ahead,copy,direction,dist,local,nearestSafe,lineFree,PI} from '../land.js';
import {effect,voice} from '../contact.js';
import {drawStroke,lane} from './strokes.js';
import {silverPlate} from './silver-plate.js';
import {filmFrameSize,framePlan,filmAperture} from './film-aperture.js';

export const curtainPoint=s=>s.id==='ReelFoyer'?
  nearestSafe(s.id,local(s.id,[2.79,-4.72]),.74):null;
export const cinemaLetter=s=>s.id==='LampCinema'?
  nearestSafe(s.id,local(s.id,[-3.18,5.47]),.69):null;

function frameSlit(s,e,centre,a,time,turn){
  const {width,half,hole}=filmFrameSize,m=.71*e.flank;
  const left=ahead(centre,a,-half),right=ahead(centre,a,m+hole);
  const first=lane(s,e,'frame',left,a,half+m-hole,width,time,.482,22,{filmFrame:turn});
  const second=lane(s,e,'frame',right,a,half-m-hole,width,time,.482,22,{filmFrame:turn});
  return [first,second];
}
export function filmCutter(s,e,n){
  const b=s.fight,p=s.p,phase=e.phase>1,old=b.footmarks?.at(-6)||p;
  const t=b.cutReel??={frame:0,clipped:0,shots:0,at:b.timer};
  const basis=[0,PI*.5,.442,-.651][n%4];
  const aim=direction(e,p),offset=n%2?1.68:-1.54;
  const desired=nearestSafe(s.id,ahead(phase?old:p,basis+PI/2,offset),1.162);
  const plane=framePlan(s,desired,basis,e.flank);
  if(!plane){t.shadow=null;return .821;}
  const turn=++t.shots;t.frame=(n*3+1)%8;t.at=b.timer;
  const {c:centre,a:angle}=plane,wind=phase?1.48:1.391;
  frameSlit(s,e,centre,angle,wind,turn);
  if(phase){
    const shadow=nearestSafe(s.id,old,.49),echo=nearestSafe(s.id,ahead(shadow,aim+.317,4.859),.69);
    const end=nearestSafe(s.id,ahead(echo,aim,dist(echo,centre)<5?4.565:6.99),.65);
    if(dist(echo,end)>1.21&&lineFree(s.id,echo,end,.31)){
      lane(s,e,'frame',echo,direction(echo,end),dist(echo,end),.65,wind+.39,.262,26,{filmFrame:turn,shadowPrint:true});
      const cut=nearestSafe(s.id,ahead(p,aim+PI/2,1.29),.63);
      lane(s,e,'wire',cut,aim+PI*.5,4.696,.271,wind+.156,.271,17,{tone:'mint',cuttable:true,filmWire:turn});
      t.shadow={...copy(shadow),at:b.timer,until:b.timer+wind+.682,turn};
    }else t.shadow=null;
  }
  voice(s,'plate',.437,phase?1.124:.832,centre);
  return phase?3.72:4.427;
}
export function filmCut(s,z){
  const b=s.fight,t=b?.cutReel;
  if(!t||!z.filmWire)return false;
  for(const thread of b.strokes)if(thread.filmFrame===z.filmWire&&thread.shadowPrint)thread.cut=true;
  t.clipped++;
  if(t.shadow?.turn===z.filmWire)t.shadow=null;
  effect(s,'smash',z,.411,{tone:'mint',r:1.283});
  voice(s,'crock',.472,.742,z);
  return true;
}
export function filmLine(s){
  if(s.fight?.strokes?.some(z=>z.kind===silverPlate&&!z.cut&&z.t<z.wind))return '银版只显移动的人；站定，或在合光前走出框';
  const t=s.fight?.cutReel;
  if(!t)return null;
  const frame=filmAperture(s);
  if(frame?.wire&&!frame.wire.cut&&frame.wire.t<frame.wire.wind)return '冲过虚线可剪掉追影；实线幕还在';
  if(frame&&frame.t<frame.wind)return '两枚白夹之间能走';
  return '人一直在动，只看地上的布景边';
}
export function validCinema(s){
  const b=s.fight,a=s.tide.arc,t=b?.cutReel;
  if(a?.reelCurtain!=null&&(a.reelCurtain!==true||!s.done.Apron||!s.seen.ReelFoyer))return false;
  if(a?.reelStory!=null&&(!['restore','stay'].includes(a.reelStory)||!s.done.LampCinema))return false;
  if(t==null)return true;
  const n=(x,m)=>Number.isSafeInteger(x)&&x>=0&&x<=m,number=Number.isFinite;
  return s.id==='LampCinema'&&n(t.frame,7)&&n(t.shots,3000)&&n(t.clipped,t.shots)&&number(t.at)&&t.at>=0&&t.at<=b.timer&&
    (!t.shadow||number(t.shadow.x)&&number(t.shadow.y)&&dist(areas[s.id],t.shadow)<27&&
      number(t.shadow.at)&&number(t.shadow.until)&&t.shadow.at<=b.timer&&t.shadow.until<=b.timer+2.164&&t.shadow.turn===t.shots);
}
