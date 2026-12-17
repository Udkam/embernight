import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {bossNote} from '../src/game/ebb/signs.js';

const fixture=JSON.parse(readFileSync(new URL('./ebb-lion86-fixture.json',import.meta.url)));
test('the one authoritative boss note matches the intro but does not replace a real short alert or a phase animation',()=>{
 const s=new Crossing(214,fixture.start,{},{}).s,e=s.enemies.find(q=>q.model==='YearLion');
 assert.equal(bossNote(s,e),'抬狮头留一步，绕开脚下未亮的火绳');
 assert.equal(e.hp,e.maxHp);
 assert.equal(bossNote(s,{...e,hp:0}),'');
 assert.equal(bossNote({...s,cut:{name:'example'}},e),'');
 assert.notEqual(bossNote(s,e),'脚下已亮');
});
