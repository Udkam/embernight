import test from 'node:test';
import assert from 'node:assert/strict';
import {swallowFeint} from '../src/game/ebb/swallow-duet.js';
import {dist} from '../src/game/land.js';

function stage(mode=true){
 const p={x:373,y:-94,r:.37}, s={id:'Eaves',p,fight:{index:0,...(mode?{swallowDuo:1}:{})}};
 const lead={hp:120,id:1,model:'Forktail',x:368,y:-94,attack:{id:'swiftV',stage:'wind',a:0,origin:{x:368,y:-94}}};
 const skip={hp:120,id:2,model:'Forktail',x:370,y:-91.6,turn:5,walk:0,r:.53,a:0};
 s.enemies=[lead,skip];return {s,lead,skip};
}
test('the following bird actually stays to one safe side and does not begin a concurrent attack',()=>{
 const {s,lead,skip}=stage(),here={x:skip.x,y:skip.y};
 for(let i=0;i<24;i++)assert.ok(swallowFeint(s,skip,1/120));
 assert.equal(skip.swallowFeint,1);assert.ok(dist(here,skip)>.5&&skip.y>-92.77);
 assert.equal(skip.attack,undefined);assert.equal(lead.attack.stage,'wind');
});
test('older fights, stagger, recovery, the second wave and loss of a partner return to the normal AI',()=>{
 const old=stage(false);
 assert.equal(swallowFeint(old.s,old.skip,1/120),false);
 const {s,lead,skip}=stage();
 lead.attack.stage='recover';assert.equal(swallowFeint(s,skip,1/120),false);
 lead.attack.stage='wind';s.fight.index=1;assert.equal(swallowFeint(s,skip,1/120),false);
 s.fight.index=0;skip.stagger=1;assert.equal(swallowFeint(s,skip,1/120),false);
 skip.stagger=0;lead.hp=0;assert.equal(swallowFeint(s,skip,1/120),false);
 assert.equal(skip.swallowFeint,undefined);
});
