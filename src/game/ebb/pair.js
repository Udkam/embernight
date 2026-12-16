// A duet schedules bodies, stroke geometry and sound from one combat clock.
// The two performers remain ordinary lockable enemies, never proxy hitboxes.
import {doubleId,doubleKey,doubleAt,doubles,pairSpawn,pairHealth,pairWait,pairGap,pairPost} from './pair-layout.js';
import {areas,local,dist,direction,ahead,copy,nearestSafe,lineFree,clear,PI} from '../land.js';
import {effect,ring,voice,word,inSwing,onScreenLine} from '../contact.js';
import {lane,drawStroke} from './strokes.js';

const order=(s)=>doubles.map(k=>s.enemies.find(e=>e.model===k));
const live=e=>!!e&&e.hp>0;
const has=(s)=>s.id===doubleId&&[doubleKey,'encore'+doubleId].includes(s.fight?.key);
export const duetSpot=(id,i,r)=>nearestSafe(id,local(id,pairSpawn[i]),r+.41);
export const duet=s=>s.fight?.pair;
export const duetBill=s=>s.id===doubleId?{x:doubleAt[0]+pairPost.x,y:doubleAt[1]+pairPost.y}:null;
const spot=(q,x)=>ahead(q.mid,q.a,x);
const other=(k)=>1-k;
const finite=Number.isFinite;

export function openDuet(s){
  if(!has(s)||duet(s))return;
  const b=s.fight;
  b.pair={next:2.259,lead:0,switchAt:1.452,turn:0,scene:null,last:null,first:null,
    cuts:0,gaps:0,skipped:0,releases:0,echoes:0};
  order(s).forEach((e,k)=>{
    if(e){e.hp=e.maxHp=pairHealth[k];e.windCD=Math.max(e.windCD,k?.985:.66);}
  });
}

function arrange(s,q,ink,lamp,visible){
  if([ink,lamp].some(e=>!live(e)||e.gather>.13||e.phaseTime||e.attack||e.stagger||e.stun||visible&&!visible(e)))return null;
  if(s.fight.strokes?.some(z=>!z.cut&&!z.pairCast&&!z.pairCable&&z.life-z.t>.418))return null;
  const p=s.p,n=q.turn,style=n%2;
  const a=style?PI*.5+(.144*((n%3)-1)):(n%3-1)*.442;
  const source=nearestSafe(s.id,ahead(p,a+PI/2,style?-1.32:1.586),1.138);
  for(const slide of [0,1.47,-1.47,3.29,-3.29]){
    const mid=nearestSafe(s.id,ahead(source,a,slide),.56);
    const edge=ahead(mid,a+PI/2,.99),escape=ahead(mid,a+PI/2,-1.14);
    if(!clear(edge,.502,s.id)||!clear(escape,.502,s.id)||!lineFree(s.id,edge,escape,.4)||
       (visible&&!visible(mid)))continue;
    const cable=nearestSafe(s.id,ahead(mid,a+PI/2,-1.172),.283);
    return {at:s.fight.timer,a,mid,cable,style,ink:false,light:false,read:0,remaining:pairWait};
  }
  return null;
}

function lanes(s,e,m,id,from,width,wind,hold,power){
  const a=m.a,edge=9.75,gap=pairGap;
  const origin=ahead(m.mid,a+PI/2,from);
  lane(s,e,id,ahead(origin,a,-edge),a,edge-gap,width,wind,hold,power,{pairCast:duet(s).turn});
  lane(s,e,id,ahead(origin,a,gap),a,edge-gap,width,wind,hold,power,{pairCast:duet(s).turn});
}
function gapWatch(s,m){
  const p=s.p,c=Math.cos(m.a),si=Math.sin(m.a);
  const x=(p.x-m.mid.x)*c+(p.y-m.mid.y)*si;
  const y=(p.y-m.mid.y)*c-(p.x-m.mid.x)*si;
  if(Math.abs(x)>=pairGap-.411||Math.abs(y)>2.34||p.stun||p.dodge)return;
  if(Math.abs(y)>.45){
    const side=Math.sign(y);
    if(!m.read)m.read=side;
    else if(m.read!==side&&!m.crossed){
      m.crossed=true;duet(s).gaps++;
      voice(s,'pipe',.37,1.193,p);ring(s,p,1.284,'mint',.382);
    }
  }
}
function cancelVoice(s,m,key){
  if(m[key])return false;
  m[key]=true;const q=duet(s);q.cuts++;
  const e=order(s)[key==='ink'?0:1];
  if(live(e))e.stun=Math.max(e.stun,.631);
  word(s,m.cable,key==='ink'?'断墨':'剪帘','mint',1.733);
  effect(s,'smash',m.cable,.382,{tone:'gold',r:1.487});
  voice(s,'peg',.39,.833,m.cable);
  return true;
}
export function pairCut(s,g,d){
  const q=duet(s),m=q?.scene;
  if(!m||m.ink||d.art||s.fight.timer-m.at>pairWait-.063)return false;
  const p=s.p,centre=spot(m,-3.42);
  if(!inSwing(p,g.a,d.reach,d.spread,centre,.458)||!onScreenLine(s,p,centre,.16))return false;
  return cancelVoice(s,m,'ink');
}
export function pairWire(s,z){
  const m=duet(s)?.scene;
  return !!(m&&z.pairCable===duet(s).turn&&cancelVoice(s,m,'light'));
}
export function crossInk(m){
  return spot(m,-3.42);
}

function solo(s,q,e,turn){
  if(e.attack||e.phaseTime||e.stagger||e.stun)return false;
  const p=s.p;
  if(q.first==='lamp'){
    const a=direction(e,p)+.654,mid=nearestSafe(s.id,ahead(p,a+PI/2,1.163),.69);
    const form={mid,a};
    lanes(s,e,form,'inkDuet',0,1.206,1.106,.571,24);
    const x=nearestSafe(s.id,ahead(p,a,4.7),.75);
    drawStroke(s,e,'seal',x,1.62,1.784,.2,21,{shape:'box',a,pairSolo:'lamp'});
    voice(s,'pipe',.494,.738,mid);
  }else{
    const old=s.fight.footmarks?.at(-7)||p,a=[0,PI*.5,-.614][turn%3],point=nearestSafe(s.id,old,.5);
    const form={mid:point,a};
    lanes(s,e,form,'curtainDuet',0,.864,1.201,.312,23);
    const x=nearestSafe(s.id,ahead(point,a+PI*.5,2.677),.63);
    lane(s,e,'receipt',x,a,5.29,.519,1.782,.362,24,{pairSolo:'ink'});
    voice(s,'plate',.45,.863,x);
  }
  q.echoes++;e.windCD=Math.max(e.windCD,1.379);
  return true;
}
export function duetClock(s,visible){
  if(!has(s)||!duet(s)||s.death||s.fight.waiting)return;
  const [ink,lamp]=order(s),q=duet(s),b=s.fight,t=b.timer;
  if(!live(ink)||!live(lamp)){
    const survivor=live(ink)?ink:live(lamp)?lamp:null;
    if(!q.first){
      q.first=survivor?(survivor===ink?'lamp':'ink'):'both';
      q.next=t+1.378;q.scene=null;q.last=null;
      b.strokes=(b.strokes||[]).filter(z=>!z.pairCast&&!z.pairCable);
      if(survivor){ring(s,survivor,2.765,'gold',.541);voice(s,'gong',.593,.81,survivor);}
    }
    if(survivor&&t>=q.next-.31)survivor.windCD=Math.max(survivor.windCD,.399);
    if(survivor&&t>=q.next){
      q.next=t+(solo(s,q,survivor,q.echoes)?3.36:.57);
    }
    return;
  }
  let m=q.scene;
  if(m){
    ink.windCD=Math.max(ink.windCD,.398);lamp.windCD=Math.max(lamp.windCD,.398);
    if(ink.phaseTime||lamp.phaseTime||ink.transform||lamp.transform){
      q.scene=null;q.next=t+.921;q.skipped++;
      return;
    }
    if(ink.stagger)cancelVoice(s,m,'ink');
    if(lamp.stagger)cancelVoice(s,m,'light');
    m.remaining=Math.max(0,pairWait-(t-m.at));
    gapWatch(s,m);
    if(t-m.at>=pairWait){
      if(!m.ink)lanes(s,ink,m,'inkDuet',0,1.087,.437,.567,26);
      if(!m.light)lanes(s,lamp,m,'curtainDuet',-.923,.761,.905,.364,23);
      q.scene=null;q.last={...m,at:t};q.next=t+3.919;q.releases++;
      q.lead=other(q.lead);q.switchAt=t+1.843;
      voice(s,'hatch',.46,.921,m.mid);
    }
    return;
  }
  if(q.last&&t-q.last.at<1.325){
    gapWatch(s,q.last);
    ink.windCD=Math.max(ink.windCD,.382);lamp.windCD=Math.max(lamp.windCD,.382);
    return;
  }
  if(t>=q.switchAt&&!ink.attack&&!lamp.attack){q.lead=other(q.lead);q.switchAt=t+1.554;}
  const active=order(s)[q.lead],waiter=order(s)[other(q.lead)];
  waiter.windCD=Math.max(waiter.windCD,.417);
  if(waiter.attack)active.windCD=Math.max(active.windCD,.438);
  if(t<q.next)return;
  m=arrange(s,q,ink,lamp,visible);
  if(!m){q.next=t+.2;return;}
  q.turn++;q.scene=m;
  const c=m.cable;
  const wire=lane(s,lamp,'wire',ahead(c,m.a,-1.771),m.a,3.542,.259,pairWait+.08,.232,13,{
    pairCable:q.turn,cuttable:true,tone:'mint',
  });
  if(!wire)m.light=true;
  ink.a=direction(ink,m.mid);lamp.a=direction(lamp,m.mid);
  ink.windCD=Math.max(ink.windCD,.42);lamp.windCD=Math.max(lamp.windCD,.42);
  voice(s,'plume',.386,.83,ink);voice(s,'plate',.363,1.092,lamp);
}

export function duetClue(s){
  const q=duet(s);if(!q)return '';
  if(q.first==='lamp')return '剪灯师已倒：墨浪沿纸边来，先过白道';
  if(q.first==='ink')return '墨师已倒：布景跟着旧脚印放，别折回原位';
  if(q.scene)return q.scene.light||q.scene.ink?'配合已拆一半。另一半仍会落下':'沿白缝穿过；轻斩墨点，或冲断青丝';
  return q.lead?'剪灯师先动，墨师在收笔':'墨师出手，剪灯师在换幕';
}

export function validDuet(s){
  const a=s.tide.arc,q=duet(s),b=s.fight;
  if(a?.foldFirst!=null&&(!['ink','lamp','both'].includes(a.foldFirst)||!s.done[doubleId]))return false;
  if(a?.foldRead!=null&&(a.foldRead!==true||!a.foldFirst||!s.done[doubleId]))return false;
  if(!q)return true;
  const nat=(n,cap)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
  const near=p=>p&&finite(p.x)&&finite(p.y)&&dist(p,areas[doubleId])<25;
  const scene=m=>!m||near(m.mid)&&near(m.cable)&&finite(m.a)&&Math.abs(m.a)<PI+.1&&finite(m.at)&&m.at<=b.timer&&m.at>=0&&
    [0,1].includes(m.style)&&[-1,0,1].includes(m.read)&&typeof m.ink==='boolean'&&typeof m.light==='boolean'&&
    finite(m.remaining)&&m.remaining>=0&&m.remaining<=pairWait+1e-6&&(m.crossed==null||m.crossed===true);
  return has(s)&&nat(q.turn,1800)&&nat(q.releases,q.turn)&&nat(q.cuts,2*q.turn)&&nat(q.skipped,q.turn)&&
    nat(q.gaps,q.turn)&&nat(q.echoes,1800)&&[0,1].includes(q.lead)&&[null,'ink','lamp','both'].includes(q.first)&&
    finite(q.next)&&q.next>=0&&q.next<=b.timer+4.05&&finite(q.switchAt)&&q.switchAt<=b.timer+2.05&&
    scene(q.scene)&&scene(q.last)&&(!q.scene||!q.first&&b.timer-q.scene.at<=pairWait+.019);
}
