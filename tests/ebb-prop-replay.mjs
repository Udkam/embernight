// Same entrance as the old two-wave passage. Use only ordinary steps,
// hand marks, interactions and the real turn back out through each door.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {wickStart} from './ebb-wick-replay.mjs';
import {puzzle,deepSignal} from '../src/game/ebb/passage.js';
import {islands,crossings,cache,roadAllowed} from '../src/game/ebb/delta.js';
import {steamWalk,steamGrade,pressRun,lowTread} from '../src/game/ebb/prop-room-terrace.js';
import {rinseWay,rinseFeed} from '../src/game/ebb/wick-trough.js';
import {curtainPoint} from '../src/game/ebb/cinema.js';

export function propReplay({fromCheckpoint=wickStart(),snap=[],terrace=false}={}){
 const {j,tape,marks,images}=passage({fromCheckpoint,snap,sideTrip({s,battle,roam,walk,command,menu,mark,wait}){
  const room=islands.Props,stop=(tag,x,z)=>{walk({x:room.x+x,y:room.y+z},.154);wait(19);mark(tag);};
  if(s.id!=='Props'){
   for(const id of ['Wick','Wings','Tint','Judges'])battle(id);
   roam('Props');
  }
  assert.equal(s.tide.ledger.undertowProps,'won');
  const tap=(k,tag)=>{
   const post=puzzle(s).posts[k];
   walk(post,.539);assert.equal(deepSignal(s)?.name,post.name);
   command('interact');wait(55);mark(tag);
  };
  const step=()=>puzzle(s)?.step;
  if(step()===0){
   mark('all');
   tap(2,'gold');assert.equal(step(),1);
   tap(1,'pair');assert.equal(step(),2);
   tap(2,'repeat');assert.equal(step(),1);
   tap(0,'miss');assert.equal(step(),0);
   stop('reset',0,.42);
  }
  if(step()===0)tap(2,'third');
  if(step()===1)tap(1,'second');
  if(step()===2){tap(0,'silence');menu('resume');}
  assert.ok(cache(s,room.book)&&!puzzle(s));
  wait(92);mark('cotton');
  stop('back',.57,-.66);stop('stack',-6.88,-2.63);
  stop('masks',6.83,-2.01);stop('hem',1.17,8.13);
  const mouth=(id,n,tag)=>{
   const r=crossings[id],[x,y]=r.silk?.points.at(n)||r.points.at(n);
   walk({x,y},.171);wait(13);mark(tag);
  };
  mouth('PropsToGlassShed',0,'east');mouth('PropsToGlassShed',1,'glass');
  mouth('PropsToGlassShed',0,'glass-return');
  mouth('PropsToApron',0,'rail');mouth('PropsToApron',3,'above');
  mouth('PropsToApron',0,'rail-return');
  mouth('JudgesToProps',-1,'north');mouth('JudgesToProps',-4,'below');
  mouth('JudgesToProps',-1,'north-return');
  mouth('TintToProps',-1,'west');roam('Tint');roam('Props');mark('home');
  if(terrace){
   const trace=(name,path)=>{
    for(const [i,[x,y]] of path.entries()){
     walk({x,y},.121);wait(18);mark(name+i);
    }
   };
   trace('stoop',pressRun.toReversed());
   trace('pit',steamWalk);
   trace('fold',steamWalk.slice(4).reverse());
   trace('rake',steamGrade);
   trace('turn',steamGrade.toReversed().slice(1));
   trace('bundle',steamWalk.slice(0,4).reverse());
   trace('cut',lowTread);trace('back-cut',lowTread.toReversed());
   trace('unroll',pressRun);
   walk(room,.177);wait(17);mark('house');
  }
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
export function rinseReplay({fromCheckpoint=wickStart(),snap=[]}={}){
 const {j,tape,marks,images}=passage({fromCheckpoint,snap,sideTrip({s,battle,roam,walk,command,mark,wait}){
  const lane=crossings.WingWashLane;
  const trace=(name,path)=>{
   for(const [i,[x,y]] of path.entries()){
    walk({x,y},.121);wait(18);mark(name+i);
   }
  };
  battle('Wick');battle('Wings');
  assert.ok(!roadAllowed(s,lane));
  trace('hinge',[rinseWay.at(-1),[366.961,-40.562]]);
  trace('balcony',crossings.WickToWings.silk.points.toReversed().slice(1,-1));
  roam('Wick');roam('Tint');battle('Tint');
  trace('stow',[[377.32,-21.69],rinseWay[0]]);
  for(const id of ['Judges','Props','Apron'])battle(id);
  assert.ok(!roadAllowed(s,lane));roam('ReelFoyer');
  walk(curtainPoint(s),.524);command('interact');
  assert.ok(roadAllowed(s,lane));roam('Wings');
  trace('down',rinseWay.toReversed());trace('from',rinseWay);
  trace('brim',rinseWay.toReversed().slice(0,6));trace('feed',rinseFeed);
  trace('dye',lane.silk.points.slice(6));
  assert.equal(s.id,'Tint');
  trace('again',lane.silk.points.toReversed().slice(1,5));
  trace('empty',rinseFeed.toReversed());
  trace('leave',rinseWay.slice(0,4).reverse());
  trace('away',[[369.63,-19.19],[363.21,-19.32]]);
  walk(islands.Wick,.312);wait(17);mark('backstage');
  assert.equal(s.id,'Wick');
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const result=process.argv[2]==='rinse'?rinseReplay():propReplay({terrace:process.argv[2]==='terrace'});
 process.stdout.write(JSON.stringify(result),'utf8');
}
