// Independently decode the shipping HTML, not the in-memory compiler input.
// Usage: node scripts/audit-embernight.mjs path/to/Embernight.html [receipt.json] [--spring]
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {cycles} from '../src/game/tide/soundbank.js';
import {modelFiles} from '../src/game/embedded.js';
import {linkModule} from './pack-embernight.mjs';

const sha=buf=>createHash('sha256').update(buf).digest('hex');
const src=async path=>readFile(new URL('../src/'+path,import.meta.url));
const audio=['voices',...Object.keys(cycles),'ironwork','estuary','earmarks'];

export function checkIndex(html,spring) {
  const match=html.match(/<script>window\.embernightAsset=\(index=>name=>document\.getElementById\(index\[name\]\)\?\.textContent\)\((\{[^<]*?\})\);(window\.embernightAsset\.spring=true;)?<\/script>/);
  assert.ok(match,'Missing offline asset index');
  assert.equal(Boolean(match[2]),spring,'Spring capability must match --spring');
  const index=JSON.parse(match[1]);
  assert.deepEqual(Object.keys(index).sort(),audio.slice().sort());
  for(const id of Object.values(index))assert.match(id,/^night-audio-[-\w]+$/);
  return index;
}

export function checkKeys(keys,spring,textures,index) {
  const models=['embernight','ebb','tide','keeper'];
  if(spring)models.push('marten','tern');
  assert.equal(textures.get('carrier-portrait'),'game/ebb/carrier-albedo.png');
  const expected=new Set([...models,...textures.keys(),...Object.values(index)]);
  assert.deepEqual(new Set(keys),expected,'Wrong offline asset keys');
  return models;
}

export function archivedImports(name,code) {
  if(name==='vendor/three.min.js')return [];
  assert.doesNotMatch(code,/\b(?:from|import)\s*(?:\(\s*)?['"]\./,name);
  // Only the guarded loose-file model and sound fallbacks keep a module URL.
  if(name!=='game/theatre.js'&&name!=='game/concert.js')assert.doesNotMatch(code,/import\.meta\.url/,name);
  return [...code.matchAll(/\bfrom\s*['"]embernight-data\/([^'"]+)['"]/g)].map(m=>m[1]);
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2),spring=args.includes('--spring');
  const files=args.filter(arg=>arg!=='--spring');
  if(!files.length||files.length>2||files.some(f=>f.startsWith('--')))
    throw Error('Supply the compiled offline HTML, optional receipt and optional --spring.');
  await audit(files[0],files[1],spring);
}

async function audit(target,receipt,spring) {
  const html=await readFile(target,'utf8');
  const meta={sha256:sha(html),bytes:Buffer.byteLength(html),spring,modules:0,meshes:[],textures:[],recordings:[]};
  const blocks=new Map();
  for(const match of html.matchAll(/<script id="([-\w]+)" type="application\/octet-stream"([^>]*)>([\w+/=]+)<\/script>/g)){
    const [,id,attributes,value]=match;
    const stored=Buffer.from(value,'base64');
    const codec=attributes.match(/data-codec="([^"]+)"/)?.[1];
    if(codec)assert.equal(codec,'gzip',id);
    const bytes=codec?gunzipSync(stored):stored;
    const hash=sha(bytes);
    assert.ok(!blocks.has(id),'duplicate inline data '+id);
    assert.equal(Number(attributes.match(/data-size="(\d+)"/)?.[1]),bytes.length,id);
    assert.equal(attributes.match(/data-hash="([a-f0-9]+)"/)?.[1],hash,id);
    blocks.set(id,{hash,bytes:bytes.length,stored:stored.length,codec});
  }
  const compare=async(id,path,group)=>{
    const original=await src(path),record=blocks.get(id);
    assert.ok(record&&record.hash===sha(original),path);
    if(group!==meta.meshes)assert.equal(record.codec,undefined,'Only meshes support compression: '+id);
    group.push({id,path,...record});
  };
  const index=checkIndex(html,spring);
  assert.ok(html.includes('<script type="module">import "embernight-data/game/main.js";</script>'),'Missing entry');
  assert.ok(html.includes('<style>\n'+(await src('game/embernight.css')).toString('utf8')+'\n</style>'),'Wrong stylesheet');
  assert.ok(html.includes('href="data:image/svg+xml;base64,'+(await src('assets/pilgrim.svg')).toString('base64')+'"'),'Wrong icon');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([^<]*)<\/script>/)[1]);
  // Walk the archive and the source independently. A missing import could
  // otherwise remove a whole scene and its textures together.
  const modules=new Set(['game/main.js']),visited=new Set(modules),textures=new Map();
  for(const name of visited){
    assert.ok(modules.has(name),'Unexpected module '+name);
    const key='embernight-data/'+name;
    assert.ok(imports[key]?.startsWith('data:text/javascript;charset=utf-8;base64,'),key);
    const code=Buffer.from(imports[key].split(',')[1],'base64');
    const expected=linkModule(name,(await src(name)).toString('utf8'),modules,textures);
    assert.equal(sha(code),sha(expected),key);
    for(const child of archivedImports(name,code.toString('utf8')))visited.add(child);
  }
  assert.deepEqual(visited,modules);
  assert.equal(visited.size,Object.keys(imports).length);
  const models=checkKeys(blocks.keys(),spring,textures,index);
  for(const id of models)await compare(id,'game/'+modelFiles[id],meta.meshes);
  for(const [id,path] of textures)await compare(id,path,meta.textures);
  for(const name of audio)
    await compare(index[name],'assets/audio/'+(name==='voices'?'':'tide/')+name+'.mp3',meta.recordings);
  meta.modules=modules.size;
  meta.meshBytes=meta.meshes.reduce((v,q)=>v+q.bytes,0);
  meta.meshStored=meta.meshes.reduce((v,q)=>v+q.stored,0);
  meta.audioBytes=meta.recordings.reduce((v,q)=>v+q.bytes,0);
  meta.uniqueTracks=new Set(meta.recordings.map(q=>q.hash)).size;
  meta.externalSourceTags=[...html.matchAll(/\b(?:href|src)="(?!#|data:)([^"]+)/g)].map(m=>m[1]);
  assert.equal(meta.externalSourceTags.length,0);
  if(receipt)await writeFile(receipt,JSON.stringify(meta,null,2)+'\n');
  const {meshes,recordings,textures:images,...summary}=meta;
  console.log({...summary,models:meshes.length,images:images.length,tracks:recordings.length});
}
