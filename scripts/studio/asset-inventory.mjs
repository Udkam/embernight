// Offline, read-only index. Never load a scanned module, resolve a consumer
// against the filesystem, unpack a bundle or copy free-form metadata.
import {createHash} from 'node:crypto';
import {constants} from 'node:fs';
import fs from 'node:fs/promises';
import {join,parse,posix,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const archive='design-assets-archive';
const localFolders=new Set(['02-3d-sculta-sources','03-audio-stems-scores','05-textures','06-character-masters']);
const skip=/^(?:\.|__pycache__$|node_modules$|(?:private|secrets?|credentials?|passwords?|tokens?|user-data|本机|私密)(?:$|[-_. ]))/i;
const skipLocal=/^(?:docs?|releases?|cache|renders?|packages?|dist|outputs|work|archive|history|local|personal|appdata|keys|auth)$/i;
const localKinds=new Set(['model','source','image','motion','audio','music','archive']);
const utf8=(a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b));

function kind(path){
  if(path.startsWith('src/vendor/'))return 'vendor';
  const file=posix.basename(path).toLowerCase();
  const ext=posix.extname(file).slice(1);
  if(/^(glb|gltf|obj|fbx|dae|stl|ply|usd[ac]?|vox)$/.test(ext))return 'model';
  if(/^(png|webp|svg|jpe?g|avif|bmp|tiff?|tga|gif|hdr|exr|ktx2?)$/.test(ext))return 'image';
  if(/^(blend|sculta|psd|psb|xcf|kra|aseprite|ai|aup3|rpp|flp|als|sfz|sf2|mscz)$/.test(ext))return 'source';
  if(/^(bvh|c3d|anim|vmd|trc)$/.test(ext)||
     /^(hold-stride|spring-marten-phrases|spring-scroll-tern-samples)\.js$/.test(file))return 'motion';
  if(/^(mid|midi|musicxml)$/.test(ext)||file==='ink18_take.json')return 'music';
  if(/^(wav|flac|aiff?|mp3|opus|m4a|ogg|aac)$/.test(ext)){
    if(path.startsWith('src/assets/audio/')&&ext==='mp3')
      return /^(voices|ironwork|earmarks|estuary)\.mp3$/.test(file)?'audio':'music';
    const group=path.startsWith(archive+'/')?path.split('/').slice(2).join('/'):path;
    return /(?:^|[-/])(?:music|scores?|arrangements|stems|分轨)(?:[-/]|$)/i.test(group)?'music':'audio';
  }
  if(/^(mov|mp4|webm|avi)$/.test(ext))return 'archive';
  if(/^(js|cjs|mjs|ts|tsx|jsx|py|html?|css|wgsl|glsl|vert|frag|sh|ps1|bat|cmd)$/.test(ext))return 'code';
  if(/^(json|md|txt|yaml|yml|csv|tsv|toml|xml|license|sha256)$/.test(ext))return 'record';
  return 'other';
}

function glb(header,bytes){
  if(header.length<20||header.toString('ascii',0,4)!=='glTF'||header.readUInt32LE(4)!==2||
     header.readUInt32LE(8)!==bytes||header.readUInt32LE(16)!==0x4e4f534a)throw Error();
  const end=20+header.readUInt32LE(12);
  if(end>header.length)throw Error();
  const doc=JSON.parse(header.toString('utf8',20,end));
  let triangles=0;
  for(const mesh of doc.meshes??[])for(const p of mesh.primitives){
    const index=p.indices??p.attributes.POSITION;
    const count=doc.accessors[index].count;
    if(!Number.isSafeInteger(count)||count<0)throw Error();
    if((p.mode??4)===4)triangles+=Math.floor(count/3);
    else if(p.mode===5||p.mode===6)triangles+=Math.max(0,count-2);
  }
  // Count each mesh once, independently of the number of node instances.
  const animations=(doc.animations??[]).map(a=>typeof a.name==='string'&&!/[/\\:]/.test(a.name)?a.name:'');
  return {nodes:doc.nodes?.length??0,meshes:doc.meshes?.length??0,triangles,
    animations,skins:doc.skins?.length??0};
}

function dimensions(data,ext){
  if(ext==='.png'&&data.length>=24&&data.readUInt32BE()===0x89504e47&&data.toString('ascii',12,16)==='IHDR')
    return {width:data.readUInt32BE(16),height:data.readUInt32BE(20)};
  if(ext==='.svg'){
    const svg=data.toString('utf8').match(/<svg\b[^>]*>/i)?.[0]??'';
    const width=+svg.match(/\bwidth=["'](\d+)(?:px)?["']/i)?.[1];
    const height=+svg.match(/\bheight=["'](\d+)(?:px)?["']/i)?.[1];
    if(width&&height)return {width,height};
    const box=svg.match(/\bviewBox=["']([^'"]+)["']/)?.[1]?.trim().split(/[\s,]+/).map(Number);
    if(box?.[2]>0&&box[3]>0&&box.every(Number.isFinite))return {width:box[2],height:box[3]};
  }
  if((ext==='.jpg'||ext==='.jpeg')&&data.length>2&&data.readUInt16BE()===0xffd8){
    for(let i=2;i+8<data.length&&data[i]===255;){
      const marker=data[i+1],n=data.readUInt16BE(i+2);
      if(marker>=0xc0&&marker<=0xcf&&![0xc4,0xc8,0xcc].includes(marker))
        return {width:data.readUInt16BE(i+7),height:data.readUInt16BE(i+5)};
      if(n<2||marker===0xda)break;
      i+=2+n;
    }
  }
  return {};
}

// Only explicit paths in code are evidence. Never match a basename across
// folders, infer a run-time key, or execute a studio script to find its inputs.
function* literals(path,text){
  const ext=posix.extname(path);
  if(ext==='.html'||ext==='.htm'){
    for(const m of text.replace(/<!--[\s\S]*?-->/g,'').matchAll(/\b(?:src|href|poster)\s*=\s*(["'])([^"']+)\1/gi))yield m[2];
    return;
  }
  if(ext==='.css'){
    for(const m of text.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/(?:url\s*\(\s*|@import\s+)["']?([^"')\s]+)/gi))yield m[1];
    return;
  }
  if(ext==='.py'){
    const src=text.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''|#[^\n]*/g,'');
    for(const m of src.matchAll(/^\s*(?:from\s+\.?([\w]+)\s+import|import\s+([\w]+))/gm))yield (m[1]||m[2])+'.py';
    for(const m of src.matchAll(/\.with_name\(\s*['"]([^'"]+)['"]\s*\)\.read_/g))yield m[1];
    for(const m of src.matchAll(/\.parents\[\d+\]\s*\/\s*['"]((?:src|scripts)\/[^'"]+)['"]\s*\)*\.read_/g))yield m[1];
    // Blender scripts can locate a repository file one path component at a time.
    for(const m of src.matchAll(/Path\(__file__\)\.resolve\(\)\.parents\[2\]((?:\s*\/\s*['"][^'"\n]+['"])+)/g)){
      const lead=src.slice(0,m.index).split('\n').pop();
      const variable=lead.match(/^\s*(\w+)\s*=\s*$/)?.[1];
      if(/\.load\(\s*str\(\s*$/.test(lead)||variable&&src.includes(variable+'.read_'))
        yield [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map(x=>x[1]).join('/');
    }
    return;
  }
  if(!/^\.[cm]?[jt]sx?$/.test(ext))return;
  const tokens=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60/g;
  for(const m of text.matchAll(tokens)){
    if(m[0][0]==='/'||!m[0].includes('.'))continue;
    const name=m[0].slice(1,-1);
    if(name.includes('$'+'{')||name.includes('\\'))continue;
    const before=text.slice(Math.max(0,m.index-64),m.index);
    const after=text.slice(m.index+m[0].length,m.index+m[0].length+32);
    if(/\+\s*$/.test(before)||/^\s*(?:\+|\.concat\b)/.test(after))continue;
    if(/(?:\b(?:import|from)\s*|\b(?:URL|import|require|fetch|readFile(?:Sync)?)\s*\(\s*)$/.test(before)||
       path==='src/game/embedded.js'&&/:\s*$/.test(before))yield name;
  }
}

// Concert resolves one flat cue bank and the remaining banks under tide/.
// Follow the actual folder switch, bank calls and mix keys, never the set of
// files on disk. Keep the tables as provenance, distinct from byte readers.
const concert='src/game/concert.js',music='src/game/tide/music.js';
const program='src/game/ebb/program.js',forest='src/game/tide/forest-score.js';
const meter='scripts/studio/wood_mix_meter.mjs';
const audioSources=new Set([concert,music,program,forest,meter]);

function audioRefs(rows,sources,consumers){
  const loader=sources.get(concert)??'',score=sources.get(music)??'',tool=sources.get(meter)??'';
  const paths=new Map(rows.filter(r=>r.path.startsWith('src/assets/audio/')).map(r=>[r.path,r]));
  const imports=(from,to)=>consumers.get(to)?.has(from);
  const routed=loader.includes("folder=name==='voices'?'':'tide/'")&&
    loader.includes("newURL('../assets/audio/'+folder+name+'.mp3',import.meta.url)")&&
    loader.includes('this.pre.get(name)||bytes(name)');
  const played=routed&&imports(concert,music)&&loader.includes('wanted=parts[name]')&&
    loader.includes('list=Object.keys(wanted)')&&loader.includes('list.map((key)=>this.bank(key))');
  const keys=tool.match(/for\(constkeyof\[([^\]]+)\]\)/)?.[1]??'';
  const measured=imports(meter,music)&&tool.includes("newURL('../../src/assets/audio/tide/',import.meta.url)")&&
    tool.includes('Object.entries(parts[key])')&&tool.includes("root+name+'.mp3'");
  function use(name,reader,table){
    const dir=reader===concert&&name==='voices'?'':'tide/';
    const row=paths.get('src/assets/audio/'+dir+name+'.mp3');
    if(!row)return;
    if(!consumers.has(row.path))consumers.set(row.path,new Set());
    consumers.get(row.path).add(reader);
    row.meta.bank=name;
    if(table){
      const tables=row.meta.mixTables??=[];
      if(!tables.includes(table))tables.push(table);
    }
  }
  if(routed)for(const [,bank] of loader.matchAll(/this\.bank\('(\w+)'\)/g))use(bank,concert);

  function mix(table,key,body){
    for(const [,name] of body.matchAll(/[{,](\w+):(?=[.\w])/g)){
      if(played)use(name,concert,table);
      if(measured&&key&&keys.includes("'"+key+"'"))use(name,meter,table);
    }
  }
  const parts=score.match(/exportconstparts=(\{.*?\});/)?.[1]??'';
  for(const [,key,body] of parts.matchAll(/[{,](\w+):(\{[^{}]*\})/g))mix(music,key,body);
  if(parts.includes('...woodMixes')&&imports(music,forest)){
    const woods=sources.get(forest)?.match(/exportconstwoodMixes=Object\.freeze\((\{.*?\})\);/)?.[1]??'';
    for(const [,key,body] of woods.matchAll(/[{,](\w+):Object\.freeze\((\{[^{}]*\})\)/g))mix(forest,key,body);
  }
  if(!parts.includes('...suites')||!imports(music,program))return;
  const suite=sources.get(program)??'';
  for(const [,key,body] of suite.matchAll(/suites(?:\.(\w+)|\[\w+\])=(\{[^;]*?\});/g))mix(program,key,body);
  for(const [,key,body] of suite.matchAll(/Object\.assign\(suites(?:\.(\w+))?,(\{[^;]*?\})\);/g))mix(program,key,body);
  // The generic suite builder creates computed keys. Only combine literal
  // prefixes in its input table with suffixes actually used as mix keys.
  const voices=suite.match(/constvoices=(\[.*?\]);/)?.[1]??'';
  const builder=suite.match(/voices\.map\(\(\[key,.*?\]\)=>\{(.*?)return\{/)?.[1]??'';
  if(played)for(const [,id,suffix] of builder.matchAll(/(?:const|,)(\w+)=key\+'(\w+)'/g)){
    if(!builder.includes('['+id+']:'))continue;
    for(const [,prefix] of voices.matchAll(/\['(\w+)',/g))use(prefix+suffix,concert,program);
  }
}

async function folder(path){
  try{
    const stat=await fs.lstat(path);
    return !stat.isSymbolicLink()&&stat.isDirectory();
  }catch(error){
    if(error.code==='ENOENT')return false;
    throw error;
  }
}

// The offline catalogue validates optional master paths even on a checkout
// without the archive. Keep admission and traversal under the same rules.
export function archiveAsset(path){
  const [base,folder,...rest]=path.split('/');
  if(base!==archive||!localFolders.has(folder)||!rest.length)return false;
  if(rest.some(name=>!name||skip.test(name)||/[\\:]/.test(name)))return false;
  if(rest.slice(0,-1).some(name=>skipLocal.test(name)))return false;
  return localKinds.has(kind(path))||/\.(?:json|csv|tsv|sha256)$/i.test(path);
}

async function* paths(root,dir,local=false){
  const parent=join(root,dir);
  if(!await folder(parent))return;
  for(const entry of await fs.readdir(parent,{withFileTypes:true})){
    const name=entry.name;
    if(entry.isSymbolicLink()||skip.test(name)||/[\\:]/.test(name))continue;
    const path=dir+'/'+name;
    if(entry.isDirectory()){
      if(!local||!skipLocal.test(name))yield* paths(root,path,local);
    }else if(entry.isFile()){
      if(local&&!archiveAsset(path))continue;
      yield path;
    }
  }
}

// Keep the JSON of a GLB, not the binary mesh. Large PCM stems and editable
// masters, too, are hashed in bounded-size chunks.
async function inspect(root,path,consumers,buffer,sources){
  const hash=createHash('sha256'),ext=posix.extname(path).toLowerCase(),type=kind(path);
  const file=await fs.open(join(root,path),constants.O_RDONLY|(constants.O_NOFOLLOW??0));
  let bytes=0,header=Buffer.alloc(0);
  try{
    const stat=await file.stat();
    if(!stat.isFile())throw Error('Not a regular file: '+path);
    if(type==='code'||stat.size<=256*1024){
      header=await file.readFile();
      hash.update(header);
      bytes=header.length;
    }else{
      header=Buffer.allocUnsafe(type==='image'?65536:ext==='.glb'?20:0);
      while(bytes<stat.size){
        const {bytesRead}=await file.read(buffer,0,Math.min(buffer.length,stat.size-bytes));
        if(!bytesRead)break;
        const chunk=buffer.subarray(0,bytesRead);
        hash.update(chunk);
        if(bytes<header.length){
          chunk.copy(header,bytes);
          if(ext==='.glb'&&bytes<20&&bytes+bytesRead>=20){
            const needed=20+header.readUInt32LE(12);
            if(needed>stat.size)throw Error('Invalid GLB: '+path);
            const json=Buffer.allocUnsafe(needed);
            header.copy(json);
            chunk.copy(json,bytes);
            header=json;
          }
        }
        bytes+=bytesRead;
      }
    }
    const after=await file.stat();
    if(bytes!==stat.size||after.size!==stat.size||after.mtimeMs!==stat.mtimeMs)
      throw Error('File changed during inventory: '+path);
  }finally{await file.close()}
  let meta={};
  if(ext==='.glb'){
    try{meta=glb(header,bytes)}
    catch{throw Error('Invalid GLB: '+path)}
  }else if(type==='image')meta=dimensions(header,ext);
  const text=type==='code'?header.toString('utf8'):'';
  if(audioSources.has(path))
    sources.set(path,text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|\s/g,'').replaceAll('"',"'"));
  if(type==='code')for(const name of literals(path,text)){
    if(/^(?:\/|[a-z]+:)/i.test(name))continue;
    const spec=name.split(/[?#]/,1)[0];
    const target=/^(src|scripts\/studio)\//.test(spec)?posix.normalize(spec):posix.join(posix.dirname(path),spec);
    if(target===path)continue;
    if(!consumers.has(target))consumers.set(target,new Set());
    consumers.get(target).add(path);
  }
  return {path,bytes,sha256:hash.digest('hex'),kind:type,refs:[],meta};
}

export async function projectRoot(root){
  root=resolve(root instanceof URL?fileURLToPath(root):root);
  // Check intermediate components as well as the final directory. In
  // particular scripts/ itself might be a junction to an unrelated tree.
  let parent=parse(root).root;
  for(const name of relative(parent,root).split(sep)){
    parent=join(parent,name);
    if(/^(?:\.git|\.ssh|\.aws|private|secrets?)$/i.test(name)||!await folder(parent))
      throw Error('Inventory requires a real project directory');
  }
  return root;
}

export async function inventory(root,{local=false}={}){
  root=await projectRoot(root);
  const rows=[],consumers=new Map(),sources=new Map(),buffer=Buffer.allocUnsafe(512*1024);
  const dirs=['src'];
  if(await folder(join(root,'scripts')))dirs.push('scripts/studio');
  if(local&&await folder(join(root,archive)))for(const dir of localFolders)dirs.push(archive+'/'+dir);
  for(const dir of dirs)for await(const path of paths(root,dir,dir.startsWith(archive+'/')))
    rows.push(await inspect(root,path,consumers,buffer,sources));
  audioRefs(rows,sources,consumers);
  for(const row of rows){
    row.refs=Array.from(consumers.get(row.path)??[]).sort(utf8);
    row.meta.mixTables?.sort(utf8);
  }
  return rows.sort((a,b)=>utf8(a.path,b.path));
}
