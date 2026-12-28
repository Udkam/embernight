import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {relative,sep} from 'node:path';
import fs from 'node:fs/promises';
import {
  repoPath,parseVersions,inspectLibrary,embeddedJSON,compileShelf,readIndex,
  diffLibrary,listHash,planUpdate,verifyIndex
} from '../scripts/studio/asset-library.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const shelf='outputs/游戏资产库.html',catalog='outputs/游戏资产库.json';
const viewer='scripts/studio/asset-shelf.html',lock='scripts/studio/asset-versions.json';
const source='<html data-embernight-shelf="1"><script type="application/json" id="register"><!--asset-data--></script></html>';
const master='design-assets-archive/06-character-masters/回汀/原件.blend';
const sum=x=>createHash('sha256').update(x).digest('hex');
const stamp=(path,text=path)=>({path,sha256:sum(text),bytes:Buffer.byteLength(text)});
const row=(path,kind='code',extra={})=>({...stamp(path),kind,meta:{},refs:[],...extra});
const card=(id,parts,extra={})=>({id,title:'试样',owner:'04',group:'motion',parts,...extra});
const json=d=>JSON.stringify(d,null,2)+'\n';

function example(html=source){
  const files=[{...row(viewer),...stamp(viewer,html)},row(lock,'record'),row('src/a.js')];
  const material=[stamp('outputs/对照.png')];
  const cards=[card('demo.one',['src/a.js'],{missing:[],title:"</script><b>&\u2028\u2029 $& $' $$"})];
  const bytes=files.reduce((n,f)=>n+f.bytes,0);
  const d={schema:1,id:'',leads:{'04':'动作'},families:{motion:'动作'},cards,files,material,books:[],problems:[],
    stats:{count:files.length,bytes,pinned:0,unique:files.length,uniqueBytes:bytes,local:true,missingProofs:0}};
  d.id=listHash(d);
  return d;
}

test('portable paths reject traversal, drive escapes, device aliases and wrong case',()=>{
  assert.equal(repoPath('src/绘本/一.png'),'src/绘本/一.png');
  for(const p of ['../x','/etc/test','E:/src/a','\\\\host\\a','src/../x','src//x','src/.git/a','src/x.',
    'src/NUL.png','src/AUX','src/a:stream','src/a ','src/this\nfile','outputs/private/key.png'])
    assert.throws(()=>repoPath(p),/Invalid asset path/);
  for(const p of ['work/a.png','outputs/x.html','scripts/out.mjs','design-assets-archive/04-milestone-packages/old.zip'])
    assert.throws(()=>inspectLibrary([row(p)],[],{},{local:true}),/Outside asset/);
  const a=row('src/Sheet.js');
  assert.throws(()=>inspectLibrary([row('src/Pier/a.js'),row('src/pier/b.js')],[],{}),/case mismatch/);
  assert.throws(()=>inspectLibrary([row('src/é.js'),row('src/e\u0301.js')],[],{}),/case mismatch/);
  assert.throws(()=>inspectLibrary([a,row('src/sheet.js')],[],{}),/case mismatch/);
  assert.throws(()=>inspectLibrary([a],[card('demo.a',['src/sheet.js'])],{}),/case mismatch/);
  assert.throws(()=>inspectLibrary([a],[],{'src/sheet.js':a.sha256}),/case mismatch/);
  assert.throws(()=>inspectLibrary([{...a,refs:['src/lost.js']}],[],{}),/consumer/);
});

test('a lock is never silently replaced; optional local originals remain registered offline',()=>{
  const a=row('src/a.glb','model'),m=row(master,'source'),c=card('demo.a',[a.path],{masters:[master]});
  const locks={[a.path]:a.sha256,[master]:m.sha256};
  assert.deepEqual(parseVersions(json(locks)),locks);
  for(const bad of ['[]','null','{"x":42}','{"x":"abc"}',
    '{"src/a":"'+a.sha256+'","src/\\u0061":"'+m.sha256+'"}'])
    assert.throws(()=>parseVersions(bad),/version/);
  const offline=inspectLibrary([a],[c],locks);
  assert.deepEqual(offline.problems,[]);
  assert.deepEqual(offline.unavailable,[master]);
  assert.equal(offline.files[0].status,'pinned');
  assert.equal(inspectLibrary([a],[c],{}).problems.filter(p=>p.includes('未登记版本')).length,2);
  assert.ok(inspectLibrary([a],[c],locks,{local:true}).problems.some(p=>p.includes('缺少已登记文件')));
  const changed=inspectLibrary([{...a,sha256:sum('revision')},m],[c],locks,{local:true});
  assert.deepEqual(changed.problems,['版本不符 '+a.path]);
  assert.notEqual(changed.files[0].status,'pinned');
  assert.equal(locks[a.path],a.sha256);
  assert.throws(()=>inspectLibrary([{...a,bytes:-1}],[],{}),/Bad hash/);
  assert.throws(()=>inspectLibrary([a,{...a,path:'src/b.glb',bytes:a.bytes+1}],[],{}),/Inconsistent size/);
});

test('each entry point has exactly one lead; shared dependencies link all interested cards',()=>{
  const a=row('src/grip.js'),b=row('src/ink.js'),common=row('src/time.js');
  const one=card('demo.grip',[a.path,common.path]),two=card('demo.ink',[b.path,a.path,common.path],{owner:'05'});
  const inspect=(...cards)=>inspectLibrary([a,b,common],cards,{});
  const {files,problems}=inspect(two,one);
  assert.deepEqual(problems,[]);
  assert.deepEqual(files[0].links,['demo.ink','demo.grip']);
  assert.deepEqual(files[2].links,files[0].links);
  assert.deepEqual(files.map(f=>f.owner),['04','05','core']);
  assert.throws(()=>inspect(one,{...two,parts:[a.path]}),/maintainer/);
  assert.throws(()=>inspect({...one,masters:[master]},{...two,masters:[master]}),/maintainer/);
  assert.throws(()=>inspect(one,one),/duplicate ID/);
  assert.throws(()=>inspect({...one,parts:[a.path,a.path]}),/duplicate/);
  assert.throws(()=>inspect({...one,owner:'nobody'}),/Invalid owner/);
  assert.throws(()=>inspect({...one,places:[{id:'Wick',name:'灯芯巷'},{id:'Wick',name:'重复'}]}),/place/);
  assert.throws(()=>inspect({...one,tests:['same','same']}),/duplicate test/);
  assert.throws(()=>inspect({...one,art:'work/shot.png'}),/preview/);
  assert.throws(()=>inspect({...one,proofs:[{path:shelf}]}),/preview/);
  assert.throws(()=>inspect({...one,proofs:[{path:'outputs/a.mp4',second:-1}]}),/Bad cue/);
});

test('the content digest follows originals and proof bytes; a viewer edit alone requires a fresh page',()=>{
  const d=example(),newTemplate=source.replace('<html','<html class="polished"');
  assert.equal(example(newTemplate).id,d.id);
  for(const item of [d.files[2],d.material[0]]){
    const before=item.sha256;
    item.sha256=sum('replaced');
    assert.notEqual(listHash(d),d.id);
    item.sha256=before;
  }
  assert.throws(()=>compileShelf(newTemplate,d),/不一致/);
  const double=source+source;
  assert.throws(()=>compileShelf(double,example(double)),/one asset data slot/);
  assert.doesNotMatch(embeddedJSON(d),/[<>&\u2028\u2029]/);
  const page=compileShelf(source,d);
  assert.equal(page.match(/<\/script>/g).length,1);
  assert.deepEqual(readIndex(shelf,page),d);
  assert.deepEqual(readIndex(catalog,json(d)),d);
  assert.throws(()=>readIndex(shelf,page+'manual edit'),/保留原文件/);
  assert.throws(()=>readIndex(catalog,json(d).replace(d.id,sum('different'))),/保留原文件/);
  assert.throws(()=>readIndex(catalog,json({...d,notes:'keep my changes'})),/保留原文件/);
  const {files,cards,material,leads,families}=d;
  d.id=sum(JSON.stringify({files,cards,material,leads,families}));
  assert.deepEqual(readIndex(catalog,json(d)),d);
  assert.deepEqual(readIndex(shelf,compileShelf(source,d)),d);
});

test('diff includes optional same-path evidence, renamed originals and additional copies',()=>{
  const a={files:[stamp('src/旧.glb','A'),stamp('src/b','B')],material:[stamp('outputs/a.png','x')]};
  const b={files:[stamp('src/新.glb','A'),stamp('src/b','B'),stamp('src/c','B')],material:[stamp('outputs/a.png','y')]};
  assert.deepEqual(diffLibrary(a,b),{added:['src/c','src/新.glb'],changed:['outputs/a.png'],missing:['src/旧.glb'],
    aliases:[{path:'src/c',others:['src/b']},{path:'src/新.glb',others:['src/旧.glb']}]});
  assert.deepEqual(diffLibrary(a,a),{added:[],changed:[],missing:[],aliases:[]});
});

test('both destinations are checked before writing; missing, foreign, stale and redirected outputs are distinct',async t=>{
  const report=example(),text=json(report),html=compileShelf(source,report);
  const outputs=[[catalog,text],[shelf,html]];
  const disk=new Map(),links=new Set(),opened=[];
  const key=file=>relative(root,file).split(sep).join('/');
  t.mock.method(fs,'readdir',async file=>{
    assert.ok(!links.has(key(file)));
    return key(file)===''?['outputs']:[...disk.keys()].map(s=>s.split('/')[1]);
  });
  t.mock.method(fs,'lstat',async file=>({
    isSymbolicLink:()=>links.has(key(file)),isFile:()=>disk.has(key(file)),isDirectory:()=>!disk.has(key(file))
  }));
  t.mock.method(fs,'readFile',async file=>{opened.push(key(file));return disk.get(key(file))});
  t.mock.method(fs,'open',()=>assert.fail('unexpected write'));
  assert.equal((await planUpdate(root,outputs)).length,2);
  disk.set(shelf,'<html data-embernight-shelf="1">not a compiled page</html>');
  await assert.rejects(planUpdate(root,outputs),/保留原文件/);
  disk.set(shelf,html);
  disk.set(catalog,'{\n  "schema": 1,\n  "id": "a private file"\n}');
  await assert.rejects(planUpdate(root,outputs),/保留原文件/);
  disk.set(catalog,text);
  assert.deepEqual(await planUpdate(root,outputs),[]);
  const next=example();
  next.cards[0].title='new';next.id=listHash(next);
  const updates=[[catalog,json(next)],[shelf,compileShelf(source,next)]];
  assert.equal((await planUpdate(root,updates)).length,2);
  disk.set(shelf+'.next','belongs to another build');
  await assert.rejects(planUpdate(root,updates),/已有待写文件/);
  disk.delete(shelf+'.next');
  opened.length=0;
  for(const link of ['outputs',catalog]){
    links.add(link);
    await assert.rejects(planUpdate(root,updates),/Link or unexpected/);
    links.clear();
  }
  assert.deepEqual(opened,[]);
  disk.delete(catalog);disk.set(catalog.replace('json','JSON'),text);
  await assert.rejects(planUpdate(root,outputs),/case mismatch/);
  assert.throws(()=>verifyIndex(shelf,null,html),/缺失/);
  assert.throws(()=>verifyIndex(shelf,html+'old',html),/过期/);
  verifyIndex(shelf,html,html);
});
