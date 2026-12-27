// Static graph and one mesh only. Importing the CLI helpers never runs a build.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {posix} from 'node:path';
import {gzipSync} from 'node:zlib';
import {assetScript, linkModule, packingPlan} from '../scripts/pack-embernight.mjs';
import {archivedImports, checkIndex, checkKeys} from '../scripts/audit-embernight.mjs';
import {meshBytes, modelFiles, stageModels} from '../src/game/embedded.js';

const file=path=>new URL('../src/'+path,import.meta.url);
const read=path=>readFileSync(file(path),'utf8');
const present=path=>assert.ok(statSync(file(path)).size>0,path);

test('the ordinary visit keeps keeper, only an explicit --spring adds both development models',()=>{
  const common=['embernight','tide','ebb'];
  assert.deepEqual(stageModels(false),[...common,'keeper']);
  assert.deepEqual(stageModels(true),[...common,'marten','tern']);
  assert.deepEqual(modelFiles,{
    embernight:'embernight.glb',tide:'tide/tide.glb',ebb:'ebb/city.glb',
    keeper:'ebb/seed-keeper.glb',marten:'ebb/spring-marten.glb',tern:'ebb/spring-scroll-tern.glb',
  });
  for(const path of Object.values(modelFiles))present('game/'+path);
  assert.deepEqual([...packingPlan().models],[...common,'keeper']);
  assert.deepEqual(packingPlan(['--spring']).models,new Set(Object.keys(modelFiles)));
  assert.throws(()=>packingPlan(['--sprng']),/Unknown option/);
  const theatre=read('game/theatre.js'),main=read('game/main.js');
  assert.match(theatre,/stageModels\(spring\)\.map\(loadModel\)/);
  assert.match(theatre,/getElementById\(name\)[\s\S]*MESH_MISSING[\s\S]*new URL\(modelFiles\[name\],/);
  assert.match(main,/const spring = sample && params\.get\('spring'\) === '1' &&\s*\(!window\.embernightAsset \|\| window\.embernightAsset\.spring === true\)/);
  assert.match(main,/const ephemeral = sample \|\|/);
});

test('entry imports and PNG URLs resolve to the original paths, including both shipwright paintings',t=>{
  const modules=new Set(['game/main.js']),textures=new Map(),expected=new Set();
  const dynamic=[];
  for(const name of modules){
    const code=read(name),linked=linkModule(name,code,modules,textures);
    if(name==='vendor/three.min.js')continue;
    const local=ref=>posix.join(posix.dirname(name),ref);
    const refs=[...code.matchAll(/\bfrom\s*['"](\.[^'"]+)['"]/g)].map(m=>local(m[1]));
    assert.deepEqual(archivedImports(name,linked),refs,name);
    for(const ref of refs)assert.ok(modules.has(ref),ref);
    const pngs=[...code.matchAll(/['"](\.[^'"\n]+\.png)['"]/g)].map(m=>local(m[1]));
    for(const path of pngs)expected.add(path);
    const ids=[...linked.matchAll(/new URL\('data:image\/png;base64,'\+document\.getElementById\('([-\w]+)'\)\.textContent\)/g)];
    assert.deepEqual(ids.map(m=>textures.get(m[1])),pngs,name);
    if(linked.includes('import.meta.url'))dynamic.push(name);
  }
  assert.ok(modules.has('vendor/three.min.js'));
  assert.throws(()=>archivedImports('game/test.js',"import './missing.js'"));
  assert.throws(()=>archivedImports('game/test.js',"new URL('./loose.png',import.meta.url)"));
  assert.deepEqual(dynamic.sort(),['game/concert.js','game/theatre.js']);
  assert.deepEqual(new Set(textures.values()),expected);
  assert.equal(textures.get('carrier-portrait'),'game/ebb/carrier-albedo.png');
  for(const art of ['lamplighters','haul-home','drowned-fibres','tide-lion'])
    assert.ok(expected.has('game/ebb/'+art+'.png'),art);
  for(const path of expected)present(path);
  present('assets/pilgrim.svg');
  assert.doesNotMatch(read('game/embernight.css'),/@import|\burl\(/);
  t.diagnostic(modules.size+' reachable modules, '+textures.size+' referenced PNGs');
});

test('audio indexes and the exact offline keys must agree with the requested edition',t=>{
  const textures=new Map([['carrier-portrait','game/ebb/carrier-albedo.png'],['night-image-tide-lion','game/ebb/tide-lion.png']]);
  for(const flags of [[],['--raw-mesh'],['--spring'],['--spring','--raw-mesh']]){
    const {spring,gzip,models,audio}=packingPlan(flags);
    assert.equal(spring,flags.includes('--spring'));
    assert.equal(gzip,!flags.includes('--raw-mesh'));
    const index=Object.fromEntries(audio.map(name=>[name,'night-audio-'+name]));
    const script=assetScript(index,spring);
    assert.deepEqual(checkIndex(script,spring),index);
    assert.throws(()=>checkIndex(script,!spring),/capability/);
    const keys=[...models,...textures.keys(),...Object.values(index)];
    checkKeys(keys,spring,textures,index);
    for(const id of [...models,...textures.keys()]){
      const swapped=keys.map(key=>key===id?'unreferenced':key);
      assert.throws(()=>checkKeys(swapped,spring,textures,index),/asset keys/);
    }
    assert.throws(()=>checkKeys(keys,!spring,textures,index),/asset keys/);
  }
  const {audio}=packingPlan();
  for(const name of audio)present('assets/audio/'+(name==='voices'?'':'tide/')+name+'.mp3');
  t.diagnostic(audio.length+' audio keys');
});

test('one real spring model decodes with either mesh codec and rejects truncated size metadata',async()=>{
  const bytes=readFileSync(file('game/'+modelFiles.marten));
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  for(const codec of ['', 'gzip']){
    const textContent=(codec?gzipSync(bytes):bytes).toString('base64');
    const dataset={codec,size:bytes.length};
    assert.ok(Buffer.from(await meshBytes({textContent,dataset})).equals(bytes));
    if(codec){
      dataset.size--;
      await assert.rejects(meshBytes({textContent,dataset}),/MESH_LENGTH/);
    }
  }
});
