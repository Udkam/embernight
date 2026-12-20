import {dist} from '../land.js';
import {craftThread} from './ally-craft.js';
import {paperPractice,pageMark,dryStroke} from './paper-road.js';
import {proofPose,proofPlates,proofTitle} from './proof-press.js';
export const binderAction=s=>s.p.airFollow?'追击':'重击';

// The binder spills a continuous brush. Outside combat the dry slip can
// be unfolded either on first arrival or after the fight.
export function proofCue(s){
 if(s.id!=='Proof')return '';
 if(!s.fight){
   const trial=paperPractice(s);
   if(trial&&!trial.crossed&&dist(s.p,pageMark)<dryStroke.reach*.91&&(!s.pin||s.pin==='Proof'))
     return '试渡不伤人，走过两笔间的留白';
   return '';
 }
 const ink=s.fight.strokes?.find(z=>z.kind==='ink'&&!z.hit&&!z.cut&&!z.paperSafe&&z.t<z.life);
 if(ink&&!ink.aperture&&ink.bridgeAt==null)return '墨线未断，向侧面让开';
 if(craftThread(s)?.lead.model==='MountBinder')return binderAction(s)+'装裱匠，打断牵线';
 if(s.enemies.some(e=>e.hp>0&&e.model==='MountBinder'))return '避开卷边，装裱匠牵线时可重击';
 const tortoise=s.enemies.find(e=>e.hp>0&&e.model==='Inkstone');
 if(tortoise?.attack?.id==='inkGuard'&&tortoise.attack.stage==='wind')return '翻砚将扫过正面，绕到身后';
 if(tortoise?.armor&&!tortoise.stagger&&!tortoise.stun&&!tortoise.attack)return '抱砚龟正面有甲，绕背出手';
 return '';
}

export function plateSigns(s,d,project,L){
 const p=proofPose(s,true);
 if(!p.show||p.done)return;
 for(const plate of proofPlates()){
   const [x,y]=project(plate,.085),chosen=plate.k===p.next;
   const [px,py]=project(s.p,.46);
   if(dist(s.p,plate)<=1.713||x<22||x>L.w-22||y<87||y>L.h-84||
      Math.abs(px-x)<37&&Math.abs(py-y)<56)continue;
   const settled=!!p.dyes[plate.k];
   if(settled&&!chosen)continue;
   d.text(proofTitle(plate.k),x,y+24,chosen?16:14,plate.colour,'center','serif',640,41,3.1);
   if(chosen){
     const tip=project(plate,.37);
     d.shape([[x-5,tip[1]-10],[x,tip[1]-5],[x+5,tip[1]-10]],null,'#ffdf96',2.17,false);
   }
 }
}
