import test from 'node:test';
import assert from 'node:assert/strict';
import {approachPair} from './pier-watch-replay.mjs';
import {openingTips} from '../src/game/bindings.js';
import {pierPressure,pierTip} from '../src/game/tide/pier-watch.js';
import {pierAnchor,pierMeet} from '../src/game/tide/pier-watch-layout.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';

test('the same fresh approach affords a real hammer break and a deflected wave; both physically cross the north bridge',()=>{
 const a=approachPair(), hammer=a.hammer.out,echo=a.echo.out;
 assert.deepEqual(hammer['second-entry'],echo['second-entry']);
 assert.equal(hammer['bell-broken'].bell.hp,0);
 assert.equal(echo['bell-broken'].bell.hp,0);
 assert.notEqual(hammer['bell-broken'].enemies[0][1],echo['bell-broken'].enemies[0][1]);
 assert.equal(hammer['across-bridge'].hp,94);
 assert.equal(echo['across-bridge'].hp,94);
 assert.equal(a.hammer.cp.state.tide.ledger.pier,'won');
 assert.equal(a.echo.cp.state.tide.ledger.pier,'won');
 assert.equal(a.hammer.cp.state.id,'Steps');
 assert.equal(a.echo.cp.state.id,'Steps');
});

test('a first-wave timing cue has no inherited toast and matches the active device',()=>{
 const v=voyage({journey:Crossing,seed:214,letter:true,style:'return',stop:'pier-stoop'});
 const s=v.j.s;
 assert.ok(pierMeet(s));assert.equal(pierTip(s),null);
 for(let i=0;i<46;i++)v.j.step({});
 assert.equal(pierTip(s),'pierGuard');
 assert.ok(openingTips(s,2)[0].text.startsWith('收翅'));
 assert.equal(openingTips(s,0).length,1);
 assert.equal(openingTips({...s,panel:{type:'pause'}},0),null);
});

test('the clevis only winds when the real pulse is priming, and freezes after the real bell is gone',()=>{
 const v=voyage({journey:Crossing,seed:214,letter:true,style:'return',stop:'pier-nip'});
 const s=v.j.s,b=s.fight.bells[0];
 assert.deepEqual({x:b.x,y:b.y},pierAnchor);
 assert.equal(pierPressure(s).phase,'draw');
 const quiet={...b,charge:1.17};
 assert.ok(pierPressure(s,quiet).draw>=0);
 const next={...s,fields:[{sourceBell:b.id,t:.41,delay:1.028,speed:6.488}]};
 assert.equal(pierPressure(next).phase,'hold');
 next.fields[0].t=1.209;
 assert.equal(pierPressure(next).phase,'sound');
 assert.equal(pierPressure(next,{...b,hp:0}).draw,0);
});
