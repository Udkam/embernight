import {islands} from './delta.js';

export const escapementFight=s=>(s.id==='Catch'||s.id==='Winder')&&
 (s.fight?.key===islands[s.id].key||s.fight?.key==='encore'+s.id);
const moving=a=>a&&!a.contact&&(a.stage==='wind'||a.stage==='live');
const left=a=>a.stage==='live'?0:a.left;
const field=z=>!z.cut&&!z.hit&&z.t<z.life;

// A coil left at the take-off point and the returning bird can be live
// together. Preserve the red counter before offering a punish.
export function catchCue(s){
 if(!escapementFight(s))return;
 const living=s.enemies.filter(e=>e.hp>0);
 if(!living.length)return;
 const has=m=>living.some(e=>e.model===m),attacks=living.map(e=>e.attack).filter(moving);
 const active=k=>attacks.find(a=>a.id===k);
 const marks=s.fight.strokes?.filter(field)||[];
 const trace=k=>marks.find(z=>z.kind===k);
 const sparrow=active('springBack'),pendulum=active('pendRight'),roller=active('sawRide');
 if(sparrow&&(!pendulum||left(sparrow)<=left(pendulum)))return '二弹亮红，向侧面闪';
 if(pendulum)return '回摆是红斩，绕到背后';
 if(roller)return '横让滑齿，提防回扫';
 if(active('sawBite'))return '啮轮咬向身前，绕侧面';
 const fieldPull=trace('flux');
 if(active('coilPull'))return '先向外推，随后近身震开';
 if(fieldPull?.pull===1)return '顺推力离开螺心';
 if(active('coilWave')||fieldPull?.pull===-1)return '引砂向内，横移躲开扇弹';
 const spring=active('springLoad');
 if(spring&&left(spring)<.33)return '横移躲扑，别踩起跳处';
 const swing=active('pendLeft');
 if(swing&&left(swing)<.39)return '左摆之后还有一记红斩';
 const sweep=trace('cog');
 if(sweep)return sweep.t<sweep.wind?'远离齿轨，提防回扫':'避开旋转的齿轨';
 if(trace('brass'))return '让开摆锤，地上还会回扫';
 if(trace('coil')||spring)return '让开起跳处，横移避两扑';
 if(has('Spring')&&!has('Cog'))return islands.Winder.rule;
 if(has('Pendulum'))return '左摆之后还有一记红斩';
 if(has('Magnet'))return '远处吸引，靠近会推开';
 if(has('Cog'))return islands.Catch.rule;
}

export function obsoleteLockNotice(s){
 const m=s.toast?.msg;
 return !!m&&escapementFight(s)&&(m===islands[s.id].rule||s.id==='Catch'&&m==='磁力收紧时横走，别贴墙');
}
