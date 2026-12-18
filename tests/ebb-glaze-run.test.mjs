import test from 'node:test';
import assert from 'node:assert/strict';
import {dist,direction,ahead} from '../src/game/land.js';
import {glazeRunKind,glazeRunWidth,glazeRunOffset,glazeRunTouch,validGlazeRun} from '../src/game/ebb/glaze-run.js';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

test('the first eligible potter spill is a moving paired cast with a usable dry middle and a normal punish window',()=>{
 let natural;
 const voyage=passage({seed:214,order:[2],slots:[0,1,2,3,4,5],collect:false,finish:false,stop:'Vitrify-knock',snap:['Vitrify-knock']});
 const gate=voyage.images.find(q=>q[0]==='Vitrify-knock')[1];
 const r=passage({fromCheckpoint:gate,collect:false,sideTrip({battle}){battle('Vitrify');},
  skirmish({s}){const e=s.enemies.find(q=>q.model==='Glazier');if(!e||s.fight.timer>14||e.phase>1)return;
   const d=dist(e,s.p),a=direction(s.p,e)+(d>6.7?0:Math.PI);
   return Math.abs(d-6.7)>.25?{x:Math.cos(a),y:Math.sin(a)}:{};
  },inspect(s){
   if(natural||s.id!=='Vitrify'||!s.fight.strokes?.some(z=>z.kind===glazeRunKind))return;
   natural=checkpoint(s);
  }});
 assert.ok(r.bouts.some(q=>q.id==='Vitrify'&&q.won));
 assert.ok(natural&&validCheckpoint(natural));
 for(const mode of ['stand','gap','upstream']){
  passage({fromCheckpoint:natural,collect:false,sideTrip({s,j}){
   while(s.countdown)j.step({});
   const z=s.fight.strokes.find(q=>q.kind===glazeRunKind),p=s.p,e=s.enemies.find(q=>q.model==='Glazier'),hp=p.hp;
   assert.ok(validGlazeRun(z));assert.equal(z.r,glazeRunWidth);
   const x=(p.x-z.x)*Math.cos(z.a)+(p.y-z.y)*Math.sin(z.a);
   assert.equal(glazeRunTouch(z,x,glazeRunOffset,.2),false);
   const target=mode==='gap'?ahead(z,z.a,x):ahead(z,z.a,-.72);
   for(let i=0;i<220&&z.t<z.wind+.42;i++){
    const a=direction(p,target),move=mode!=='stand'&&dist(p,target)>.19;
    j.step(move?{x:Math.cos(a),y:Math.sin(a)}:{});
   }
   assert.equal(s.shots.filter(q=>q.owner===e.id).length,0);
   assert.equal(s.fight.glazeRun,2);
   assert.equal(p.hp,hp-(mode==='stand'?13:0));
   assert.ok(validCheckpoint(checkpoint(s)));
   if(mode==='gap'){
    const before=e.hp;
    for(let n=0;n<115&&e.attack?.stage==='recover';n++){
     const a=direction(p,e);j.step({x:Math.cos(a),y:Math.sin(a),light:dist(e,p)<2.5});
    }
    assert.ok(e.hp<before);
   }
  }});
 }
});
