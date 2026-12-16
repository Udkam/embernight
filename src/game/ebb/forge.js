import {option,panel} from '../libretto.js';
import {pieces,rackOf,stock,shelf,tickets,atBench,acquire,fitPiece} from './armory.js';
import {hint} from '../contact.js';
import {areas} from '../land.js';

const back=()=>option('fittingsBack','回到工坊');
const show=(j,title,body,rows)=>j.show(panel('talk',title,rows,body,areas[j.s.id].zh+'    /    碎金 '+j.s.cash));
export function forge(j,k){
  const s=j.s,r=rackOf(s),src=s.panel;
  if(!r||!atBench(s))return false;
  if(k==='fittings'){
    const ready=Object.entries(pieces).filter(([id])=>stock(s,id));
    show(j,'潮骨工坊','只装一件。换法不收工钱；可用印票选一件，或花碎金购买。',[
      ...ready.map(([id,p])=>option('fitting/'+id,p.name,p.work+'。'+p.effect,
        r.on===id?'佩用中':r.owned[id]?'已收藏':p.cost+' 碎金',p.figure)),
      ...(r.on?[option('fittingRemove','卸下当前配件','按原刀谱战斗，不丢失配件。')]:[]),
      option('fittingsBack','返回整备',tickets(s).length+' 张印票可用'),
    ]);s.panel.forge='index';return true;
  }
  if(!src?.forge)return false;
  if(k==='fittingsBack')return src.forge==='index'?(j.benchReturn(),true):forge(j,'fittings');
  if(k==='fittingRemove'&&src.forge==='index'){
    fitPiece(s,null);j.save(true);return forge(j,'fittings');
  }
  const [action,id]=k.split('/'),p=shelf(id);if(!p||!stock(s,id))return false;
  if(action==='fitting'){
    if(src.forge!=='index')return false;
    show(j,p.name,p.effect,[
      ...(r.owned[id]?[option('fittingFit/'+id,'佩用',p.work,'',p.figure,r.on===id)]:[
        option('fittingGift/'+id,'用印票换一件',tickets(s).length+' 张可用，不扣碎金。','',p.figure,!tickets(s).length),
        option('fittingPay/'+id,'购买并佩用','支付 '+p.cost+' 枚碎金，不耗印票。','',p.figure,s.cash<p.cost)
      ]),
      back()
    ]);s.panel.forge=id;return true;
  }
  if(src.forge!==id||!['fittingFit','fittingGift','fittingPay'].includes(action))return false;
  const ok=action==='fittingFit'?fitPiece(s,id):acquire(s,id,action==='fittingGift');
  if(!ok)return false;
  j.sound('peg',.368,1.085);hint(s,'佩用「'+p.name+'」。'+p.work,3.95);j.save(true);
  return forge(j,'fittings');
}
