import {passage} from './ebb-pilot.mjs';
import {letter} from '../src/game/ebb/passage.js';
import {washShelf} from '../src/game/ebb/wash-shelf.js';
import {local} from '../src/game/land.js';

let basis;
function trip(){
 if(!basis)basis=passage({seed:214,order:[0],slots:[0],finish:false,collect:false,snap:['hub','Washbank-done']});
 return basis;
}
export function washEntry(key='street'){
 const anchor=key==='banks'?'Washbank-done':'hub';
 return structuredClone(trip().images.find(([k])=>k===anchor)[1]);
}
export function washWalk(key='street',visit=()=>{}){
 return passage({fromCheckpoint:washEntry(key),finish:false,collect:false,
  sideTrip({s,walk,mark,wait,command}){
   const stop=k=>{mark(k);visit(s,k);};
   const w=(x,y,k,rad=.245)=>{walk({x,y},rad);if(k)stop(k);};
   const step=(u,z,k)=>w(321+u,-z,k,.068);
   if(key==='banks'){
    const q=letter('Washbank'),p=local('Washbank',washShelf);
    stop('yard');w(q.x,q.y,'note');command('interact');wait(34);
    if(s.panel)command('accept');wait(31);stop('taken');
    w(320.49,-36.122,'center');w(310.48,-38.09,'left');w(307,-34.58,'drain');
    w(p.x,p.y,'ledger');command('interact');wait(37);stop('account');
    command('accept');wait(43);stop('washed');
    w(307,-34.58);w(310.48,-38.09);w(315.163,-46.417,'heavy');
    w(312,-52,'stone');w(317.274,-42.624,'return');
    w(321,-45.043,'fork');w(324.726,-42.624);w(329.234,-47.931,'light');
    w(331.891,-50.936,'bamboo');w(324.726,-42.624,'south');w(321,-36);
    w(321,-25.791,'leave');w(321,-18.012,'home');w(321,-6.238,'steps');
    return;
   }
   if(['charter','outside','inside','retry'].includes(key)){
    if(key==='retry'){step(0,14.981,'miss');step(1.366,13.82,'reverse');}
    const east=key==='outside'?.335:key==='inside'?.37:1.366;
    step(east,13.41,'point');step(east,14.71,'one');
    step(-1.323,17.52,'weave');step(-1.323,18.442,'two');
    step(1.29,20.481,'far');step(1.29,21.54,'three');
    wait(69);stop('slip');
    if(key!=='outside'){command('interact');wait(31);stop('proof');}
    return;
   }
   if(!['street','win'].includes(key))throw Error('unknown wash walk '+key);
   let t=0;
   for(const [n,name] of [[121,'north'],[181,'rise'],[217,'mouth'],[239,'give'],[253,'miss'],
    [289,'middle'],[337,'edge'],[385,'foot'],[433,'shelf'],[457,'arena']]){
    wait(n-t,{x:0,y:-1});stop(name);t=n;
   }
   if(key==='street'){
    let elapsed=0;
    for(const [n,name] of [[82,'line'],[132,'lock'],[164,'last'],[179,'fold'],[208,'charge'],[259,'hit']]){
     wait(n-elapsed);stop(name);elapsed=n;
    }
    return;
   }
   // This is the same fight the pilot won from the south. Replay its
   // commands rather than placing an apprentice, paper kite or wet mark.
   const q=trip();
   const anchors=new Map([[80,'thread'],[117,'cut'],[297,'land'],[353,'kneel'],[463,'wing'],[586,'spent']]);
   let n=0;
   for(const op of q.tape.slice(q.marks['Washbank-start'],q.marks['Washbank-won'])){
    if(typeof op==='string'){command(op);n++;continue;}
    const [frames,x,y,bits]=op;
    for(let i=0;i<frames;i++){
     wait(1,{x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)});
     n++;if(anchors.has(n))stop(anchors.get(n));
    }
   }
   stop('won');
  }
 });
}
