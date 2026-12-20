// A voluntary itinerary, not a parallel quest system. Keyholes, shelves,
 // the ferry and the ending still read their original saved state.
import {books,cache,emblems,finished,heart,islands,keyhole} from './delta.js';
import {canFerry,dockPrompt} from './ferry.js';
import {canalKey,canalRoute} from './machine-guide.js';

export const routes=Object.freeze({
  seals:{name:'循印短线',order:[0,2,1,3,5,4],intent:'先走墨坊。过四处庭门即可去河心。',
    decision:'墨坊 → 瓷窑 → 灯戏 → 冰渡。前两岸各有两道巷口，任选一道，即可取钥。'},
  letters:{name:'沿灯回邮',order:[4,5,0,3,2,1],intent:'先走机渠，学停针折渡；找信物可在终战少挨一重。',
    decision:'先从漏刻拿到折渡；可跳到摆渡渠找三盏灯。六印不必急着交，支路工坊有回信。'}
});
const walk=(id,reason)=>({id,clue:islands[id].zh+' / '+reason});
export function routeStatus(s){
 const a=s.tide?.arc,r=routes[a?.chartRoute];
 if(!r)return null;
 if(a.chartRoute==='letters'&&!a.epilogue&&!finished(s,'Bells')){
   if(canFerry(s,'Pendula')&&!cache(s,4)){
     if(s.id==='Pendula')return walk('Pendula',finished(s,'Pendula')?'倒转轮可试灯，去灯前应三盏灯':'清掉守灯人，再去看三盏灯');
     if(s.id===heart||dockPrompt(s)?.target==='Pendula')
       return {...walk('Pendula','到机渠首桥中段登折渡'),via:'fold'};
     const first=canalRoute(s,'Pendula')[0]?.to;
     return walk('Pendula',first&&first!=='Pendula'?'先到'+islands[first].zh+'，再去应灯':'去渠底找三盏灯');
   }
   if(keyhole(s,'Turret')&&canalKey(s)==='Counter')return walk('Counter','从摆渡渠过桥，清一岸即可叩转轮堡');
   if(!a.ferries?.includes('cog')&&!finished(s,'Catch')&&keyhole(s,'Turret'))
     return walk('Catch','首桥可停漏刻，也可直接步行过桥');
 }
 const n=emblems(s).length;
 if(a.epilogue||n>=(a.chartRoute==='letters'?6:4))return null;
 for(const k of r.order){
   const b=books[k],[gate,west,east,seal,,heir]=b.rows.map(q=>q[0]);
   if(finished(s,heir))continue;
   if(finished(s,seal))return walk(heir,'找回'+b.scion+'的河印');
   if(finished(s,west)||finished(s,east))return walk(seal,'取到开庭的钥');
   if(finished(s,gate))return walk(west,b.rows[1][1]+'与'+b.rows[2][1]+'任选一道');
   return walk(gate,'从这里进入'+b.name);
 }
 return null;
}
export function travelClue(s,id){
 const a=s.tide.arc;
 if(id==='Sounding')return !a?.chartRoute?'问汤摊：四印短线，或找船票、信物与回信。':'已选'+routes[a.chartRoute].name+'，可在退潮台换路';
 if(id==='Catch'&&!a?.ferries?.includes('cog'))return '针到缺口按交互，可折渡摆渡渠，也可步行过桥。';
 if(id==='Turret'&&!finished(s,id))return keyhole(s,id)?
   '发条井、配重塘任选一处，胜后可叩门。':'可到场心叩门。胜走城车，取十二簧的钥。';
 if(id==='Bells'&&!finished(s,id))return keyhole(s,id)?
   '可先到场。胜转轮堡的走城车，才可开战。':'已得转轮堡的钥，走到场心叩门。';
 if(id==='Pendula'&&finished(s,id)&&!cache(s,4))
   return '已应 '+(a.pledges?.[4]||0)+'/3。倒转轮只试灯，去灯前应答取逆轮。';
 if(id==='Pendula'&&a?.ferries?.includes('cog')&&!cache(s,4))
   return s.id===id?'清掉守灯人，再看倒转轮试灯。':'已通折渡。夜图可登船，也能步行去取逆轮。';
 if(id==='Washbank'&&!finished(s,id))return '轻击横切游墨的细线，留湿墨打纸鸢。往砚脊桥或百扇洄，任选其一。';
 if(id==='Shardgate'&&!cache(s,2)&&!finished(s,id))return '过金缮阶可寻三盏灯，带走一只退火的碗。';
 return '';
}

