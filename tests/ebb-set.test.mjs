import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const runtime=['EchoPier','EchoShutter','PaperDryer','FanPress','ScrollKeel','ReedFerry','DrownedChime','XuanStone','AnswerBell',
  'BackCityTurtle','DriftDeckSolid','TurtleCounterweight','DebtGuest','ReceiptCounter','NightTillParcels'];
test('rebuilt scenery keeps the historic finale set and the four ink works',()=>{
  const buf=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
  assert.equal(buf.readUInt32LE(0),0x46546c67);
  const data=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
  const byName=new Map(data.nodes.map((node,i)=>[node.name,{...node,i}]));
  function descendant(i){const node=data.nodes[i];return node.mesh!=null||(node.children||[]).some(descendant);}
  const roots=new Set(data.scenes[data.scene||0].nodes);
  for(const key of runtime){
    const q=byName.get(key);assert.ok(q&&roots.has(q.i)&&descendant(q.i),key+' needs a visible root in the runtime GLB');
  }
});
