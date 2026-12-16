// Independently decode the shipping HTML, not the in-memory compiler input.
// Usage: node scripts/audit-embernight.mjs path/to/Embernight.html [receipt.json]
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {cycles} from '../src/game/tide/soundbank.js';

const target=process.argv[2];
if(!target)throw Error('Supply the path to a compiled offline HTML file.');
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const html=await readFile(target,'utf8');
const src=async path=>readFile(new URL('../src/'+path,import.meta.url));
const meta={sha256:sha(html),bytes:Buffer.byteLength(html),modules:0,meshes:[],recordings:[]};
const blocks=new Map();
for(const match of html.matchAll(/<script id="([-\w]+)" type="application\/octet-stream"([^>]*)>([\w+/=]+)<\/script>/g)){
  const [,id,attributes,value]=match;
  const stored=Buffer.from(value,'base64');
  const bytes=attributes.includes('data-codec="gzip"')?gunzipSync(stored):stored;
  const hash=sha(bytes);
  assert.ok(!blocks.has(id),'duplicate inline data '+id);
  assert.equal(Number(attributes.match(/data-size="(\d+)"/)?.[1]),bytes.length,id);
  assert.equal(attributes.match(/data-hash="([a-f0-9]+)"/)?.[1],hash,id);
  blocks.set(id,{hash,bytes:bytes.length,stored:stored.length});
}
const compare=async(id,path,group)=>{
  const original=await src(path),record=blocks.get(id);
  assert.ok(record&&record.hash===sha(original),path);
  group.push({id,path,...record});
};
for(const [id,path] of Object.entries({embernight:'game/embernight.glb',ebb:'game/ebb/city.glb',tide:'game/tide/tide.glb'}))
  await compare(id,path,meta.meshes);
const index=JSON.parse(html.match(/embernightAsset=.+?\((\{"voices":.*?\})\);<\/script>/)?.[1]||'{}');
const audio=['voices',...Object.keys(cycles),'ironwork','estuary','earmarks'];
assert.deepEqual(Object.keys(index).sort(),audio.slice().sort());
for(const name of audio)
  await compare(index[name],'assets/audio/'+(name==='voices'?'':'tide/')+name+'.mp3',meta.recordings);
assert.equal(blocks.size,3+new Set(Object.values(index)).size);
const {imports}=JSON.parse(html.match(/<script type="importmap">([^<]*)<\/script>/)[1]);
assert.ok(imports['embernight-data/game/main.js']);
const visited=new Set(),pending=['embernight-data/game/main.js'];
while(pending.length){
  const key=pending.pop();
  if(visited.has(key))continue;
  visited.add(key);
  assert.ok(imports[key]?.startsWith('data:text/javascript;charset=utf-8;base64,'),key);
  const code=Buffer.from(imports[key].split(',')[1],'base64').toString('utf8');
  if(!key.includes('/vendor/'))for(const m of code.matchAll(/\bfrom\s*['"](embernight-data\/[^'"]+)['"]/g))pending.push(m[1]);
}
assert.equal(visited.size,Object.keys(imports).length);
meta.modules=visited.size;
meta.meshBytes=meta.meshes.reduce((v,q)=>v+q.bytes,0);
meta.meshStored=meta.meshes.reduce((v,q)=>v+q.stored,0);
meta.audioBytes=meta.recordings.reduce((v,q)=>v+q.bytes,0);
meta.uniqueTracks=new Set(meta.recordings.map(q=>q.hash)).size;
meta.externalSourceTags=[...html.matchAll(/\b(?:href|src)="(?!#|data:)([^"]+)/g)].map(m=>m[1]);
assert.equal(meta.externalSourceTags.length,0);
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(meta,null,2)+'\n');
const {meshes,recordings,...summary}=meta;
console.log({...summary,models:meshes.length,tracks:recordings.length});
