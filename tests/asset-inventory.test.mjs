import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {relative,sep} from 'node:path';
import {inventory} from '../scripts/studio/asset-inventory.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

// A virtual directory listing lets us include broken links and Windows
// junctions in a test without creating links or touching anyone's archive.
function project(t,files,links=[]){
  const names=[...Object.keys(files),...links];
  const path=p=>relative(root,p).split(sep).join('/');
  const seen=[],opened=[];
  const entry=name=>({
    name:name.split('/').pop(),
    isSymbolicLink:()=>links.includes(name),
    isDirectory:()=>!name||name.startsWith('..')||names.some(p=>p.startsWith(name+'/')),
    isFile:()=>Object.hasOwn(files,name)
  });
  t.mock.method(fs,'lstat',async p=>entry(path(p)));
  t.mock.method(fs,'readdir',async p=>{
    const dir=path(p);
    seen.push(dir);
    const children=names.filter(n=>n.startsWith(dir+'/')).map(n=>n.slice(dir.length+1).split('/')[0]);
    return [...new Set(children)].map(n=>entry(dir+'/'+n));
  });
  t.mock.method(fs,'open',async p=>{
    const key=path(p),data=Buffer.from(files[key]);
    opened.push(key);
    let at=0;
    return {
      stat:async()=>({size:data.length,isFile:()=>true}),
      readFile:async()=>data,
      read:async(buf,start,len)=>{
        const bytesRead=data.copy(buf,start,at,at+len);
        at+=bytesRead;
        return {bytesRead};
      },
      close:async()=>{}
    };
  });
  return {seen,opened};
}

function model(){
  // Two instances, one mesh with an indexed triangle list, a non-indexed
  // strip, a fan and a line. The JSON crosses a streaming read boundary.
  const text=Buffer.from(JSON.stringify({
    asset:{version:'2.0'},nodes:[{mesh:0},{mesh:0}],skins:[{}],
    accessors:[{count:12},{count:6}],meshes:[{primitives:[
      {indices:1,attributes:{POSITION:0}},{attributes:{POSITION:0},mode:5},
      {indices:1,mode:6},{indices:1,mode:1}
    ]}],animations:[{name:'落笔'},{}]
  }),'utf8');
  const data=Buffer.alloc(20+600000,32);
  data.write('glTF');
  for(const [index,n] of [2,data.length,data.length-20,0x4e4f534a].entries())data.writeUInt32LE(n,4+index*4);
  text.copy(data,20);
  return data;
}

test('only approved project inputs; local masters are opt-in and links remain unopened',async t=>{
  const archive='design-assets-archive/',master=archive+'06-character-masters/';
  const files={
    'src/game/a.js':'', 'src/vendor/render.js':'', 'src/game/.git/HEAD':'',
    'src/private/key.json':'', 'src/alias/image.png':'','src/alias.js':'',
    'scripts/studio/record.py':'', 'scripts/build.mjs':'', 'scripts/studio/__pycache__/a.pyc':'',
    'tests/entry.mjs':'','work/debug.png':'','outputs/final.glb':'',
    [archive+'01-docs-early/reference.png']:'',[archive+'04-milestone-packages/game.glb']:'',
    [archive+'03-audio-stems-scores/stems/一.wav']:'',[archive+'03-audio-stems-scores/a.npy']:'',
    [master+'母版.blend']:'',[master+'角色.source.glb']:model(),[master+'角色.png']:'',
    [master+'旧包.zip']:'',[master+'docs/旧图.png']:'',[master+'private/private.png']:'',
    [master+'草稿.blend1']:'',[master+'license.md']:''
  };
  const {seen,opened}=project(t,files,['src/alias','src/alias.js']);
  const rows=await inventory(root);
  assert.deepEqual(rows.map(r=>[r.path,r.kind]),[
    ['scripts/studio/record.py','code'],['src/game/a.js','code'],['src/vendor/render.js','vendor']
  ]);
  assert.ok(!seen.some(x=>x.startsWith(archive)));
  opened.length=0;
  const local=await inventory(root,{local:true});
  assert.deepEqual(local.slice(0,4).map(r=>[r.path,r.kind]),[
    [archive+'03-audio-stems-scores/stems/一.wav','music'],
    [master+'母版.blend','source'],[master+'角色.png','image'],[master+'角色.source.glb','model']
  ]);
  assert.deepEqual(local.slice(4),rows);
  assert.deepEqual(new Set(opened),new Set(local.map(r=>r.path)));
  assert.ok(!seen.some(d=>/private|\.git|docs|alias|__pycache__/.test(d)));
  const row=local[3];
  assert.equal(row.sha256,digest(files[row.path]));
  assert.equal(row.bytes,files[row.path].length);
  assert.deepEqual(row.meta,{nodes:2,meshes:1,triangles:16,animations:['落笔',''],skins:1});
});

test('a junction at scripts/ or the archive root cannot redirect the walk',async t=>{
  const {seen}=project(t,{'scripts/studio/x.py':'','design-assets-archive/05-textures/x.png':''},
    ['scripts','design-assets-archive']);
  assert.deepEqual(await inventory(root,{local:true}),[]);
  assert.deepEqual(seen,[]);
});

test('literal consumers only, ordered by UTF-8 bytes; no comments, fragments, dynamic paths or duplicates',async t=>{
  project(t,{
    'src/𐀀.js':"import './图.js';import './图.js'",
    'src/图.js':"export * from './code.js'; fetch('./图.png?version=1')",
    'src/頁.js':"import('./图.js'); new URL('./图.png#x',import.meta.url)",
    'src/code.js':"// import './假.js'\n/* import './假.js' */\nfetch('./假.js'+key); import(\x60./\x24{key}.js\x60)",
    'src/index.html':"<!-- <img src='./假.js'> --><script src='./code.js'></script>",
    'src/style.css':"a{background:url('./图.png')}/* url('./假.js') */",
    'src/假.js':'','src/图.png':'','src/other/图.png':'',
    'scripts/studio/shape.py':"Path(__file__).with_name('mesh.obj').read_text(encoding='utf-8')",
    'scripts/studio/mesh.obj':''
  });
  const rows=await inventory(root);
  const refs=p=>rows.find(r=>r.path===p).refs;
  assert.deepEqual(refs('src/图.js'),['src/頁.js','src/𐀀.js']);
  assert.deepEqual(refs('src/图.png'),['src/style.css','src/图.js','src/頁.js']);
  assert.deepEqual(refs('src/code.js'),['src/index.html','src/图.js']);
  assert.deepEqual(refs('scripts/studio/mesh.obj'),['scripts/studio/shape.py']);
  assert.deepEqual(refs('src/假.js'),[]);
  assert.deepEqual(refs('src/other/图.png'),[]);
  assert.deepEqual(rows.map(r=>r.path),rows.map(r=>Buffer.from(r.path)).sort(Buffer.compare).map(x=>x.toString('utf8')));
});

test('audio paths require the loader, the correct folder and a consumed key',async t=>{
  const loader='src/game/concert.js',table='src/game/tide/music.js',builder='src/game/ebb/program.js';
  const base='src/assets/audio/',files={
    [loader]:"import {parts} from './tide/music.js';\n"+
      "const folder = name === 'voices' ? '' : 'tide/'; new URL('../assets/audio/'+folder+name+'.mp3',import.meta.url);\n"+
      "this.pre.get(name)||bytes(name); this.bank('voices'); // this.bank('comment')\n"+
      "const wanted=parts[name]; const list=Object.keys(wanted); list.map((key)=>this.bank(key));",
    [table]:"import {suites} from '../ebb/program.js'; export const parts={scene:{bell:1},...suites};",
    [builder]:"const voices=[['test','title']]; export const suites={}; voices.map(([key,title])=>{"+
      "const stem=key+'Stem',unused=key+'Other';suites[key]={[stem]:1};return {title};});",
    [base+'voices.mp3']:'',[base+'tide/voices.mp3']:'',[base+'bell.mp3']:'',[base+'tide/bell.mp3']:'',
    [base+'tide/testStem.mp3']:'',[base+'tide/testOther.mp3']:'',[base+'tide/comment.mp3']:''
  };
  project(t,files);
  const rows=await inventory(root);
  const audio=rows.filter(x=>x.path.endsWith('.mp3')&&x.refs.length);
  assert.deepEqual(audio.map(x=>x.path.slice(base.length)),['tide/bell.mp3','tide/testStem.mp3','voices.mp3']);
  for(const item of audio)assert.deepEqual(item.refs,[loader]);
  assert.deepEqual(audio.map(x=>x.meta.mixTables),[[table],[builder],undefined]);
  files[loader]=files[loader].replace("'tide/'","'other/'");
  assert.ok((await inventory(root)).every(x=>!x.path.endsWith('.mp3')||!x.refs.length));
});

test('malformed GLB metadata cannot be mistaken for an empty model or leak source data',async t=>{
  project(t,{'src/broken.glb':'untrusted bytes'});
  await assert.rejects(inventory(root),{message:'Invalid GLB: src/broken.glb'});
});

test('live runtime models, artwork and procedural scripts retain concrete consumers',async()=>{
  const rows=await inventory(new URL('../',import.meta.url));
  const byPath=new Map(rows.map(r=>[r.path,r]));
  assert.equal(byPath.size,rows.length);
  for(const row of rows){
    assert.match(row.path,/^(src|scripts\/studio)\//);
    assert.doesNotMatch(row.path,/\\|(?:^|\/)\.\.?\//);
    assert.match(row.sha256,/^[0-9a-f]{64}$/);
    for(const ref of row.refs)assert.ok(byPath.has(ref)&&ref!==row.path);
  }
  const bird=byPath.get('src/game/ebb/spring-scroll-tern.glb');
  assert.ok(bird.meta.triangles>0&&bird.meta.nodes>0&&bird.meta.meshes>0&&bird.meta.skins>0);
  assert.ok(bird.meta.animations.includes('ReedLift'));
  assert.ok(bird.refs.includes('src/game/embedded.js'));
  assert.ok(bird.refs.includes('scripts/studio/tern_projection.mjs'));
  assert.equal(bird.sha256,digest(await fs.readFile(new URL('../'+bird.path,import.meta.url))));
  const portrait=byPath.get('src/game/ebb/carrier-albedo.png');
  assert.ok(portrait.meta.width>0&&portrait.meta.height>0);
  assert.ok(portrait.refs.includes('scripts/studio/seed_keeper.py'));
  assert.ok(byPath.get('src/game/main.js').refs.includes('src/index.html'));
  assert.ok(byPath.get('scripts/studio/stoneware.sculta').refs.includes('scripts/studio/pottery.py'));
  const track=file=>byPath.get('src/assets/audio/'+file+'.mp3');
  for(const file of ['voices','tide/estuary','tide/paperQuill','tide/cogBank','tide/filmLetter'])
    assert.ok(track(file).refs.includes('src/game/concert.js'),file);
  assert.ok(track('tide/fordOars').refs.includes('scripts/studio/wood_mix_meter.mjs'));
  assert.ok(!track('tide/fordFlood').refs.includes('scripts/studio/wood_mix_meter.mjs'));
  assert.ok(!track('dawn').refs.includes('src/game/concert.js'));
});
