import test from 'node:test';
import assert from 'node:assert/strict';
import {breathe,lunarFlight} from '../src/game/breath.js';
test('the actual Lune projectile has a crescent and changes from one trace to two only after its real turn',()=>{
 const q={id:1,owner:2,a:.4,x:2,y:3,r:.236,t:.485,ally:false,back:true};
 assert.ok(lunarFlight(q,'Lune'));
 for(const model of ['Crane','Warden','Lens'])assert.equal(lunarFlight(q,model),false);
 assert.equal(lunarFlight({...q,ally:true},'Lune'),false);
 const ribbons=[];
 const paint=breathe({spark:{ribbon:(...v)=>ribbons.push(v)},mist:{quad(){}},glow(){},grain:()=>.5,
  axes:{right:{x:1,z:0},up:{x:0,y:1,z:0}}});
 const frame=shot=>paint({fields:[],shots:[shot],enemies:[{id:2,model:'Lune'}]},0,{windups:[]});
 const same=structuredClone(q);
 frame(q);const outbound=ribbons.splice(0);
 assert.equal(outbound.length,11);
 assert.deepEqual(q,same,'presentation never edits the actual shot');
 frame({...q,turned:true,a:q.a+Math.PI,t:.921});
 assert.equal(ribbons.length,12);
 assert.notDeepEqual(ribbons[3],outbound[3]);
});