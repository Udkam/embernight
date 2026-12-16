import test from 'node:test';
import assert from 'node:assert/strict';
import {routeCue,admitStrike,maskFor,scoreBreath} from '../src/game/readable-sound.js';
import {waterMusic,suites,fadeIn} from '../src/game/ebb/program.js';
test('a repeated attack family yields to the room: metal remains legible and never occupies the high-priority cues',()=>{
 const p=[],wash=maskFor('washStorm'),plain=maskFor('clayStorm');
 assert.ok(plain.strike>wash.strike&&plain.lowpass>wash.lowpass);
 assert.ok(admitStrike(p,0,wash.gap));assert.ok(!admitStrike(p,.11,wash.gap));
 assert.ok(admitStrike(p,.146,wash.gap));assert.ok(!admitStrike(p,.279,wash.gap));
 assert.ok(admitStrike(p,.453,wash.gap));
 assert.ok(routeCue('cut0').metal&&routeCue('clink').tail<.3);
 for(const k of ['catch','perfect','break','finish','fracture','uncross','bell'])assert.equal(routeCue(k).metal,false,k);
 assert.notEqual(routeCue('catch').clip,routeCue('perfect').clip);
 assert.ok(scoreBreath('perfect')<scoreBreath('break'));
});
test('ink and the gallery use the walking, opening, transition, late, out and coda arrangements',()=>{
 const s={id:'Landscape',p:{},enemies:[],tide:{arc:{}}};
 assert.equal(waterMusic(s),'washWay');
 const e={boss:true,phase:1,hp:100,maxHp:100};
 s.fight={index:0,strokes:[]};s.enemies=[e];
 const check=(k)=>{assert.equal(waterMusic(s),k);assert.ok(Object.keys(suites[k]).length&&fadeIn[k]>0);};
 check('washRise');e.phaseTime=1;check('washStill');e.phaseTime=0;e.phase=2;check('washStorm');
 e.hp=21;check('washLast');s.fight.waiting=true;check('washAfter');
 s.id='DryHeart';s.fight.waiting=false;s.fight.strokes.push({coda:true,t:1,life:3});check('vowCoda');
});

