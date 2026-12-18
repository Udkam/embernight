// Workshop solutions use only walking, the interaction button and the
// playable metronome. They do not edit saves or the workshop state.
import assert from 'node:assert/strict';
import {table,beatAt,workSignal} from '../src/game/ebb/workshops.js';
import {petalSeat} from '../src/game/ebb/petal-workbench.js';
import {finished} from '../src/game/ebb/delta.js';
const parts=[
  [0,1,2], [0,0,0,1], [0,1,2,1,0,1], [1,0,3,0,1], [0,0,0,0], [0,1,2,5,6]
];
export function worker(id,step){
  const {j,walk,menu,mark,wait,command}=step,s=j.s,q=table(s);
  assert.ok(q,id+' workshop unavailable');
  const k=q.o.book;
  mark(id+'-start');
  for(const [i,key] of parts[k].entries()){
    const target=q.docks.find(u=>u.k===key);
    walk(target,.284);
    if(k===4){
      let n=0;
      while(n++<1004&&(!beatAt(s).open||beatAt(s).n!==i))wait(2);
    }
    const offer=workSignal(s);
    assert.equal(offer?.k,key,id+' interaction '+i);
    if(i===parts[k].length-1)mark(id+'-inlay');
    command('interact');wait(9);
    if(i===0)mark(id+'-progress');
  }
  if(id==='Airlock'&&!s.panel)wait(60);
  if(id==='Petals'&&!s.panel)wait(Math.ceil(petalSeat*120));
  assert.ok(finished(s,id),id+' not learned');
  assert.ok(s.done[id]&&s.panel?.type==='talk',id+' reward');
  mark(id+'-discovery');menu('resume');wait(45);
  mark(id+'-done');
}
