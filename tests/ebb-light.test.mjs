import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {meshBytes,rawBytes} from '../src/game/embedded.js';
import {pilotLine,awake} from '../src/game/ebb/skiff.js';
import {tell} from '../src/game/ebb/signs.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';

test('the silver plate has a single hint lane at the top of a phone',()=>{
  const line=[];
  const pen={diamond(){},glow(){},shade(){},group:f=>f(),text:(label,x,y)=>line.push({label,x,y})};
  const s={tide:{arc:{ring:2}},id:'DryHeart',
    fight:{key:'encoreDryHeart',waves:[[],[],[]],bells:[],index:2,strokes:[]},
    enemies:[{model:'Apparitor',boss:true,delta:true,hp:100}]};
  const L={w:460,h:995,u:1,portrait:true};
  tell(pen,s,{},L,{touch:true},{margin:12,objectiveY:117,bossY:141,bossX:230,width:336});
  const ai=line.find(z=>z.label.includes('快门'));
  assert.ok(ai&&ai.x===230);
  for(const note of line.filter(z=>z!==ai))assert.ok(Math.abs(ai.y-note.y)>22);
  assert.ok(line.find(z=>z.label==='重击'));
  assert.ok(line.find(z=>z.label==='3 / 3'));
});
test('an explicit or idle paper boat rests after a while, then yields to the wheel',()=>{
  const {j,error}=voyage({journey:Crossing,route:'turn',letter:true,bell:true,style:'arc',stop:'steps'});
  assert.ifError(error);
  const s=j.s;
  const wait=n=>{for(let i=0;i<n;i++)j.step({});};
  wait(356);
  assert.match(pilotLine(s,false,true),/赶市/);
  j.press('interact');wait(65);
  assert.ok(awake(s)&&s.toast.pilot);
  assert.match(pilotLine(s,false,true),/纸船/);
  assert.equal(pilotLine(s,true,true),'');
  wait(1490);
  assert.equal(awake(s),false);assert.match(pilotLine(s,false,true),/赶市/);
  assert.equal(s.tide.route,null);assert.equal(s.p.bridge,'ns');
});
test('mesh codecs round-trip the supplied city kit and fail closed for incomplete packs',async()=>{
  const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
  const zipped=gzipSync(raw,{level:1});
  const el={textContent:zipped.toString('base64'),dataset:{codec:'gzip',size:raw.length}};
  assert.ok(Buffer.from(await meshBytes(el)).equals(raw));
  el.dataset.size++;await assert.rejects(meshBytes(el),/MESH_LENGTH/);
  const source=Buffer.from('纸声未尽。','utf8').toString('base64');
  const plain=Buffer.from(await meshBytes({textContent:source,dataset:{}}));
  assert.equal(plain.toString('utf8'),'纸声未尽。');
  assert.ok(plain.equals(rawBytes(source)));
});
