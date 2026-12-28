import { clamp, PI } from '../land.js';
import { primary } from '../layout.js';
import { forms, echoes, moves, variations } from '../catalog.js';
import { artCost, artLock, artPeriod, borrowed, echoOf, maxSteps } from '../contact.js';
import { canAsk } from '../ebb/skiff.js';
import { driftView } from '../ebb/spring-petal-drift.js';
import { scrollState } from '../ebb/spring-scroll-foot.js';
import {driftReach} from '../ebb/drift.js';
import {bellReach} from '../ebb/seventh-score.js';
import {lockCrank} from '../ebb/lock-watch.js';
import {scaleReach} from '../ebb/counter-scale.js';
import {shadeReach} from '../ebb/shade-lamp.js';
import {foldRoom} from '../ebb/folded-measure.js';
import { nearby } from '../libretto.js';
import { bone, gold, ink, mint, pale, shadow, silver } from '../ink.js';
import { ability, cameo, mark, stroke } from './woodcut.js';
import { counterTarget } from './undertow.js';

const { min, max, ceil } = Math;
const shortcut = (key, pad) => primary(key,pad).replace('十字键 ','');
const plate = (d,x,y,w,h) => {
  const { linear, rect } = d;
  rect(x,y,w,h,linear(x,y,x,y+h,[[0,'#05101900'],[.35,'#030a14ae'],[1,'#030914e7']]));
};
// Prompts use the same centre for text, backing and hit region. At a lip
// the work surface can be a metre below the player's standing floor.
export function promptCentre(anchor,feet,head,scale,L,lower){
  const x=clamp(anchor.x,117,L.w-117);
  const y=clamp(anchor.y-13,101,L.h-96);
  const half=123+.81*scale;
  const clearance=39+.278*scale;
  if(Math.abs(feet.x-x)>half||y<=head.y-clearance||y>=feet.y+clearance)
    return {x,y};
  const above=head.y-clearance;
  const ribbon=topLayout(L);
  const guard=x-135<ribbon.end||x+135>L.w-165?ribbon.captionY+33:101;
  if(above>=guard)return {x,y:above};
  if(feet.y+clearance<=lower-28)return {x,y:feet.y+clearance};
  // Rare short displays with the avatar against the top edge.
  const side=feet.x<L.w/2?feet.x+half:feet.x-half;
  if(side>116&&side<L.w-116)return {x:side,y};
  return {x,y:max(79,above)};
}
export function topLayout(L) {
  const { portrait, cozy, w, small } = L;
  const scale = min(portrait ? .839 : cozy ? .886 : 1, (w-169)/394);
  const margin = portrait ? 12 : small ? 18 : 24;
  const top = portrait || small ? 12 : 19;
  const stack = portrait || w < 873;
  const end = margin + 384*scale;
  const right = w - (small || cozy ? 202 : 228);
  const width = stack ? min(w*.73,512) : min(548,right-end-57);
  // Put the two ink charges directly under the health sash, in the gap
  // beside the compass. The instruction gets its own row under both.
  const objectiveY=top+105*scale+18;
  const ringY=objectiveY-3;
  return {scale, margin, top, end, objectiveY, ringY,
    captionY:portrait?max(135,ringY+36):objectiveY,
    bossX:stack ? w*.5 : min(right-width*.5, max(w*.54,end+44+width*.5)),
    bossY:stack ? top+scale*105+40 : small ? 47 : 58, width};
}


// One red sash runs into the health gauge. Loss of life uncovers the charcoal
// beneath it. Keep the resource counts aligned with the trailing end of the ink.
const paper='#f6efdc', chalk='#dadacf', faint='#bdcecb';
export function gauge(d,x,y,w,h,q,tone,trail='#5f403e',cuts=0){
  const {group,c,shape,segment}=d;
  const band=[[0,h*.07],[w*.31,h*.08],[w*.48,0],[w*.49,h*.07],[w,h*.046],
    [w-3,h*.38],[w+5,h*.34],[w-11,h*.65],[w-3,h*.91],[w*.67,h*.95],
    [w*.52,h*.98],[w*.51,h*.93],[w*.21,h],[w*.16,h*.93],[0,h*.993]];
  group(()=>{
    shape(band,trail,'#080d16',3.71);
    group(()=>{
      c.clip();
      const v=w*clamp(q);
      shape([[-2,-1],[v+8,-1],[v-1,h*.34],[v+1,h*.36],[v-5,h*.78],[v-1,h+1],[-2,h+2]],tone);
      shape([[0,h*.25],[w*.52,h*.08],[w,h*.09],[w*.56,h*.16]],'#fff9db8a');
      shape([[0,h],[w*.066,h*.58],[w*.26,h*.93],[w*.9,h*.76],[w,h]],'#1b071635');
      if(cuts)for(let j=1;j<cuts;j++){
        const a=w*j/cuts;
        segment(a,-1,a-2,h*.36,'#130c18aa',1.5);
        segment(a-3,h+1,a-2,h*.76,'#130c188a',1.13);
      }
      if(q>0 && q<1)segment(v+4,0,v-5,h,'#fff2d6',1.68);
    });
    shape([[1,-2.57],[w*.62,-2.9],[w*.42,-1.57]],'#f0dec591');
    shape([[w*.68,h+.81],[w+6,h*.95],[w*.926,h+2.31]],tone+'ac');
  },x,y-h*.5);
}
export function portraitHUD(d,s,opts) {
  const {p}=s;
  const { group, shape, text, segment, glow }=d;
  const t=opts.reduced ? 0 : s.now;
  const x=80, w=210, cost=artCost(s);
  stroke(d,157,39,406,86,'#070f18',-.027,.45);
  stroke(d,191,79,355,34,'#040c13',-.016,.56);
  gauge(d,x,26,w,21,p.hp/p.maxHp,p.hurt>0?'#ff8563':'#ea4738','#4c2123',Math.ceil(p.maxHp/22));
  gauge(d,x,51,w,11,p.focus*.01,'#51d9c7','#1c444b');
  const target=x+w*cost*.01;
  shape([[target-3,42],[target+4,42],[target-2,51]],paper);
  segment(target+.1,43,target-2,57,'#0e2525b6',1);
  if(p.focus>=cost&&!artLock(s))glow(target,47,13,'#a1fff58e');
  text(p.hp,336,24,24.4,paper,'right','latin',700,36,2.9);
  text('/ '+p.maxHp,342,26.2,17.4,chalk,'left','latin',500,40,2.5);
  text(p.focus|0,310,51,16.93,'#90e8d9','left','latin',615,42,2.47);
  const y=79;
  const n=maxSteps(s);
  for(let j=0;j<n;j++){
    const a=117+25*j;
    const q=j<p.steps ? 1 : j===p.steps&&p.reload?1-p.reload/.971:0;
    group(()=>{
      shape([[-13,7],[0,-8],[13,-10],[2,5]],'#263c41',shadow,1.47);
      if(q)shape([[-13,7],[13*q-12,7-15*q],[13*q-12+12*q,6-16*q],[2,5]],'#8fede0');
      segment(-15,5,-3,-8,'#dff8e3',1.24);
    },a,y);
  }
  segment(181,y+6,185,y-7,'#efe7d886',1.16);
  mark(d,'oil',210,y,14.41,p.flasks?1:.63);
  text(p.flasks+' / '+p.maxFlasks,228,y,18.9,p.flasks ? paper:faint,'left','latin',650,46,2.4);
  segment(279,y+6,283,y-7,'#efe7d886',1.16);
  mark(d,'cash',308,y,14.39);
  text(s.cash,324,y,19.8,paper,'left','latin',680,51,2.4);
  cameo(d,p,44,49,48.8,t,s.spring);
}

export function activeMoves(s) {
  const p = s.p, need = artCost(s), waiting=artLock(s), relay = !!s.tide?.relaying;
  const echo = s.tide && !s.fight ? null : echoOf(s);
  const action = [
    { key:'guard', id:'guard', label:relay?'迎浪':'弹反', fill:1-p.guardCD/.48 },
    { key:'dash', id:'dash', label:relay?'穿浪':'冲刺', fill:p.steps>0?1-p.dashCD/.261:1-p.reload/.971 },
  ];
  if(relay) return action;
  const free = !!counterTarget(s);
  const variant = !free && !waiting && p.focus>=need && borrowed(s)>0;
  const branch = free ? moves.undertow : variant ? variations[s.form] : forms[s.form];
  const full = p.focus>=need && !waiting;
  action.push({
    key:'art', id:free ? 'undertow' : s.form, label:branch.name, variant,
    cast:free ? p.counter/1.029 : variant ? borrowed(s)/1.034 : 0,
    fill:free ? 1 : clamp(waiting ? 1-waiting/artPeriod(s) : p.focus/need), ready:free || full,
    seconds:free || !waiting ? 0 : (ceil(waiting*10)/10).toFixed(1),
  });
  const rope=driftReach(s),tone=bellReach(s)||(lockCrank(s)?'改水':scaleReach(s)?'卸砣':shadeReach(s)?'转灯':null);
  if(tone)action.push({key:'interact',id:'hand',label:tone,ready:true});
  else if(rope) action.push({key:'interact',id:'hand',label:'松缆',ready:rope.on});
  else if(echo) action.push({key:'interact',id:echo,label:echoes[echo].name,fill:1-p.echoCD/12,seconds:ceil(p.echoCD)});
  return action;
}

// Virtual pixels, the same units used for pointer hit regions. Reserve the same
// space at the lower edge for three keys, or a fourth once a seal is obtained.
export function commandLayout(L,count) {
  const {w,h,small,portrait} = L;
  const step = min(small ? 98 : portrait ? 107 : 108, (w-(portrait ? 12 : 42))/count);
  const r=min(small ? 23 : portrait ? 26 : 28, step*.283);
  const right=portrait ? .5*(w-step*count) : small ? 15 : 21;
  const left=w-right-step*count;
  const bottom=small ? 23 : 27;
  return { step, r, left, center:left+step*count*.5, right,
    y:h-bottom-r-15, labelY:h-bottom, lip:h-bottom-2*r-24 };
}

function notes(d,s,L,opts,layout) {
  if(opts.tips && !s.fight) return;
  const {w,h}=L;
  const active=!s.fight&&nearby(s);
  const listen=!s.fight&&scrollState(s)&&!active;
  const hand=!active&&s.spring&&driftView(s)?.canTouch?'捧花':canAsk(s)&&!active?'问路':'交互';
  const entries=s.fight
    ? [['lock',s.locked?'解锁':'锁敌'],['light','轻击'],['heavy','重击'],['heal','灯油']]
    : s.tide?.relaying ? [['move','移动'],['interact','交互']]
    : [['move','移动'],listen?[opts.sightKey&&!opts.pad?'springSight':'interact','听水']:
      ['interact',hand],['heal','灯油'],['manual','刀谱']];
  const stack=layout.left<326;
  const budget=stack?w-26:layout.left-54;
  if(opts.rearKey&&!opts.pad&&!opts.touch&&budget>=462)entries.push(['rear',opts.rear?'远观':'近肩']);
  const parts=entries.map(([key,label])=>{
    const letter=key==='rear'?'C':key==='springSight'?'V':opts.pad&&key==='move'?'左杆':shortcut(key,opts.pad);
    const width=letter.length===1?16:min(75,letter.length*12.62+4);
    return {key,label,letter,width,span:width+label.length*18.23+37};
  });
  const total=parts.reduce((v,s)=>v+s.span,0)-29;
  const scale=min(1,budget/total);
  const x=stack?(w-total*scale)*.5:35;
  const y=stack?layout.lip-13:layout.labelY;
  d.group(()=>{
    let at=0;
    for(let i=0;i<parts.length;i++){
      const {key,label,letter,width,span}=parts[i];
      const active=opts.held.has(key)||key==='lock' && s.locked;
      if(i)d.segment(at-16,6,at-13,-6,'#f0e0c674',1.24);
      d.text(letter,at+width*.5,0,19.6,active?'#8bffe8':'#edb08a','center','latin',690,width+2,2.1);
      d.text(label,at+width+8,0,18.1,active?paper:chalk,'left','serif',570,39,2.86);
      at+=span;
    }
  },x,y,0,1,scale);
}

export function keysHUD(d,s,L,opts) {
  const {w,h}=L;
  const moves=activeMoves(s), layout=commandLayout(L,moves.length);
  const {step,r,left,y,labelY}=layout;
  plate(d,0,h-68,w,68);
  const diagram=s.id===foldRoom&&s.fight;
  if(!diagram)notes(d,s,L,opts,layout);
  const size=min(18.8,step*.186);
  stroke(d,layout.center,y+9,step*(moves.length+.06),r*1.89,'#040a12',-.031,.51);
  for(let i=0;i<moves.length;i++){
    const a=moves[i], key=shortcut(a.key,opts.pad), press=opts.held.has(a.key);
    const x=left+step*(i+.5);
    const accent=a.cast>0||press||a.seconds>0||a.ready&&a.key==='interact';
    // The ink cut can be quieter without shrinking the pointer target or
    // fading the active parry and the cooldown countdown.
    d.group(()=>ability(d,a,x,y,r,opts,s.now),0,0,0,accent?1:s.fight?.82:.673);
    const wide=/[^\u0000-\u00ff]/.test(key);
    const labelWidth=size*a.label.length;
    const keyWidth=clamp((wide?17:13.7)*key.length,16,step-labelWidth-14);
    const start=x-(labelWidth+keyWidth+9)*.5;
    const strong=a.cast>0||press;
    if(!diagram){
      if(strong)stroke(d,x,labelY,step*.873,29,'#ae2d1b',-.06,.98);
      d.text(key,start+keyWidth*.5,labelY,wide?size*.931:size*1.102,strong?paper:'#edb08a',
        'center',wide?'serif':'latin',670,keyWidth+2,2.13);
      d.text(a.label,start+keyWidth+9,labelY,size,paper,'left','serif',630,labelWidth,3.16);
    }
    d.region(a.key,x-step*.458,y-r-8,step*.916,labelY+24-y+r,a.label);
  }
}
export function touchSize(L) {
  return min(L.portrait ? 49.4 : L.small ? 47.3 : 52.5,L.w/9.08,L.h/10.65);
}
// Fixed baselines matter more than equal icon bounds. Keep the thumb on the
// same attack when an enemy dies, a seal unlocks or an interaction appears.
export function touchSlots(s,L,active) {
  const r=touchSize(L),rx=L.w-1.243*r,ry=L.h-1.355*r;
  const { p }=s,[guard,dash,art,echo]=activeMoves(s);
  const rope=driftReach(s),tone=bellReach(s)||(lockCrank(s)?'改水':scaleReach(s)?'卸砣':shadeReach(s)?'转灯':null);
  const moves=[];
  const put=(a,col,row,scale,hint=a.label)=>moves.push({...a,x:rx-col*1.952*r,y:ry-row*1.973*r,n:r,scale,hint});
  if(!s.tide?.relaying) {
    put({key:'light',id:'light',label:'轻击'},0,0,.904);
    put({key:'heavy',id:'heavy',label:'重击'},0,1,.814);
    put(art,1,1,.75);
    if(s.fight) put({key:'lock',id:'lock',label:s.locked?'解锁':'锁敌',ready:!!s.locked},2,1,.665);
    moves.push({key:'heal',id:'oil',label:'灯油',x:1.561*r,y:L.h-4.209*r,n:r,scale:.76,
      fill:p.flasks?1-p.healCD/1.261:0,hint:'油 '+p.flasks,seconds:p.healCD>0?p.healCD.toFixed(1):0});
  }
  put(dash,2,0,.821,guard.label==='迎浪'?'穿浪':'冲刺');
  put(guard,1,0,.832);
  if(active && !s.fight) put({key:'interact',id:'hand',label:active.action,ready:true},2,1,.739,
    active.id==='rally'?(active.retry?'再战':'整备'):'交互');
  else if(!s.fight&&!s.cut&&!s.death&&scrollState(s)) put({key:'springSight',id:'hand',label:'听水',ready:true},2,1,.708);
  else if(s.spring&&driftView(s)?.canTouch) put({key:'interact',id:'hand',label:'捧花',ready:true},2,1,.708);
  else if(canAsk(s)&&!echo) put({key:'interact',id:'hand',label:'问路',ready:true},2,1,.708,'问路');
  else if(echo&&!rope&&!tone) {
    if(L.w<11.42*r) moves.push({...echo,x:1.561*r,y:L.h-6.205*r,n:r,scale:.714,hint:echo.label});
    else put(echo,3,1,.738);
  }
  if(rope||tone)moves.push({key:'interact',id:'hand',label:tone||'松缆',ready:tone?true:rope.on,x:1.561*r,y:L.h-6.205*r,n:r,scale:.704,hint:tone||'松缆'});
  return moves;
}
export function touchHUD(d,s,L,opts) {
  const { diamond, group, circle, icon, segment, text, region }=d;
  const { cos, sin }=Math;
  const r=touchSize(L), ry=L.h-1.63*r;
  const joy = opts.stick;
  const aim = opts.freeAim;
  if (aim?.angle != null) {
    const x = aim.x / L.u,
      y = aim.y / L.u;
    const dx = cos(aim.angle),
      dy = sin(aim.angle),
      reach = (1 + aim.strength * 0.377) * r;
    circle(x, y, r * 1.333, '#06203544', '#c3e1d866', 1.437);
    segment(x, y, x + dx * (reach - 8), y + dy * (reach - 8), '#80efdc9a', 2);
    d.arc(x, y, reach - 6, aim.angle - 0.5, aim.angle + 0.5, mint, 1.911);
    icon('arrow', x + reach * dx, y + reach * dy, 11.92, bone, aim.angle);
  }
  const cx = joy ? joy.x / L.u : 1.561 * r,
    cy = joy ? joy.y / L.u : ry;
  group(
    () => {
      circle(cx, cy, 1.226 * r, '#04122346', '#e6d5aa82', 1.818);
      circle(cx, cy, 1.021 * r, null, '#a1beb96b', 1.342);
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2;
        diamond(cx + r * cos(a), cy + r * sin(a), 4.92, '#f1d49a8a');
      }
      circle(cx + (joy?.u || 0) * r, cy + (joy?.v || 0) * r, 0.661 * r, '#293b4bcf', '#e4c389', 1.724);
      diamond(cx + (joy?.u || 0) * r, cy + (joy?.v || 0) * r, 6.271, pale);
    },
    0,
    0,
    0,
    joy ? 1 : 0.762,
  );

  const active = s.tide?.city?.trial?.id==='Radio' ? null : nearby(s);
  const moves=touchSlots(s,L,active);
  const n=touchSize(L);
  for(const a of moves){
    const {key,hint,x,y,label}=a;
    const down=opts.held.has(key);
    const xx=x, yy=y+n*.639;
    const bright=down || a.cast>0 || (key==='lock'&&s.locked);
    const size=(key==='light'||key==='heavy')?.885:.811;
    group(()=>ability(d,a,x,y-n*.111,n*a.scale*size,opts,s.now),
      0,0,0,bright||a.seconds>0?1:.88);
    stroke(d,xx,yy,n*1.337,n*.482,bright?'#ba3823':'#060e17',-.038,bright?.962:.824);
    text(hint,xx,yy,L.small?17.05:17.45,paper,'center','serif',613,n*1.296,2.35);
    region(key,x-n*.934,y-n*.948,1.868*n,1.896*n,label);
  }
}

export function messageBox(s,L,opts) {
  const {mx,w,h,portrait} = L;
  if(opts.touch) {
    const r=touchSize(L);
    if(portrait || w<779) {
      const spare=s.seals.length && s.fight?1.429*r:0;
      return {x:mx+spare,y:h-(portrait?5.54:5.16)*r,width:w-2*spare-49};
    }
    const start=3.728*r, end=w-6.28*r;
    return {x:(start+end)*.5,y:h-59,width:min(end-start,563)};
  }
  const layout=commandLayout(L,activeMoves(s).length);
  const top=layout.left<326 ? layout.lip-76 : layout.lip-34;
  if(!portrait && w>=904){
    const free=layout.left-61;
    return {x:min(mx,free*.692),y:h-98,width:min(532,free*.599)};
  }
  return {x:mx,y:top,width:min(w-48,513)};
}
