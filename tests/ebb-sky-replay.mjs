import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {areas,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const taken=new Map();
function remember(key,s){
 if(taken.has(key))return;
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),key);
 taken.set(key,cp);
}
function courtRun(){
 const r=passage({seed:214,order:[5],slots:[0,1,2,3,5],collect:false,finish:false,stop:'Epicycle-won',
  snap:['Epicycle-knock','Epicycle-world','Umbra-knock','Umbra-world'],inspect(s){
   if(s.id!=='Epicycle'&&s.id!=='Umbra')return;
   const e=s.enemies.find(q=>q.boss),a=e?.attack;
   if(!e)return;
   if(e.phaseTime)remember(e.model+'Turn',s);
   if(a?.stage==='wind'){
    remember(a.id+'Lift',s);
    if(a.locked&&a.left<.215)remember(a.id,s);
   }
   for(const z of s.fight?.strokes||[])if(!z.cut&&z.t<z.wind)
    remember(z.kind+e.phase,s);
  }});
 for(const [key,cp] of r.images)taken.set(key,cp);
}

// Follow the same east/west berths as test 139. The shorter northwest
// walk reaches the genuine two-exit iris in test 206.
function deck(side){
 const j=skyReplay('Epicycle-world'),s=j.s,o=areas.Epicycle;
 for(let n=0;n<2500&&s.fight&&!s.death;n++){
  const to={x:o.x+(side?side*(n<370?12.87:16.1):-10),y:o.y+(side?-8:-6)},d=dist(s.p,to);
  if(!side&&s.p.hp<52&&s.p.flasks&&n%61===0)j.press('heal');
  j.step(d>(side?.33:.19)?{x:(to.x-s.p.x)/d,y:(to.y-s.p.y)/d}:{});
  const z=s.fight?.strokes?.find(q=>side?q.orreryPort!=null:q.kind==='skyShutter');
  if(z){
   remember(side?side>0?'east':'west':'iris',s);
   return;
  }
 }
}
const archive={oldDouble:'192-actual-Umbra-double',oldTurn:'219-umbra-first'};
const branches={east:1,west:-1,iris:0};
export function skyCheckpoint(key){
 if(!taken.has(key)&&Object.hasOwn(archive,key)){
  const cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+archive[key]+'.json','utf8').replace(/^\uFEFF/,''));
  assert.ok(validCheckpoint(cp));
  taken.set(key,cp);
 }
 if(!taken.has(key)&&!taken.has('Epicycle-world'))courtRun();
 if(!taken.has(key)&&Object.hasOwn(branches,key))deck(branches[key]);
 assert.ok(taken.has(key),'missing played checkpoint '+key);
 return structuredClone(taken.get(key));
}
export function skyReplay(key,ticks=0,input={}){
 const j=replayTheater(skyCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
