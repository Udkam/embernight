import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const stops=new Map();
function keep(s,name){
 if(stops.has(name))return;
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),name);
 stops.set(name,cp);
}
function walkBridge(){
 passage({seed:214,order:[],collect:false,finish:false,
  sideTrip({s,battle,walk,command,menu,wait}){
   const visit=(x,y,k)=>{walk({x,y},.32);keep(s,k);};
   for(const k of ['Catch','Winder','Counter','Turret','Pendula','Bells','Firetrail'])battle(k);
   visit(195.354,25.83,'trail');visit(206.294,21.471,'west');visit(212.12,15.04,'abut');
   battle('Clappers');keep(s,'won');
   visit(221,9,'hall');visit(222.47,17.97,'closed');
   const paper=letter('Clappers');visit(paper.x,paper.y,'letter');
   assert.equal(deepSignal(s)?.id,'letter');command('interact');menu('resume');wait(5);keep(s,'read');
   visit(229.66,6.38,'lamp');visit(221,.581,'north');visit(215.21,3.79,'fork');visit(221,9,'back');
  },
  inspect(s){
   if(s.id!=='Clappers')return;
   keep(s,'start');
   for(const z of s.fight.strokes||[]){
    if(z.kind!=='watch')continue;
    const key=s.fight.index?'last':'first',left=z.wind-z.t;
    keep(s,key);
    if(left<.24&&left>0)keep(s,key+(z.r>5?'B':'A'));
    if(left<-.014&&!z.hit)keep(s,key+(z.r>5?'2':'1'));
   }
  }});
}
export function clapperCheckpoint(tag){
 if(tag==='open')return JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/150-old149-Clappers-won.json','utf8'));
 if(!stops.size)walkBridge();
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}
export function clapperReplay(tag){
 return replayTheater(clapperCheckpoint(tag));
}
