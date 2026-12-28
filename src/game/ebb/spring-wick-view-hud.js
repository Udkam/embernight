import {primary} from '../layout.js';
import {wickFrame,wickLane,wickApproach} from './spring-wick.js';

// A single instruction replaces town objectives and the combat palette.
// Only offer the action that the rehearsal actually accepts on this step.
export function wickHint(s,opts={}){
 const q=wickFrame(s);
 if(!q||s.panel||s.cut||s.fight||s.death)return null;
 const {lamp}=wickLane,p=s.p;
 const key=opts.touch?'轻点':primary('interact',!!opts.pad);
 const {adjust,atLight}=wickApproach(p,q);
 const align=adjust==='up'?'往上':adjust==='down'?'往下':'';
 if(q.done)return {line:'穿过灯芯巷了　'+key+' 回到偷春',action:'回到偷春'};
 if(q.open){
  if(q.passed&&p.x>=wickLane.gate.x+p.r)return {line:'已经过幕，继续往右走'};
  return {line:align?'幕已撑开，'+align+'对准缺口再往右穿':'幕已撑开，往右穿过去'};
 }
 if(q.lit&&!q.marked&&!p.speed)return {line:'再往灯里走一步，留下脚印'};
 if(q.lit&&q.marked)return {line:'离开灯圈，往右上方的红幕走'};
 if(q.pending){
  if(q.braced)return {line:'按住向右，影子一到就能穿过'};
  if(q.recall&&atLight)return {line:align?align+'对准缺口，幕一开就往右穿':'按住向右，幕一开就能穿过'};
  if(q.recall)return {line:align?'影子正往灯下跑，先'+align+'对准缺口':'往右走，影子到灯下就开幕'};
  return {line:align?'影子还在路上，先'+align+'对准红幕':'往右走，等影子托幕'};
 }
 if(q.canRecall)return {line:'幕落了　'+key+' 唤影'+(align?'，再'+align+'对准缺口':''),action:'唤影'};
 if(q.phase==='miss')return {line:(q.openAt<0?'先穿过灯圈，再来过幕':'幕落了，回灯下再走一遍')+'　'+key+' 重试',action:'重试'};
 return {line:p.x>lamp.x+lamp.r?'回左边的灯下，让影子跟上来':'穿过灯圈往右上走，等影子托起红幕'};
}

export function wickHUD(d,s,L,opts={}){
 const hint=wickHint(s,opts);
 if(!hint)return false;
 const {w,h,mx,small}=L,size=small?18:20;
 const y=h-(small?32:46),cap=Math.min(w-50,(hint.line.length+1)*size);
 const ink=s.wick.open?'#c0f8e0':'#ffe5b0';
 d.shade(mx,y,cap*1.57,48,.94);
 d.text(hint.line,mx,y,size,ink,'center','serif',600,cap,2.8);
 if(hint.action)d.region('interact',mx-cap*.5,y-23,cap,46,hint.action);
 const pause=opts.touch?'暂停':primary('pause',!!opts.pad)+' 暂停';
 d.shade(w-62,31,128,39,.64);
 d.text(pause,w-62,31,16,'#f1e3ce','center','body',540,86,2);
 d.region('pause',w-116,8,108,47,'暂停');
 return true;
}
