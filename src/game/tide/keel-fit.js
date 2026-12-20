import {hint,voice} from '../contact.js';
import {keelDelivered} from './keel-yard-way.js';
import {westFreight} from './port-quarter.js';

// A dry fitting, never a second quest or a saved switch. The fairlead is
// screwed under the right end of the bench; the rope is led round the bow.
export const benchEye=Object.freeze({x:-29.167,y:34.789,z:2.183});
export const planeGrip=Object.freeze({x:-30.05,y:34.362,floor:1.48});
export const dryFitReturn=2.624;
const trial=new WeakMap();
const {abs,hypot,min,max}=Math;
const toEye=p=>hypot(p.x-benchEye.x,p.y-benchEye.y);
const atBench=p=>p.x> -31.134&&p.x< -29.102&&p.y>=34.956&&p.y<36.567;
const free=s=>s.run&&s.tide?.voyage&&keelDelivered(s)&&['Keel','Docks','Steps'].includes(s.id)&&
 !s.tide.relaying&&!s.tide.turn&&!s.tide.pressure&&
 !s.tide.stopped&&!s.fight&&!s.cut&&!s.panel&&!s.death&&!s.countdown&&!s.ending&&!s.tide.city?.trial&&
 s.p.hp>0&&s.p.keelRamp&&!s.p.swing&&!s.p.charge&&!s.p.dodge&&
 !s.p.guard&&!s.p.guardTail&&!s.p.hurt&&!s.p.remedy&&!s.p.buffer?.length&&!(s.p.z>.01);
function here(s,w){
 const p=s.p;
 if(!w||w.body!==p||w.room!==s.id||s.now<w.at||!free(s))return false;
 // Once the keeper has taken the weight, the player can turn and walk
 // down the slope while watching him withdraw the test strip.
 if(w.seated)return s.now-w.end<dryFitReturn&&p.floor>0&&abs(p.x-w.x)<4.74&&abs(p.y-w.y)<7.4;
 return abs(p.floor-1.48)<.022&&abs(p.x-w.x)<1.24&&p.y>w.y-.86&&p.y<w.y+1.791;
}
export function fitCue(s,far=false){
 const p=s.p,w=trial.get(s);
 if(!free(s)||w?.seated||!(abs(p.floor-1.48)<.022))return null;
 const holding=here(s,w);
 if(!holding&&!atBench(p)&&!(far&&p.x> -31.81&&p.x< -28.49&&p.y>34.93&&p.y<37.91))return null;
 return {id:'keelFit',name:'煨木匠',action:holding?'松绳　下退可合榫':'接绳托木',pos:planeGrip};
}
export function takeFit(s){
 if(!fitCue(s))return;
 if(trial.delete(s)){
  voice(s,'pad',.205,.78,benchEye);
  return;
 }
 const p=s.p;
 trial.set(s,{body:p,room:s.id,at:s.now,x:p.x,y:p.y,length:toEye(p),draw:0,seated:false});
 voice(s,'pad',.328,.992,benchEye);
}
function answer(s){
 if(westFreight(s))return '木匠　「西仓放了行，往后这段，泊潮坞接手。」';
 if(s.tide.chronicle?.trace)return '木匠　「东桩的旧槽你也摸过了。真水线就在绳结旁。」';
 return '木匠　「成了。刨花抽得出来，榫头也坐稳了。」';
}
export function dropFit(s){trial.delete(s);}
export function stepFit(s){
 const w=trial.get(s);
 if(!w)return;
 if(!here(s,w)){trial.delete(s);return;}
 if(w.seated)return;
 // Pull the free end clear of the bench. Sidestepping alone cannot
 // tension the return, and walking towards the stove lets it out again.
 const a=max(0,toEye(s.p)-w.length);
 w.draw=min(1,a/.684,max(0,(s.p.y-w.y)/.529));
 if(w.draw<1)return;
 w.seated=true;w.end=s.now;
 voice(s,'peg',.49,.789,planeGrip);
 voice(s,'keel',.217,1.322,{x:-33.34,y:35.8});
 hint(s,answer(s),3.213);
}
export function fitState(s){
 const w=trial.get(s);
 if(!here(s,w))return null;
 return {draw:w.draw,seated:w.seated,elapsed:s.now-(w.end??w.at)};
}
