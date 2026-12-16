// Audit an existing 12/潮骨 hand-off. This does NOT replace a fresh physical
// traversal or launch a browser. It cross-checks, but never edits, its evidence.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {streets} from '../../src/game/tide/ground.js';
import {crossings,names,deltaWaves,reel,ribbons} from '../../src/game/ebb/delta.js';
import {bestiary} from '../../src/game/catalog.js';
import {validCheckpoint} from '../../src/game/tide/record.js';

const root=process.argv[2]||fileURLToPath(new URL('../../../',import.meta.url));
const read=k=>JSON.parse(readFileSync(join(root,'checks',k+'.json')));
const html=readFileSync(join(root,'断钟长夜.html')),meta=read('12-integrity');
assert.equal(html.length,meta.bytes);
assert.equal(createHash('sha256').update(html).digest('hex'),meta.sha256);
assert.deepEqual(meta.externalSourceTags,[]);
assert.equal(meta.meshes.length,3);assert.equal(meta.uniqueTracks,66);
const ids=new Set([...streets,...names]);
const reports=[];
let core;
for(const key of ['rim','home','west','reel']){
  const saved=read(key+'-tour');
  const stage=read('proof-'+(key==='rim'?'':key+'-')+'Moonroom.html');
  const {tape,arc,marks,ledger,seenIDs}=saved;
  assert.equal(Object.keys(ledger).length,70);
  assert.ok(Object.values(ledger).every(x=>x==='won'));
  assert.equal(arc.readings.length,48);
  assert.equal(arc.epilogue,key==='rim'?'answer':'home');
  if(key!=='rim')assert.deepEqual(Object.values(arc.posts),Array(6).fill(key==='west'?0:1));
  assert.deepEqual(new Set(seenIDs),ids);assert.deepEqual(new Set(stage.seen),ids);
  assert.deepEqual(stage.missing,[]);
  for(const p of stage.proof){
    assert.equal(p.id,p.frame);assert.deepEqual(p.err,[]);
    assert.ok(Number.isSafeInteger(marks[p.key])&&marks[p.key]<=tape.length,p.key);
  }
  assert.equal(stage.proof.at(-1).id,'Haven');
  assert.equal(stage.proof.at(-1).key,'marketReturn');
  if(!core)core=new Set(stage.actors);
  const expected=new Set([...core,...(key==='reel'?deltaWaves[reel].flat():[])]);
  assert.deepEqual(new Set(stage.actors),expected);
  if(key==='reel'){
    assert.ok(arc.cleared.includes(reel)&&arc.echoes.length===1);
    assert.deepEqual(stage.resources,{offline:true,external:[]});
  }
  const bosses=[...expected].filter(q=>bestiary[q].boss).length;
  assert.ok(bosses>=15&&expected.size-bosses>=30&&ids.size>=80);
  reports.push({key,commands:tape.length,observations:stage.proof.length,
    places:ids.size,bosses,creatures:expected.size-bosses});
}
const {traversed,tape}=read('bridge-pilot');
const paths=new Set(traversed.map(q=>q.from+'>'+q.id));
assert.equal(paths.size,traversed.length);
assert.equal(paths.size,2*Object.keys(crossings).length);
for(const {street:a,end:b} of Object.values(crossings)){
  assert.ok(paths.has(a+'>'+b)&&paths.has(b+'>'+a));
}
assert.ok(traversed.every(q=>q.hp>0&&q.start<q.end&&q.end<tape.length));
const locks=read('lock-tour');
for(const {rows} of ribbons){
  const id=rows[2][0],m=locks.marks;
  assert.ok(m[id+'-sealed']<m[id+'-unsealed']&&m[id+'-unsealed']<m[id+'-won'],id);
}
const imports=read('moon-import');
assert.equal(imports.length,6);assert.ok(imports.every(p=>!p.err.length&&p.wasSaved));
for(const [k,v] of read('moon-witness'))assert.ok(validCheckpoint(v),k);
const audio=read('moon-listen');
assert.equal(new Set(audio.map(a=>a.actual)).size,60);
assert.ok(audio.every(a=>a.state==='running'&&a.notes.length&&!a.issues.length));
assert.deepEqual(read('moon-listen-offline'),{offline:true,exceptions:[],requests:0});
const cold=read('cold-Moonroom');
assert.equal(cold.length,5);
assert.ok(cold.every(c=>c.path.offline&&!c.path.saved&&c.path.ready>0&&
  !c.result.requests.length&&c.hero[0]>c.hero[1]&&!c.errors.length));
for(const name of ['touch','wide','phoneboss']){
  const events=read('moon-'+name+'-checks');
  assert.equal(events.length,name==='phoneboss'?5:12);
  assert.ok(events.every(v=>v.touch&&!v.errors.length));
}
console.log(JSON.stringify({sha256:meta.sha256,reports,bridges:paths.size/2,
  oldImports:imports.length,arrangements:audio.length,boots:cold.length},null,2));
