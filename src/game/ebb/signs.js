import { deepTask } from './passage.js';
import {pierBell} from '../tide/pier-watch-layout.js';
import {houndCue} from '../tide/hound-cue.js';
import { primary } from '../layout.js';
import { clamp } from '../land.js';

const paper='#f1e5c9',ochre='#f3b864',water='#82e7d8',black='#091421';
// One live explanation can be reused by the HUD without printing a
// duplicate toast. Short, different alerts still reach the lower line.
export function bossNote(s,boss){
  if(!s.tide?.arc||!s.fight||s.death||s.cut||!boss?.hp||boss.chimes)return '';
  if(boss.model==='Hound'&&boss.phase===2)return houndCue(boss);
  if(boss.model==='Weaver'&&boss.attack?.lines?.some(l=>!l.cut))return '冲断横丝';
  if(boss.model==='Hart'&&boss.image)return '真身有红签';
  if(boss.model==='Ark'&&boss.attack?.id==='holdfast')return '踩上青灯渡板';
  return boss.delta?deepTask(s):'';
}

export function tell(d,s,view,L,opts,top) {
  const {arc}=s.tide,b=s.fight;
  if(!arc||!b||s.death||s.cut)return;
  const {margin,objectiveY,bossY,bossX,width}=top;
  const boss=s.enemies.find(e=>e.boss&&e.hp);
  const {w,u,h,portrait}=L;
  const name=opts.touch?'重击':primary('heavy',opts.pad);
  const n=arc.ring,fill=n===2;
  const bell=b.bells.some(q=>q.answer&&q.hp);
  const gem=(x,y,i)=>{
    d.diamond(x,y,8.2,black,n>i?ochre:'#82949f',1.4);
    if(n>i){d.glow(x,y,14,'#ffb7597a');d.diamond(x,y,5.2,ochre);}
  };
  const waves=b.waves.length>1?(b.index+1)+' / '+b.waves.length:'';
  if(boss&&(portrait||w<873)){
    // In the stacked layout bossY+48 is *one* live hint. Put the two
    // charges beside the gauge rather than writing through that hint.
    const x=bossX-width*.5-32;
    gem(x-9,bossY+13,0);gem(x+9,bossY+13,1);
    if(fill)d.text(name,bossX-width*.5-32,bossY-11,16,ochre,'center','serif',610,51,2.6);
    if(waves)d.text(waves,bossX+width*.5+32,bossY+13,15,water,'center','latin',655,49,2.68);
  }else{
    const key=fill?name+' · 回钟':n?'再借一响':'弹反或擦身 · 借响';
    const compact=bell&&!fill;
    d.group(()=>{
      d.shade(compact?37:94,1,compact?112:238,37,.636);
      gem(0,0,0);gem(21,0,1);
      if(!compact)d.text(key,41,0,16.8,fill?ochre:paper,'left','serif',590,171,3.38);
      if(waves)d.text(waves,compact?49:214,0,14.4,water,'left','latin',600,55,3.16);
    },portrait?w*.5-(compact?39:110):margin+15,objectiveY+(boss?0:30),0,1,portrait?.87:1);
  }
  const pier=pierBell(s);
  for(const q of b.bells.filter(v=>v.answer&&v.hp&&v!==pier)) {
    const p=view.project(q.x,q.y,3.67),x=clamp(p.x/u,82,w-82),y=clamp(p.y/u,portrait?205:115,h-123);
    const flash=q.charge<.48;
    d.shade(x,y,129,34,.82);
    d.text(flash?'钟波将至':name+'  碎钟',x,y,17,flash?ochre:paper,'center','serif',620,130,3.5);
    d.diamond(x,y+17,4,ochre,black,1.17);
  }
  const instruction=bossNote(s,boss);
  if(instruction){
    d.shade(bossX,bossY+48,boss.delta?361:211,31,.726);
    d.text(instruction,bossX,bossY+48,16.6,water,'center','serif',610,boss.delta?337:199,3.75);
  }
}

