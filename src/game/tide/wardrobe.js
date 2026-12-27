import { clamp, mix, PI, sin, cos } from '../land.js';
import { forms, moves } from '../catalog.js';
import { stroke, mark } from './woodcut.js';
import { rootReady } from '../ebb/nursery-way.js';

const { min, max }=Math;
const ease=v=>clamp(v)**2*(3-2*clamp(v));
const paper='#fff1d9', slate='#b9cecc', warm='#edb279';
export const inBag=m=>m?.type==='folio' && m.page===1;

export function fit(m, amount) {
  m.loupe=clamp((m.loupe||0)+amount,0,1);
}
function playPose(m,slot) {
  m.pose=slot;
  m.since=m.elapsed||0;
  m.loupe=0;
}
export function wardrobePress(m,key,spring=false) {
  if (!inBag(m)) return false;
  if (key==='spin-' || key==='spin+') {
    m.rotation=(m.rotation||0)+(key==='spin-'?-1:1)*PI/6;
    return true;
  }
  if(!m.lookAt) {
    if(key!=='inspect' && key!=='accept') return false;
    m.lookAt=true;
    m.pose=-1;
    m.loupe=0;
    m.pitch=0;
    return true;
  }
  if (key==='back'||key==='pause') {
    m.lookAt=false;m.loupe=0;m.pitch=0;m.pose=-1;
  } else if (key==='closer'||key==='further') fit(m,key==='closer'?.25:-.25);
  else if (key==='front') {
    m.rotation=0;m.pitch=0;m.loupe=0;m.pose=-1;
  } else if (spring&&key==='springAct') playPose(m,-2);
  else if (key==='accept'||key==='interact') playPose(m,m.pose===-2?0:((m.pose??-1)+1)%3);
  else if (/^#[012]$/.test(key)) playPose(m,Number(key[1]));
  else if (['light','heavy','art'].includes(key)) playPose(m,['light','heavy','art'].indexOf(key));
  else return key!=='map';
  return true;
}

// The controls preview the current loadout on a disposable pose. Never point
// this routine at the actor in the save, even if the book opened mid-swing.
export function rehearsal(s,subject,reduced) {
  const m=s.panel;
  if(!m.lookAt || !(m.pose>=0)) return;
  const t=reduced?.382:(m.elapsed-m.since)*.578;
  const key=m.pose===0?'cut':m.pose===1?'cleave':s.form;
  if(key==='veil'){
    if(t<1.07){
      subject.guard=1;subject.parryGlow=.173*ease((1.07-t)*3);
      subject.clone=1;
    }
    return;
  }
  const score=m.pose===0?['cut','draw','finish']:[key];
  let local=t;
  if(m.pose===1) {
    if(local<.286){subject.charge=local+.013;return;}
    local-=.286;
  }
  for (const name of score) {
    const move=moves[name];
    if(local<move.dur) {
      const pos=reduced?move.beats[0]+.033:local;
      subject.swing={key:name,t:pos,duration:move.dur,beats:move.beats,beat:move.beats.filter(a=>a<=pos).length};
      if(name==='tide')subject.z=.21*sin(PI*clamp(pos/.461));
      return;
    }
    local-=move.dur;
  }
}
export function previewCamera(s,ratio,reduced){
  const m=s.panel, tall=ratio<.928, close=m.lookAt;
  const q=close?(reduced?m.loupe||0:m.focusDepth||0):0;
  // Leave headroom for the tip of the blade when the heavy swing passes
  // directly overhead. Return to the same framing as the final foot plants.
  const age=(m.elapsed||0)-(m.since||0);
  const headroom=m.pose===1?(reduced?1:ease(age/.389)*ease((1.611-age)/.471)):0;
  const full=tall?max(4.53,ratio*5.88):max(4.63,ratio*(3.963+.61*headroom));
  const base=tall?max(3.979,ratio*9.211):max(8.433,ratio*5.316);
  // Keep rehearsals legible. The last third of a still inspection moves
  // up and levels out towards the eyes rather than clipping the bun.
  const face=close && !(m.pose>=0) ? ease((q-.59)/.41) : 0;
  const torso=mix(full,max(1.486,1.839*ratio),q);
  const w=close?mix(torso,s.spring?max(1.39,1.397*ratio):max(.665,.862*ratio),face):base;
  const phi=mix(tall?.185:.213,.044,face)+(close?m.pitch||0:0);
  return {w,phi,scale:close?1:0,
    mid:close?mix(mix(1.082+.157*headroom,1.48,q),s.spring?1.487:1.897,face):1.123,
    dx:close||tall?0:.251*w,
    dy:(close?(tall?.043:.029):tall?.232:0)*w/ratio/cos(phi),
    angle:(s.spring?1.364:1.134)+(m.rotation||0)};
}

// Pointers are scoped to the leaf where the gesture started. Switching tabs
// ends a drag; a lifted second finger cannot dispatch a click to another item.
export function turntable() {
  const hands=new Map();
  const separation=()=>{const [a,b]=hands.values();return max(3,Math.hypot(a.x-b.x,a.y-b.y));};
  return {
    begin(m,id,pt){if(inBag(m)&&hands.size<2)hands.set(id,{...pt,m});},
    clear(){hands.clear();},
    end(id){hands.delete(id);},
    move(m,id,pt,width,height){
      const finger=hands.get(id);
      if(!finger)return false;
      if(finger.m!==m||!inBag(m)){hands.clear();return false;}
      const scale=min(width*(m.lookAt?.78:.481),height*.706,694);
      if(hands.size===2&&m.lookAt){
        const old=separation();
        Object.assign(finger,pt);
        fit(m,Math.log(separation()/old)*.78);
      } else {
        m.rotation=(m.rotation||0)+(pt.x-finger.x)*2*PI/scale;
        if(m.lookAt)m.pitch=clamp((m.pitch||0)+(pt.y-finger.y)*1.55/scale,-.398,.499);
        Object.assign(finger,pt);
      }
      return true;
    },
  };
}

export function fittingRoom(d,s,L,opts) {
  const m=s.panel,{mx,w,h,portrait,small}=L;
  const {text,icon,region,segment,group,linear,rect}=d;
  region('model',0,0,w,h,'拖动转身与俯仰，双指缩放');
  rect(0,0,w,h,linear(0,0,0,h,[[0,'#040b16d9'],[.226,'#040b1600'],[.702,'#040b1600'],[1,'#030812e5']]));
  const top=portrait?50:small?39:48;
  const back=portrait?36:52;
  icon('back',back,top,17.427,opts.hover==='back'?warm:paper);
  region('back',back-31,top-31,portrait?65:156,62,'回到行囊');
  if(!portrait) text((opts.touch?'':opts.pad?'B   ':'Esc   ')+'行囊',back+25,top,17.3,paper,'left','serif',580,98,2.61);
  if((m.loupe||0)<.214){
    d.spaced(s.spring?'阿缺':'行山人',mx,top,portrait?29.21:33.32,paper,5.41,'title',590);
    stroke(d,mx,top+24,83,2.75,'#ee6241',-.025);
  }
  const right=w-(portrait?42:61);
  text('复位',right,top,18.91,opts.hover==='front'?paper:warm,'center','serif',610,57,2.4);
  region('front',right-36,top-30,72,60,'复位');
  if(s.spring){
    const label=rootReady(s)?'看水':'藏花',y=top+56;
    const on=m.pose===-2||opts.hover==='springAct';
    if(on)stroke(d,right,y,67,34,'#a63425',-.04,.97);
    else d.shade(right,y,90,39,.87);
    text(label,right,y,18.4,on?paper:warm,'center','serif',610,60,2.4);
    region('springAct',right-36,y-24,72,48,'演示'+label);
  }
  const mid=portrait?h*.652:h*.429;
  for(const n of [-1,1]){
    const span=min(w*.401,h*.796),zoom=s.spring?ease(m.loupe||0):0;
    const x=mx+n*mix(span,mx-41,zoom);
    const key=n<0?'spin-':'spin+';
    d.glow(x,mid,44,'#030916ba');
    icon('arrow',x,mid,17.35,opts.hover===key?paper:warm,n<0?PI:0);
    region(key,x-32,mid-27,64,54,n<0?'向左转身':'向右转身');
  }
  const span=min(172,w*.26), q=m.loupe||0;
  const zy=h-(portrait?min(243,h*.249):small?136:157);
  const zx=portrait?mx:w-165;
  segment(zx-span/2,zy,zx+span/2,zy,'#e4e9d670',2.19);
  segment(zx-span/2,zy,zx+span*(q-.5),zy,warm,2.19);
  stroke(d,zx+span*(q-.5),zy,5.64,20.127,paper,.25);
  for(const k of [-1,1]){
    const x=zx+k*(.5*span+38);
    const key=k<0?'further':'closer';
    text(k<0?'−':'＋',x,zy,27.81,opts.hover===key?paper:warm,'center','body',550);
    region(key,x-30,zy-30,60,60,k<0?'拉远':'拉近');
  }
  const rot=m.rotation||0, tick=portrait?4.22:5.88;
  if(!portrait && w>947)group(()=>{
    for(let j=-13;j<=13;j++) {
      const major=j%3===0,x=j*tick;
      segment(x,-1,x,major?-10:-5,major?'#dfba83':'#788f98',1.28);
    }
    const dx=12*tick*Math.atan2(sin(rot),cos(rot))/PI;
    stroke(d,dx,-4,4.6,17,'#f46340',.1);
    text((Math.round(rot*180/PI)%360+360)%360+'°',110,-5,18.18,paper,'left','latin',600);
  },132,zy);
  const distance=min(173,(w-22)/3), y=h-(portrait?min(126,h*.127):small?75:82);
  const options=[['light','连斩'],['heavy','劈山'],[s.form,forms[s.form].name]];
  for (let j=0;j<3;j++){
    const [id,title]=options[j];
    const x=mx+(j-1)*distance, on=m.pose===j||opts.hover==='#'+j;
    if(on) stroke(d,x,y,distance*.897,43,'#a63425',-.04,.97);
    else d.shade(x,y,distance*1.43,47,.913);
    mark(d,id,x-33,y,21.41);
    text(title,x+17,y,19.82,on?paper:slate,'center','serif',640,61,2.337);
    region('#'+j,x-distance*.466,y-27,distance*.932,54,'演练'+title);
  }
  const note=opts.touch?'拖动转身或俯仰　·　双指缩放　·　点招式演练':
    opts.pad?'← →   转身　　 ↑ ↓   缩放　　 A   演练　　 B   行囊':
    '拖动转身或俯仰　　 滚轮缩放　　 1 – 3   演练　　 Enter   换招';
  text(note,mx,h-(portrait?49:small?21:28),small?16:17.5,slate,'center','body',530,w-32,2.4);
}
