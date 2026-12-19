import {dist,direction,wrap,clamp} from '../land.js';
import {paintMooring,paintShutter} from './orrery-harbor-set.js';
import {shutterHit} from './orrery-shutter.js';
import {penAngle} from './strokes.js';
import {skyMark,skyRing,spent,onSkyPath,starDescent} from './sky-strike.js';

function sweeping(z,p){
 if(!z||z.wind-z.t>.312)return false;
 const d=dist(z,p),pad=p.r*.226,r=z.r+pad;
 if(d>Math.hypot(z.reach+pad,r))return false;
 const angle=wrap(direction(z,p)-penAngle(z))*Math.sign(z.spin);
 const travel=Math.abs(z.spin)*Math.min(.54,z.life-Math.max(z.wind,z.t));
 const edge=Math.asin(Math.min(1,r/(d||1)));
 return angle>=-edge&&angle<travel+edge;
}

// The moving actor, the shaft left behind at his last station, and
// the three satellites of a cancelled drop all have separate clocks.
export function orreryHint(s,e){
 if(s.id!=='Epicycle'||e?.model!=='Orrery'||!e.hp||e.phaseTime)return;
 const marks=(s.fight.strokes||[]).filter(z=>z.owner===e.id&&!spent(z));
 const find=k=>marks.find(z=>z.kind===k);
 const p=s.p,a=e.attack,body=a&&!a.contact&&a.stage!=='recover';
 const rope=find('mooringCast'),iris=find('skyShutter');
 if(rope)return rope.t<rope.wind?'泊绳将收，离开两线之间':'泊绳绷紧，别踩回去';
 if(iris){
  if(iris.verbThrown)return '铜光未散，别走进亮面';
  if(!shutterHit(iris,p))return dist(iris,p)>iris.r?'留在铜盘圈外':'守住器影，等铜光退去';
  return '铜盘将亮，避入器影或退到圈外';
 }
 const rod=find('meridian'),sweep=sweeping(rod,p),comet=find('comet');
 const rings=marks.filter(z=>z.kind==='celestial');
 const ring=rings.length>1?'双环逆转，逐层找缺口':'跟着星环缺口走';
 if(body&&a.id==='skyFall'){
  if(!a.locked)return '落星追脚，等红圈合拢';
  if(comet&&dist(a.origin,p)>=a.reach+p.r*.891*.67)return '已出大圈，避开脚边伴星';
  return comet?'离开大圈，别踩伴星':'落点已定，离开红圈';
 }
 if(comet)return '伴星还在，别踩小圈';
 if(body&&a.cue&&(a.id==='skyChord'||a.id==='skyPath')){
  if(sweep)return '金星可弹反，扫杆要闪开';
  return a.id==='skyChord'?'手中星亮，弹开天轴':'星尖泛金，迎面弹反';
 }
 if(sweep)return '扫杆逼近，绕开或闪过';
 if(body&&a.id==='skyPath'&&a.locked&&onSkyPath(s))
  return rings.length?'横移避冲，别撞上星环':'错开星尖，或等金光弹反';
 if(body&&a.id==='skyDust'&&!a.verbBeat&&a.stage==='wind')
  return '星沙扇开，拉远穿缝';
 if(body&&a.id==='skyChord')return rings.length?'避开横斩，留心脚下星环':a.stage==='wind'?'避开横斩，或等星尖泛金':'避开天轴的横扫';
 if(rings.length)return ring;
 if(rod)return '避开转动的扫杆';
 if(body&&a.id==='skyPath')return a.locked?'别踏回冲路':'天轴压低，留一步横移';
 if(e.stagger>0)return '天轴失衡，近身追击';
 if(e.stun>0&&s.p.who===e.id&&p.parryGlow>0)return '天轴弹开，趁势还击';
 if((s.shots||[]).some(q=>!q.ally&&q.owner===e.id&&dist(q,p)<q.speed*Math.min(q.life-q.t,1.84)&&
   Math.cos(direction(q,p)-q.a)>0))return '星沙未尽，穿两星之间';
 if(a?.id==='skyChord')return a.contact?'横斩已过，留心星尖':'天轴挥空，趁势还击';
 if(a?.id==='skyDust'&&a.verbBeat)return '铜光已退，可以近身';
 if(s.fight.verse&&!s.fight.verse.opened)return '看他手中的星';
}

function sweepTrack(d,z,point,pad){
 const w=z.r+pad,u=z.reach+pad,side=Math.sign(z.spin);
 const ready=z.t>=z.wind,rim=ready?'#ffedbc':'#f4c38e';
 const band=[point(-pad,-w),point(u,-w),point(u,w),point(-pad,w)];
 d.shape(band,ready?'#ce592e8a':'#a352373f','#151324ed',4.8);
 d.shape(band,null,rim,ready?2.67:1.7);
 // Teeth are on the advancing side only, never inside a gap.
 for(let x=1.14;x<u-.5;x+=1.47){
  const teeth=[point(x-.32,-side*.17),point(x,side*w*.78),point(x+.32,-side*.17)];
  d.shape(teeth,null,'#271729c2',4.11,false);
  d.shape(teeth,null,rim,2.09,false);
 }
 d.segment(...point(.28,-side*w*.68),...point(u-.24,-side*w*.68),'#f9d083bb',1.37);
}

export function paintOrreryTrack(d,z,path,project,circular,reduced,pad){
 if(!skyMark('Epicycle',z))return false;
 if(spent(z))return true;
 const a=penAngle(z),ready=z.t>=z.wind,t=clamp(z.t/z.wind);
 if(z.kind==='mooringCast')return paintMooring(d,z,path,t,ready,pad,reduced);
 if(z.kind==='skyShutter')return paintShutter(d,z,project,reduced&&!ready?.63:t,ready);
 if(z.kind==='celestial')skyRing(d,z,a,circular,project,pad);
 else if(z.kind==='meridian')sweepTrack(d,z,path,pad);
 else if(z.kind==='comet'){
  const rim=circular(z.r+pad);
  d.shape(rim,ready?'#f29e636e':'#99533d39','#151324d9',4.1);
  d.shape(rim,null,ready?'#ffefc7':z.wind-z.t<.32?'#ffad8f':'#f3cb91',ready?2.41:1.61);
  starDescent(d,project,z,z.wind-z.t,reduced);
 }
 return true;
}
