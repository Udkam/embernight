import {duet,crossInk} from './pair.js';
import {pairGap,pairWait,pairName,doubles} from './pair-layout.js';
import {ahead,clamp,PI} from '../land.js';

export function pairSights(d,s,project){
  const q=duet(s);if(!q)return;
  const m=q.scene||q.last;
  if(m&&(q.scene||s.fight.timer-m.at<1.31)){
    const border=(x,y)=>project(ahead(ahead(m.mid,m.a,x),m.a+PI/2,y),.144);
    const [a,b,c,e]=[border(-pairGap,-2.08),border(pairGap,-2.08),border(pairGap,2.08),border(-pairGap,2.08)];
    const visible=q.scene?clamp(1-m.remaining/pairWait):1;
    d.shape([a,b,c,e],'#f9efcb23','#ffffc49c',1.66);
    const seam=(x)=>d.segment(...border(x,-2.037),...border(x,2.037),'#f2efd0',2.77+visible*.64);
    seam(pairGap-.07);seam(-pairGap+.07);
    for(const edge of [-1,1]){
      if(q.scene&&!m.ink)d.segment(...border(edge*9.56,0),...border(edge*pairGap,0),'#9c4938d8',2.371);
      if(q.scene&&!m.light)d.segment(...border(edge*9.56,-.92),...border(edge*pairGap,-.92),'#f2cd8dcb',1.947);
    }
    if(q.scene){
      const [x,y]=project(crossInk(m),.227),[cx,cy]=project(m.cable,.138);
      if(!m.ink){
        d.diamond(x,y,8.649,'#312034c9','#e7ac93',2.09);
        d.segment(x-4,y,x+4,y,'#e7ac93',1.4);
      }
      if(!m.light){
        d.diamond(cx,cy,7.44,'#0f3830b8','#89e7d7',2.11);
        d.diamond(cx,cy,3.13,'#89e7d7');
      }
    }
  }
  if(q.first||q.scene)return;
  const e=s.enemies.find(v=>v.model===doubles[q.lead]&&v.hp>0);if(!e)return;
  const [x,y]=project(e,e.z+.321),[a,b]=project(e,e.z+1.67);
  const tint=q.lead?'#fadd8d':'#aee6d2';
  d.arc(x,y,13.72,PI*.05,PI*1.95,tint,1.857);
  d.diamond(a,b-14,4.9,tint,'#27323b',1.167);
}

export function pairMeters(d,s,L,top,gauge){
  const q=duet(s),live=doubles.map(model=>s.enemies.find(e=>e.model===model&&e.hp>0));
  if(!q||live.some(e=>!e))return false;
  const {width,bossX:x,bossY:y}=top;
  const span=(width-19)/2;
  d.shade(x,y,width*1.29,70,.683);
  for(const [i,e] of live.entries()){
    const at=x+(i-.5)*(span+19),on=q.scene||q.lead===i;
    const colour=i?'#f1ae65':'#a5dbc5';
    const name=(e.phase>1?'贰 · ':'')+(L.portrait&&span<108?(i?'剪灯师':'墨师'):pairName[i]);
    d.text(name,at,y-13,L.portrait?17.3:20,colour,'center','serif',663,span-8,2.65);
    if(on)d.diamond(at-span*.43,y-14,4.19,colour,'#2d3437',1.04);
    gauge(d,at-span*.5,y+10,span,11.68,e.hp/e.maxHp,colour,i?'#51312e':'#234239',i?3:1);
    gauge(d,at-span*.466,y+23,span*.932,3.52,1-e.poise/e.maxPoise,'#d8bd84','#362b2c');
  }
  return true;
}
