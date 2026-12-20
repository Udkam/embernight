import {passage} from './ebb-pilot.mjs';
import {washEntry} from './ebb-wash-walk.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {playArcade} from './ebb-arcade-replay.mjs';
import {letter} from '../src/game/ebb/passage.js';
import {crossings} from '../src/game/ebb/delta.js';

export const quayEntry=()=>washEntry('banks');
function bankRoute(id){
 return passage({fromCheckpoint:quayEntry(),finish:false,collect:false,
  sideTrip({s,walk,battle,mark,command,wait}){
    const west=id==='Blotter';
    const [a,m,e]=crossings['WashbankTo'+id].points;
    const stop=([x,y],label,r=.218)=>{walk({x,y},r);if(label)mark(label);};
    stop(a,'fork');stop(m,'bridge');stop(e,'arrival');
    battle(id);mark('clear');
    const p=letter(id);stop([p.x,p.y],'paper',.49);
    command('interact');wait(31);if(s.panel)command('accept');wait(39);mark('taken');
    if(west){
      stop([295.806,-63.088],'silver');stop([295.3,-68.224],'west');
      stop([299.634,-71.92],'bed');stop([303.47,-76.631],'north');
      stop([306.153,-71.76],'lip');stop([310.688,-68.45],'east');
      stop([321,-68],'span');stop([310.688,-68.45]);
    }else{
      stop([328.55,-68],'west');stop([321,-68],'span');stop([330,-68]);
      stop([336.398,-68.19]);stop([339.44,-76.079],'north');
      stop([344.889,-72.68],'back');stop([345.459,-70.37],'wing');
      stop([343.58,-66.23]);stop([346.872,-63.86],'silk');
      stop([343.03,-65.126]);
    }
    stop(west?[303.09,-68.027]:[339.02,-68.13],'inside');
    stop(e,'out');stop(m,'return');stop(a,'foot');
  }
 });
}

// Split only recorded controls. Keep the event order and the original
// movement vectors, including short recovery holds after a missed dodge.
export function quayWalk(id='Blotter',visit=()=>{},variant='battle'){
 const raw=bankRoute(id),cp=quayEntry(),j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();
 const marks={},tape=[],s=j.s,base=raw.marks[id+'-start'];
 const targets=id==='Blotter'?[[53,'screen'],[143,'feed'],[305,'braced'],[695,'turn'],[857,'feedTwo'],[876,'release']]:
  [[92,'spread'],[155,'follow'],[179,'locked'],[225,'still'],[251,'print'],[319,'stain'],[371,'press'],[511,'spent']];
 const note=name=>{marks[name]=tape.length;visit(s,name);};
 let step=0;
 const add=op=>{playArcade(j,[op]);tape.push(op);};
 for(let i=0;i<=raw.tape.length;i++){
   for(const [name,t] of Object.entries(raw.marks))if(i===t)note(name);
   if(i===raw.tape.length)break;
   if(variant==='idle'&&i===base){
     for(const [t,name] of targets){
       add([t-step,0,0,0]);step=t;note(name);
     }
     break;
   }
   const op=raw.tape[i];
   if(i<base||typeof op==='string'){add(op);continue;}
   let remain=op[0];
   for(const [tick,name] of targets)if(tick>step&&tick<=step+remain){
     add([tick-step,...op.slice(1)]);remain-=tick-step;step=tick;note(name);
   }
   if(remain){add([remain,...op.slice(1)]);step+=remain;}
 }
 return {cp,j,tape,marks};
}

// The south retreat leaves a print under a live wing. This visit keeps
// the same natural controls through the win, the unopened back seam,
// the Proof fight and the opening of the actual east paper route.
export function imprintWalk(visit=()=>{},corner=false){
 const cp=quayEntry(),first=bankRoute('Album');
 const q=passage({fromCheckpoint:cp,finish:false,collect:false,sideTrip({s,wait,battle,command,mark,walk,roam}){
   const stop=name=>{mark(name);visit(s,name);};
   for(const op of first.tape.slice(0,first.marks['Album-start'])){
     if(typeof op==='string')command(op);
     else {
       const [n,x,y,k]=op;
       wait(n,{x,y,light:!!(k&1),heavy:!!(k&2),guard:!!(k&4)});
     }
   }
   wait(53,{x:1});wait(94);stop('lock');
   wait(78,{y:1});stop('miss');
   wait(29,{y:-1});stop('returning');
   command('heavy');wait(52,{y:-1,heavy:true});stop('charged');
   wait(47,{y:-1});stop('folded');
   battle('Album');stop('won');
   walk({x:345.712,y:-72.692},.4);stop('pending');
   battle('Proof');stop('proof');
   roam('Album');walk({x:345.17,y:-72.65},.3);stop('unlocked');
   walk({x:354.37,y:-73.343},.25);stop('path');
   if(corner){
     const [x,y]=crossings.PaperBackWalk.points[1];
     walk({x,y},.22);stop('elbow');
     walk({x:363.866,y:-78.301},.24);stop('drapes');
     walk({x:366.216,y:-82.982},.23);stop('eaves');
     walk({x,y},.23);stop('again');
   }
   walk({x:345.17,y:-72.65},.2);stop('home');
 }});
 return {cp,j:q.j,tape:q.tape,marks:q.marks};
}
