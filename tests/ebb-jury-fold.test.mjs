import test from 'node:test';
import assert from 'node:assert/strict';
import {juryFold,juryFoldHit,foldTravel} from '../src/game/ebb/jury-fold.js';
import {stageBossVerb,releaseBossVerb,validBossVerb} from '../src/game/ebb/boss-verb-stages.js';
import {launch,touched} from '../src/game/ebb/paint.js';

function verdict(signatureVerbs,cycle=1,phase=1){
 const attack={id:'chiaroscuro',wind:.971,recovery:.672};
 const e={id:8,x:413.67,y:-60.11,hp:1486,phase,cycle,book:1,model:'ShadowCourt',attack};
 const p={x:413.57,y:-53.37,r:.393};
 const s={id:'Judges',serial:12,p,enemies:[e],fight:{key:'undertowJudges',signatureVerbs,strokes:[]}};
 return {s,p,e,attack};
}
test('only the first real verdict can replace its fan and echoes with one finite shade fold',()=>{
 const {s,e,attack}=verdict(1);
 assert(stageBossVerb(s,e,attack));
 launch(s,e,attack);
 assert.equal(s.fight.strokes.length,1);
 const z=s.fight.strokes[0];
 assert.equal(z.kind,juryFold);
 assert.equal(z.power,15);
 assert.equal(z.verbThrown,undefined);
 assert(validBossVerb(s));
 assert(releaseBossVerb(s,e,attack));
 assert.equal(z.verbThrown,true);
 assert(validBossVerb(s));
 for(const v of [verdict(undefined),verdict(1,2),verdict(1,1,2)]){
   assert(!stageBossVerb(v.s,v.e,v.attack));
   assert(!releaseBossVerb(v.s,v.e,v.attack));
 }
 const noExit=verdict(1);
 noExit.s.p.y=-46.2;
 assert(!stageBossVerb(noExit.s,noExit.e,noExit.attack));
});
test('only the body-width travelling fold hits, never its preview or the remaining wake',()=>{
 const {s,e,attack,p}=verdict(1);
 assert(stageBossVerb(s,e,attack));
 const z=s.fight.strokes[0];
 z.t=z.wind-.01;
 assert(!juryFoldHit(z,6,0,.1));
 assert(!touched(z,p));
 z.t=z.wind+foldTravel*.80;
 assert(touched(z,p));
 assert(!touched(z,{...p,x:p.x+1.66}));
 assert(!juryFoldHit(z,2,0,.10),'the old imprint is safe after the front leaves');
 z.t=z.wind+foldTravel+.06;
 assert(!touched(z,p));
});
