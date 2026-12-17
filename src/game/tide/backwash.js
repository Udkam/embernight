// A letter can be carried by the small return cut, independently of the
// ordinary four district visits. Travel and interaction use the quay survey.
import {wards} from './wards.js';
import {dist,lineFree} from '../land.js';
import {voice,ring,hint} from '../contact.js';
const at=(id,dx,dy)=>Object.freeze({x:wards[id].x+dx,y:wards[id].y+dy,floor:0});
export const washer=at('Falls',-2.68,-5.11);
export const receiver=at('Falls',3.51,-6.74);
export const tether=at('ReedHall',4.45,-5.1);
export const washTicks=1.41;
const wet=(s,id)=>s.tide?.city?.visited?.includes(id);
export const paperEligible=s=>!!(s.tide?.voyage&&s.tide.chronicle?.modern&&wet(s,'Scribe')&&wet(s,'Falls'));
export const backwash=s=>s.tide?.chronicle?.backwash??null;
const scorePlaces=new Set(['Scribe','Falls','Bamboo','ReedHall']);
// Mix, never time a puzzle. All notices remain visible without the score.
export function backwashScore(s){
 if(!scorePlaces.has(s.id)||!paperEligible(s)||s.fight||s.cut||s.death)return null;
 const x=backwash(s);
 if(!x)return 'runnelWay';
 if(x.sent!=null){
   const u=s.now-x.sent;
   return s.id==='ReedHall'?(u<.69?'runnelRest':u<11.6?'runnelReply':'runnelHome'):'runnelHome';
 }
 if(x.read!=null)return s.id==='Falls'&&s.now-x.read<.54?'runnelRest':'runnelCarry';
 if(s.id==='Falls')return s.now-x.wet<.41?'runnelRest':'runnelDraw';
 return 'runnelWay';
}
const labels={
  wet:['退信的洗水轮','把退信夹进轮上',washer,'Falls'],
  lift:['逆水落纸处','揭下湿纸',receiver,'Falls'],
  tie:['第七只雁的绳扣','给第七只雁系信',tether,'ReedHall'],
};
export function paperSite(s,id){
 if(!paperEligible(s))return null;
 const x=backwash(s),key=id==='Falls'?(x?.read!=null?null:x?'lift':'wet'):id==='ReedHall'&&x?.read!=null&&x?.sent==null?'tie':null;
 if(!key)return null;
 const [name,action,pos]=labels[key];
 return {id:'backwash',key:'backwash',step:key,name,action,pos,icon:'bag'};
}
export function backwashSignal(s,far=false){
 if(s.fight||s.cut||s.death)return null;
 const r=paperSite(s,s.id);
 if(!r)return null;
 const d=dist(s.p,r.pos),ready=r.step!=='lift'||s.now-backwash(s).wet>=washTicks;
 if((!far&&!ready)||d>(far?9.42:1.41)||Math.abs(s.p.floor||0)>.15||!lineFree(s.id,s.p,r.pos,.1,true))return null;
 return r;
}
export function backwashAction(j){
 const s=j.s,r=backwashSignal(s);
 if(!r||s.panel||!labels[r.step])return false;
 const c=s.tide.chronicle;
 if(r.step==='wet'){
  c.backwash={wet:s.now};
  voice(s,'peg',.591,.855,r.pos);
  hint(s,'水走小渠，湿纸往逆瀑的另一端去了。',3.64);
 }else if(r.step==='lift'){
  c.backwash.read=s.now;
  voice(s,'note',.62,.768,r.pos);
  hint(s,'纸背是七道尾羽。去雁归台最外侧的空扣。',3.74);
 }else{
  c.backwash.sent=s.now;
  s.tide.city.pulse={id:'ReedHall',at:s.now};
  voice(s,'rise',.578,.943,r.pos);
  ring(s,r.pos,.653,'gold',.573);
  hint(s,'它没有飞回屋檐。信扎在脚上，跟着雁潜下去了。',4.87);
 }
 j.save(true);
 return true;
}
export function letterMemo(s){
 const x=backwash(s);
 if(x?.sent==null)return null;
 return ['第七只雁的脚信','把退信放进逆瀑小渠，湿纸露出七道尾羽。第七只雁不向南；它衔着给水底那个人的纸，从栈桥底下潜下去。'];
}
export function validBackwash(s){
 const x=backwash(s);
 if(x==null)return true;
 if(typeof x!=='object'||Array.isArray(x)||!paperEligible(s)||
   Object.keys(x).some(k=>!['wet','read','sent'].includes(k))||!s.seen.Falls)return false;
 const time=t=>Number.isFinite(t)&&t>=0&&t<=s.now+1e-5;
 return time(x.wet)&&(!Object.hasOwn(x,'read')?!Object.hasOwn(x,'sent'):
   time(x.read)&&x.read>=x.wet+washTicks-1e-5&&
   (!Object.hasOwn(x,'sent')||time(x.sent)&&x.sent>=x.read&&s.seen.ReedHall));
}
