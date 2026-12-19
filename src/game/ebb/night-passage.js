import {clockBackchannel} from './clock-backchannel.js';
import {reedReturn} from './reed-return.js';
import {measureReturn} from './measure-return.js';
import {silverRoad} from './silver-return.js';
// The night chart describes a journey without creating a parallel travel rule.
// In particular, a closed bridge is never a pin destination or a gold line.
import {islands,heart,last,isDelta,creeks,routeTo,closedMouth,roadAllowed,keyhole,finished,cache} from './delta.js';
import {canFerry} from './ferry.js';
import {spillSlug} from './warm-tail.js';
import {netWalk} from './mayfly-net.js';
import {paidRoad} from './receipt-sill.js';
import {canalRoute} from './machine-guide.js';
import {serviceSlug} from './machine-cut.js';

function clockLock(s){
  const need=[];
  if(s.tide.ledger?.undertowPendula!=='won')need.push('过摆渡渠');
  if(!cache(s,4))need.push('应三灯取逆轮');
  if(s.tide.ledger?.undertowClappers!=='won')need.push('过梆子桥');
  return need.join('、');
}

export const bridgeClues=Object.freeze({
  [clockBackchannel]:clockLock,
  [reedReturn]:'水密舱接合气封、过伏芦堰守汊人后见到高堤；挂灯栈桥仍能走',
  [measureReturn]:'赊账摊与量夜回廊都要先走通；回廊照旧可从十二簧进出',
  [silverRoad]:'先过千面窖、在双影井打开暗面；原碎镜坊和双影井的路都通',
  PaperBackWalk:'在百扇洄拓残印，并过白页渡',
  DrownedReturn:'在无边卷借纸过墨河，并过白页渡',
  UnrolledCinema:'去回片廊拧开封幕绞柄',
  WingWashLane:'回片廊的封幕绞柄连着侧台洗布巷',
  BehindIceWeir:'过逐雪峰，把系浮冰的红缆放过卵石',
  [serviceSlug]:s=>finished(s,'Counter')?'配重塘西南角可开闩':'过配重塘后可开闩',
  [spillSlug]:'悬壶泉量好四合、晒茶坪驱散滋扰后放低渠。未开时仍可绕行。',
  [netWalk]:'过星轨廊与流萤渡，在灯架读回那张薄纸；原来的桥不关。',
  LetterReturn:'在戏院让家书随人离场',
  UnlitConstellation:'在窥管室照出暗灯，并过缺月池',
  DriftMooring:'从挂灯栈桥绞起泊绳',
  RoofLanding:'在夜航浮坞放灯后通舟顶',
  AxleLanding:'在夜航浮坞卸轴后通低岸',
  EarlyMarket:'到封灯票亭盖早到章',
  PaidLanternRoad:'把未开市的收据插回灯架',
  FoldedStageWalk:'先过无边卷及丢帧戏院',
  ShadeRegistration:'断印台笔架旁带一页纸',
  PaperGoesHome:s=>s.tide.chronicle?.paperHome==='archive'?'这次纸留城簿，归家桥不开':'在藏名檐把原纸投入灯架',
  PaperInDawn:s=>s.tide.chronicle?.paperHome==='return'?'这次带原纸回家，晴窗未亮':'在藏名檐把城簿副页夹晴窗',
});
export function bridgeClue(s,bridge){
  if(!bridge)return '';
  const f=bridgeClues[bridge.path.slug];
  return (typeof f==='function'?f(s):f)||'此处机关尚未打开';
}
export function nightPassage(s,focus){
  const from=s.id,back=focus===s.pin&&focus!==from;
  const base={kind:'here',path:[],closed:null,mayPin:false,boat:false,tag:'脚下',line:'你在这里'};
  if(!isDelta(from)||!isDelta(focus))return {...base,kind:'none',tag:'不同层',line:'请从现有渡口换层。'};
  if(focus===from)return {...base,mayPin:!!s.pin};
  const boat=!s.fight&&(s.done[focus]?'摆渡':canFerry(s,focus)?'折渡':false);
  const common={...base,boat,mayPin:back};
  if(focus===last){
    const missing=keyhole(s,last);
    return missing?{...common,kind:'bell',tag:'钟室未开',line:missing}:
      {...common,kind:'bell',tag:'钟室无木桥',path:from===heart?[]:routeTo(from,heart,s),
        line:from===heart?'在退潮台叩无名钟':'先到退潮台，再叩无名钟'};
  }
  if(from===last)return {...common,kind:'return',tag:'钟室无木桥',
    line:boat?'可按摆渡离开钟室':'先摆渡回退潮台，再走木道'};
  const path=canalRoute(s,focus);
  const direct=creeks[from].filter(q=>q.to===focus);
  const reverse=direct.find(q=>!roadAllowed(s,q.path));
  const nearRoute=direct.some(q=>roadAllowed(s,q.path));
  const near=reverse?{...reverse,from}:null;
  const starFork=direct.some(q=>q.path.slug==='UnlitConstellation');
  const paperSilk=direct.some(q=>q.path.slug==='AlbumToWings');
  const service=direct.find(q=>q.path.slug===serviceSlug);
  if(service&&path.length){
    const open=roadAllowed(s,service.path);
    return {...common,kind:'walk',path,closed:near,mayPin:true,
      tag:open?'公桥与检修槽皆通':'检修槽未通 · 走公桥',
      line:open?(path[0].path.slug===serviceSlug?'沿槽到':'沿公桥到')+islands[focus].zh:bridgeClue(s,service)};
  }
  const clock=direct.find(q=>q.path.slug===clockBackchannel);
  if(clock&&path.length){
    const open=roadAllowed(s,clock.path);
    return {...common,kind:'walk',path,closed:near,mayPin:true,
      tag:open?'走回更短闸':'短闸未通 · 绕逐火巷',
      line:open?'低渠直达'+islands[focus].zh:bridgeClue(s,clock)};
  }
  const levee=direct.find(q=>q.path.slug===reedReturn);
  if(levee&&path.length){
    const open=roadAllowed(s,levee.path);
    return {...common,kind:'walk',path,closed:near,mayPin:true,
      tag:open?'走接气芦堤':'芦堤未通 · 可绕挂灯栈桥',
      line:open?'顺芦堤的高岸直去'+islands[focus].zh+'，挂灯栈路照旧':bridgeClue(s,levee)};
  }
  const proof=direct.find(q=>q.path.slug===measureReturn);
  if(proof&&path.length){
    const open=roadAllowed(s,proof.path);
    return {...common,kind:'walk',path,closed:near,mayPin:true,tag:open?'验尺低廊':'低廊未通 · 可从十二簧绕行',
      line:open?'过完两场，沿低檐直接到'+islands[focus].zh:bridgeClue(s,proof)};
  }
  const spill=direct.find(q=>q.path.slug===spillSlug);
  if(spill&&path.length){
    const open=roadAllowed(s,spill.path);
    return {...common,kind:'walk',path,closed:near,mayPin:true,tag:open?'走四合低渠':'低渠未通 · 可绕行',
      line:open?'从低渠绕过百汤井，原有渡路照旧':bridgeClue(s,spill)};
  }
  const paid=direct.find(q=>q.path.slug===paidRoad);
  if(paid&&roadAllowed(s,paid.path))return {...common,kind:'walk',path,closed:near,mayPin:true,
    tag:'走收据灯路',line:'循成对铜条，经摆渡渠西沿到'+islands[focus].zh};
  if(path.length)return {...common,kind:'walk',path,closed:near,mayPin:true,
    tag:near?(nearRoute?'支桥封 · 主桥仍通':'近桥封 · 可绕行'):starFork?'主路与折镜高廊皆通':paperSilk?'沿旧折廊下坡':direct.length>1?'两条木道都通':'沿木道',
    line:paperSilk?'纸侧与戏侧在中段低廊接合':'先到'+islands[path[0].to].zh+(path.length>1?' · '+path.length+' 段木道':' · 一段木道')};
  const closed=closedMouth(from,focus,s);
  return {...common,kind:'sealed',closed,tag:boat?'木道未通 · 可摆渡':'木道未通',
    line:bridgeClue(s,closed)||'没有可以走的连接。'};
}
