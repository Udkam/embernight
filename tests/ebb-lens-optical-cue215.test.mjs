import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead} from '../src/game/land.js';
import {breathe,lensNose,sightLens} from '../src/game/breath.js';

const a={id:'glassLine',a:.57,stage:'wind',locked:true},e={id:17,model:'Lens',x:250,y:-14,z:.43,r:.616};
test('a single physical lens sight uses the exact existing firing origin; the new pose cannot mutate attack or saved flight',()=>{
 const base=structuredClone({a,e});
 const nose=lensNose(e,a.a),wanted=ahead(e,a.a,e.r*.591);
 assert.deepEqual(nose,wanted);
 assert.equal(sightLens('Sight',e,a),true);
 assert.equal(sightLens('Arcade',e,a),false);
 assert.equal(sightLens('Sight',{...e,model:'Prism'},a),false);
 const blobs=[],draw=breathe({spark:{ribbon(...pts){blobs.push(pts);}},mist:{quad(){}},glow(){},grain:()=>.36,axes:{right:{x:1,z:0},up:{x:0,y:1,z:1}}});
 const shot={id:110,owner:e.id,ally:false,a:a.a,r:.236,x:nose.x+1.22,y:nose.y+.64};
 const state={id:'Sight',shots:[shot],fields:[],enemies:[e]};
 draw(state,1,{windups:[{e,a,pose:{u:.68},spec:{type:'fan',shots:1},tip:{...e,z:.91}}]});
 assert.equal(blobs.length,14);
 assert.ok(blobs.flat().every(p=>p.slice(0,3).every(Number.isFinite)));
 assert.deepEqual({a,e},base);
 assert.deepEqual(shot,{id:110,owner:e.id,ally:false,a:a.a,r:.236,x:nose.x+1.22,y:nose.y+.64});
});
