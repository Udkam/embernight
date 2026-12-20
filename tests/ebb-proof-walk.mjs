import {imprintWalk} from './ebb-ink-quay-walk.mjs';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {checkpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {puzzle,patterns} from '../src/game/ebb/lantern-rite.js';
import {pageMark,dryPosition,dryStroke} from '../src/game/ebb/paper-road.js';

// Return from the genuine fan imprint. Both escapes and collecting the
// gift remain optional, including for a player who has never used the slip.
export function proofEntry(){
 let saved;
 imprintWalk((s,k)=>{if(k==='pending')saved=checkpoint(s);});
 return saved;
}
export function proofWalk(visit=()=>{},{practice=true,stain=true,cp=proofEntry()}={}){
 const {marks,tape}=passage({fromCheckpoint:cp,finish:false,collect:false,sideTrip({s,battle,walk,mark,wait,command}){
   const go=(x,y,k)=>{walk({x,y},.257);mark(k);};
   battle('Proof');mark('clear');
   if(practice){
     walk(pageMark,.316);mark('dry');command('interact');wait(25);mark('opened');
     // Brush first. Taking the blank from the starting side instead would
     // win the exercise on the first step, disguising a false positive.
     for(const [x,y,k] of [[1.13,-.78,'bank'],[1.13,.78,'wet'],[dryStroke.margin,.78,'aim'],[dryStroke.margin,-.78,'crossed']]){
       walk(dryPosition(x,y),.166);mark(k);
     }
   }
   if(stain){
     const [red,gold,blue]=patterns[0];
     for(const [i,k] of [[gold,'miss'],[red,'first'],[red,'retained'],[gold,'two'],[blue,'signed']]){
       walk(puzzle(s).posts[i],.45);mark(k+'Ready');command('interact');wait(13);mark(k+'Press');wait(51);mark(k);
       if(s.panel)command('accept');
     }
     wait(59);mark('paid');
   }
   go(342.25,-112.03,'heading');go(337,-112.7,'slip');go(332.363,-109,'press');
   go(331,-104,'west');go(323.87,-103.481,'westBank');go(328,-103.78,'westPier');
   go(342,-103,'name');go(350.669,-101.22,'east');go(357.22,-100.392,'eastBank');
   go(352.84,-101,'eastPier');go(348.413,-100.74,'roller');go(341.326,-95,'back');go(342.14,-85.83,'out');
 }});
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 const points={wing:4,door:12,reach:18,lip:24,arrival:27,thread:42,shore:56,...marks};
 const ordered=Object.fromEntries(Object.entries(points).sort((a,b)=>a[1]-b[1]));
 let from=0;
 for(const [k,n] of Object.entries(ordered)){playArcade(j,tape.slice(from,n));visit(j.s,k);from=n;}
 return {cp,tape,marks:ordered,j};
}
