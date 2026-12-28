#!/usr/bin/env node
// Offline catalogue. No original, registration or pinned hash is written here.
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import {inventory,archiveAsset,projectRoot} from './asset-inventory.mjs';

const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const zip='design-assets-archive/';
const studio='scripts/studio/';
const template=studio+'asset-shelf.html',versions=studio+'asset-versions.json';
const shelf='outputs/游戏资产库.html',catalog='outputs/游戏资产库.json';
const books=['ASSET-CREDITS.md','AGENTS.md','scripts/studio/README.md'];
const digest=data=>createHash('sha256').update(data).digest('hex');
const hashOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const err=detail=>{throw Error(detail)};
const fileName=p=>p.split('/').at(-1);
const folded=path=>path.normalize('NFC').toLowerCase();
const utf8=(a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b));
const kinds=new Set('model image audio music motion source code vendor record archive other'.split(' '));
// The registration is executable source. Reject a redirected registration
// before importing it, just as we do for the passive version list.
if(!await localFile(await projectRoot(ROOT),studio+'asset-register.mjs'))err('缺少专题登记表');
const {entries,leads,families}=await import('./asset-register.mjs');

export function repoPath(path){
 if(typeof path!=='string'||!path||/[\\:*?"<>|\x00-\x1f]/.test(path)||path.split('/').some(v=>
   !v||v.startsWith('.')||/[ .]$/.test(v)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(v)||
   /^(?:private|secrets?|credentials?|tokens?|user-data|本机|私密)$/i.test(v)))
   err('Invalid asset path '+path);
 return path;
}
const projectAsset=p=>p.startsWith('src/')||p.startsWith(studio);
function assetPath(path){
 if(!projectAsset(repoPath(path))&&!archiveAsset(path))err('Outside asset folders '+path);
 return path;
}
function preview(path){
 if(!/^(?:src|outputs|scripts\/studio|design-assets-archive)\//.test(repoPath(path))||
   !/\.(?:png|webp|gif|jpe?g|svg|avif|mp4|webm|mov|wav|mp3|ogg|flac|html?)$/i.test(path)||
   folded(path)===folded(shelf)||path.startsWith(zip)&&!archiveAsset(path))
   err('Invalid preview path '+path);
}

// The inventory has already checked the root. Inspect every subsequent
// component before descending, including the spelling on case-insensitive disks.
async function localFile(root,path,dir=false){
 const names=repoPath(path).split('/');
 let file=resolve(root),info;
 for(const [i,name] of names.entries()){
   const candidates=(await fs.readdir(file)).filter(n=>folded(n)===folded(name));
   if(!candidates.length)return null;
   if(candidates.length!==1||candidates[0]!==name)err('Path case mismatch '+path);
   file=join(file,name);
   info=await fs.lstat(file);
   const directory=i<names.length-1||dir;
   if(info.isSymbolicLink()||!(directory?info.isDirectory():info.isFile()))
     err('Link or unexpected file type '+path);
 }
 return info;
}
async function stamp(file,info){
 const hash=createHash('sha256');
 const handle=await fs.open(file,'r');
 try{
   for await(const data of handle.createReadStream({autoClose:false}))hash.update(data);
   const after=await handle.stat();
   if(['dev','ino','size','mtimeMs'].some(k=>info[k]!==after[k]))err('制作依据已变动，请重新核对');
   return hash.digest('hex');
 }finally{await handle.close()}
}

// Parsing a flat path -> hash map using JSON.parse alone would silently
// discard an earlier, conflicting pin with exactly the same decoded key.
export function parseVersions(text){
 const locks=JSON.parse(text.replace(/^\uFEFF/,''));
 if(!locks||typeof locks!=='object'||Array.isArray(locks)||Object.values(locks).some(v=>!hashOK(v)))
   err('Invalid version list');
 if(Object.keys(locks).length!==(text.match(/"(?:\\.|[^"\\])*"\s*:/g)||[]).length)
   err('Duplicate version key');
 return locks;
}
const needsPin=row=>row.path.startsWith('src/')&&['model','image','audio','music'].includes(row.kind)&&!row.path.endsWith('.svg')||
 row.path.startsWith(zip+'06-character-masters/');
function area(row){
 const p=fileName(row.path),k=row.kind;
 if(k==='motion'||/marten-(?:stride|grip|basis|sword|lamp|forms|performance|tail|interact)|marten-motion/.test(p))return ['motion','04'];
 if(k==='music'||k==='audio'||/audio|foley|score|concert|listen|chord|violin|music|sound|pulse-voice/.test(p))return ['audio','05'];
 if(k==='model'||/marten|boss|pruner|scribe-model|portrait|hero|pilgrim|rig\.js|motion|actor|character|keeper|^tern_/.test(p))
   return ['actor','03'];
 if(/vfx|vapor|fx-|spark|clash|flash|blade-ink|cut-trace|dew-water|wet-brush|ripple|trail|effect/.test(p))
   return ['effect','05'];
 if(/camera|lens|rear\.js|viewpoint|theatre|horizon|sky|frustum|frame|profil|benchmark/.test(p))return ['camera','06'];
 if(k==='image'||/ground|shale|light|floor|surface|terrain|landmark|landscape|scenery|bough|texture|cloth|garden-slate|water|^spring-scroll-paper-/.test(p))
   return ['land','02'];
 if(/road|scene|walk|entry|passage|task|gate|quest|event|story|chart|book|sequel|letter|talk|caption|dialog|script|route|place|bridge|steps|island|voyage|wick|^spring-scroll-/.test(p))
   return ['story','01'];
 if(k==='source'||row.path.startsWith(studio))return ['studio','03'];
 return ['system','core'];
}
function checkDigest(item){
 if(!hashOK(item.sha256)||!Number.isSafeInteger(item.bytes)||item.bytes<0)
   err('Bad hash or size '+item.path);
}

export function inspectLibrary(rows,register,locked,{local=false}={}){
 const ids=new Set(),byPath=new Map(),spelling=new Map(),problems=[],unavailable=[];
 const hashes=new Map(),owners=new Map(),links=new Map();
 function exact(path){
   let prefix='';
   for(const part of repoPath(path).split('/')){
     prefix=prefix?prefix+'/'+part:part;
     const key=folded(prefix),old=spelling.get(key);
     if(old&&old!==prefix)err('Path case mismatch '+prefix+' / '+old);
     spelling.set(key,prefix);
   }
   return path;
 }
 for(const item of rows){
   const k=assetPath(exact(item.path));
   if(byPath.has(k))err('Duplicate path '+k);
   if(!local&&k.startsWith(zip))err('Local master in source-only index '+k);
   if(!kinds.has(item.kind)||!Array.isArray(item.refs))err('Bad asset record '+k);
   checkDigest(item);
   byPath.set(k,item);
   if(needsPin(item)&&!Object.hasOwn(locked,k))problems.push('未登记版本 '+k);
   if(!hashes.has(item.sha256))hashes.set(item.sha256,{count:0,bytes:item.bytes});
   const identity=hashes.get(item.sha256);
   if(identity.bytes!==item.bytes)err('Inconsistent size for the same hash '+k);
   identity.count++;
 }
 for(const item of rows){
   const refs=new Set();
   for(const ref of item.refs){
     assetPath(exact(ref));
     if(ref===item.path||refs.has(ref)||!byPath.has(ref))err('Invalid consumer '+item.path+' / '+ref);
     refs.add(ref);
   }
 }
 for(const [key,value] of Object.entries(locked)){
   assetPath(exact(key));
   if(!hashOK(value)||key===versions)err('Invalid version '+key);
   if(byPath.has(key)){
     if(byPath.get(key).sha256!==value)problems.push('版本不符 '+key);
   }else if(!key.startsWith(zip)||local)problems.push('缺少已登记文件 '+key);
 }
 for(const entry of register){
   const {id,owner,group,parts,masters=[]}=entry;
   if(typeof id!=='string'||!/^[a-z]+[.][a-z0-9-]+$/.test(id)||ids.has(id))err('Invalid or duplicate ID '+id);
   ids.add(id);
   if(typeof owner!=='string'||typeof group!=='string'||!Object.hasOwn(leads,owner)||!Object.hasOwn(families,group)||
      !Array.isArray(parts)||!parts.length||
      !Array.isArray(masters))err('Invalid owner, family or paths '+id);
   for(const key of ['tests','proofs','places','keywords'])
     if(entry[key]!=null&&!Array.isArray(entry[key]))err('Expected list '+id+' / '+key);
   const text=s=>typeof s==='string'&&s.trim().length>0;
   const places=entry.places??[],names=entry.tests??[];
   if(places.some(p=>!text(p.id)||!text(p.name))||new Set(places.map(p=>p.id)).size!==places.length)
     err('Invalid place '+id);
   if(entry.keywords?.some(s=>!text(s)))err('Invalid keyword '+id);
   for(const p of parts)if(!projectAsset(exact(p)))err('Invalid production path '+p);
   for(const p of masters)if(!archiveAsset(exact(p)))err('Invalid master '+p);
   for(const p of [...parts,...masters]){
     if(!byPath.has(p)){
       if(!local&&p.startsWith(zip)){
         unavailable.push(p);
         if(needsPin({path:p})&&!Object.hasOwn(locked,p))problems.push('未登记版本 '+p);
       }else problems.push(id+' · 路径失效 '+p);
     }
     if(!links.has(p))links.set(p,[]);
     if(links.get(p).includes(id))err(id+' duplicate '+p);
     links.get(p).push(id);
     // Shared dependencies may be listed on many cards. Only the primary
     // entry point and the editable originals have one explicit maintainer.
     if(parts[0]===p||masters.includes(p)){
       if(owners.has(p))err('More than one maintainer '+p);
       owners.set(p,[group,owner]);
     }
   }
   if(entry.art!=null)preview(exact(entry.art));
   for(const proof of entry.proofs??[]){
     preview(exact(proof.path));
     if(proof.second!=null&&!(Number.isFinite(proof.second)&&proof.second>=0))err('Bad cue '+id);
   }
   if(new Set(names).size!==names.length||names.some(name=>!text(name)||!/^[a-z0-9-]+$/.test(name)))
     err('Bad or duplicate test '+id);
 }
 const files=rows.map(row=>{
   const [group,owner]=owners.get(row.path)||area(row);
   const place=row.path.startsWith(zip)?'master':row.path.startsWith(studio)?'studio':'game';
   const status=locked[row.path]===row.sha256?'pinned':place==='master'?'archive':'indexed';
   const aliases=hashes.get(row.sha256).count;
   return {...row,group,owner,routed:!owners.has(row.path),place,status,links:links.get(row.path)||[],aliases};
 });
 return {files,problems,unavailable};
}
export async function collect(root=ROOT,{local=false}={}){
 root=resolve(root);
 const rows=await inventory(root,{local});
 if(!await localFile(root,versions))err('缺少版本表 '+versions);
 const text=await fs.readFile(join(root,versions),'utf8');
 if(rows.find(r=>r.path===versions)?.sha256!==digest(text))err('请在版本表稳定后重新清点');
 const locked=parseVersions(text);
 const stats=inspectLibrary(rows,entries,locked,{local});
 const {files,problems}=stats,proofs=new Map(),has=new Map(files.map(f=>[f.path,f]));
 const check=async name=>{
   if(has.has(name))return has.get(name);
   if(!proofs.has(name)){
     const info=await localFile(root,name);
     const value=info&&{path:name,bytes:info.size,sha256:await stamp(join(root,name),info)};
     proofs.set(name,value);
   }
   return proofs.get(name);
 };
 for(const path of books)if(!await check(path))problems.push('未找到制作依据 '+path);
 const cards=[];
 for(const g of entries){
   const tests=[];
   for(const name of g.tests||[]){
     const path='tests/'+name+'.test.mjs';
     if(await check(path))tests.push(path);else problems.push('未找到专项 '+path);
   }
   const live=[],missing=[];
   let art;
   if(local){
     if(g.art){
       if(await check(g.art))art=g.art;else missing.push(g.art);
     }
     for(const proof of g.proofs||[]){
       if(await check(proof.path))live.push(proof);else missing.push(proof.path);
     }
   }
   const masters=g.masters?.filter(path=>has.has(path))||[];
   const rev=digest(JSON.stringify([...g.parts,...masters].map(k=>[k,has.get(k)?.sha256])));
   cards.push({...g,tests,masters,proofs:live,art,revision:rev,missing});
 }
 const material=[...proofs.values()].filter(Boolean);
 const report={schema:1,id:'',leads,families,cards,files,material,books,problems,
    stats:totals(files,cards,local)};
 report.id=listHash(report);
 return report;
}

function totals(files,cards,local){
 const unique=new Map(files.map(x=>[x.sha256,x.bytes]));
 const sum=list=>list.reduce((a,b)=>a+b,0);
 return {count:files.length,bytes:sum(files.map(f=>f.bytes)),pinned:files.filter(f=>f.status==='pinned').length,
   unique:unique.size,uniqueBytes:sum([...unique.values()]),local,missingProofs:new Set(cards.flatMap(c=>c.missing)).size};
}

// CSS or a viewer-only change still invalidates the compiled page, but does
// not version the collection again. The full template hash remains on file.
export function listHash({files,cards,material,leads,families,books}){
 const listed=files.map(f=>f.path===template?{...f,bytes:null,sha256:null}:f);
 return digest(JSON.stringify({files:listed,cards,material,leads,families,books}));
}

function fileMap(report){
 const map=new Map(),seen=new Set();
 for(const row of [...report.files,...report.material]){
   const path=repoPath(row.path),key=folded(path);
   checkDigest(row);
   if(seen.has(key))err('Duplicate path '+path);
   seen.add(key);
   map.set(path,row);
 }
 return map;
}

// Retain files and optional evidence as separate records at their real paths.
// A move is both an addition and a missing path, with a matching-content hint.
export function diffLibrary(previous,current){
 const before=fileMap(previous),now=fileMap(current);
 const added=[],changed=[],missing=[],aliases=[],hashes=new Map();
 for(const row of [...before.values(),...now.values()]){
   if(!hashes.has(row.sha256))hashes.set(row.sha256,new Set());
   hashes.get(row.sha256).add(row.path);
 }
 for(const [path,row] of now){
   const last=before.get(path);
   if(!last)added.push(path);
   else if(last.sha256!==row.sha256||last.bytes!==row.bytes)changed.push(path);
   else continue;
   const others=[...hashes.get(row.sha256)].filter(p=>p!==path).sort(utf8);
   if(others.length)aliases.push({path,others});
 }
 for(const p of before.keys())if(!now.has(p))missing.push(p);
 return {added:added.sort(utf8),changed:changed.sort(utf8),missing:missing.sort(utf8),
   aliases:aliases.sort((a,b)=>utf8(a.path,b.path))};
}

const slot='<!--asset-data-->';
const tag='<script type="application/json" id="register">';
const jsonText=value=>JSON.stringify(value,null,2)+'\n';
export const embeddedJSON=data=>JSON.stringify(data).replace(/[<>&\u2028\u2029]/g,
 c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));

// Check the template bytes originating from this same scan. A partial update
// between scanning and compiling must not yield an internally stale shelf.
export function compileShelf(source,report){
 const recorded=report.files.find(f=>f.path===template);
 if(!recorded||recorded.sha256!==digest(source)||recorded.bytes!==Buffer.byteLength(source))
   err('模板与目录记录不一致 '+template);
 if(!source.includes('data-embernight-shelf="1"')||source.split(slot).length!==2||
   source.split(tag).length!==2||!source.includes(tag+slot+'</script>'))err('Expected one asset data slot');
 return source.replace(slot,()=>embeddedJSON(report));
}

// A marker, extension, or JSON prefix does not make a file ours. Check the
// complete previous payload, its hash, and, for HTML, its original template.
export function readIndex(path,raw){
 try{
   const html=path===shelf;
   if(!html&&path!==catalog)err('Unexpected output');
   const start=raw.indexOf(tag)+tag.length,end=raw.indexOf('</script>',start);
   const data=JSON.parse(html?raw.slice(start,end):raw);
   const {files,cards,material,leads,families,stats}=data;
   if(Object.keys(data).join(',')!=='schema,id,leads,families,cards,files,material,books,problems,stats'||
      data.schema!==1||!stats.local||!Array.isArray(data.problems)||data.problems.length||
      !files.some(f=>f.path===template)||!files.some(f=>f.path===versions)||
      JSON.stringify(totals(files,cards,true))!==JSON.stringify(stats))err('Invalid report');
   fileMap(data);
   for(const f of files)assetPath(f.path);
   for(const f of material)
     if(!books.includes(f.path)&&!/^tests\/[a-z0-9-]+\.test\.mjs$/.test(f.path))preview(f.path);
   // Accept the first schema-1 build, whose digest included the viewer.
   const legacy=digest(JSON.stringify({files,cards,material,leads,families}));
   if(data.id!==listHash(data)&&data.id!==legacy)err('Invalid list hash');
   const expected=html?compileShelf(raw.slice(0,start)+slot+raw.slice(end),data):jsonText(data);
   if(raw!==expected)err('Modified index');
   return data;
 }catch{err('索引内容或摘要不符，保留原文件 '+path)}
}

async function readOutput(root,path){
 const file=await localFile(root,path);
 if(!file)return null;
 if(file.nlink>1)err('Refusing linked output '+path);
 return fs.readFile(join(root,path),'utf8');
}

// Preflight both targets before creating anything, then stage both files
// exclusively before the first rename. Never remove someone else's .next.
export async function planUpdate(root,outputs){
 root=await projectRoot(root);
 const pending=[];
 for(const [path,text] of outputs){
   if(path!==catalog&&path!==shelf)err('Unexpected output '+path);
   const old=await readOutput(root,path);
   if(old===text)continue;
   if(old!==null)readIndex(path,old);
   const tmp=path+'.next';
   if(await localFile(root,tmp))err('已有待写文件 '+tmp);
   pending.push({path,text,old,tmp});
 }
 return pending;
}
async function publish(root,outputs){
 const pending=await planUpdate(root,outputs),staged=new Map(),applied=[];
 if(!pending.length)return;
 if(!await localFile(root,'outputs',true))await fs.mkdir(join(root,'outputs'));
 const stage=async(tmp,text)=>{
   const handle=await fs.open(join(root,tmp),'wx');
   try{
     staged.set(tmp,await handle.stat());
     await handle.writeFile(text,'utf8');
   }finally{await handle.close()}
 };
 try{
   for(const {tmp,text} of pending)await stage(tmp,text);
   for(const {path,tmp,text,old} of pending){
     if(await readOutput(root,path)!==old)err('索引已被其他人修改 '+path);
     if(await readOutput(root,tmp)!==text)err('待写文件已变动 '+tmp);
   }
   for(const file of pending){
     await fs.rename(join(root,file.tmp),join(root,file.path));
     staged.delete(file.tmp);
     applied.push(file);
   }
 }catch(error){
   // A viewer may lock the second target on Windows. Roll back only our
   // own completed replacements, never a later edit or an unrelated file.
   for(const {path,tmp,text,old} of applied){
     if(await readOutput(root,path)!==text)continue;
     if(old===null)await fs.unlink(join(root,path));
     else{
       await stage(tmp,old);
       if(await readOutput(root,path)!==text)continue;
       await fs.rename(join(root,tmp),join(root,path));
       staged.delete(tmp);
     }
   }
   throw error;
 }finally{
   for(const [tmp,before] of staged){
     const stat=await localFile(root,tmp);
     if(stat&&stat.dev===before.dev&&stat.ino===before.ino)await fs.unlink(join(root,tmp));
   }
 }
}

export function verifyIndex(path,existing,expected){
 if(existing===null)err('本地资产索引缺失，请运行 npm run assets 生成 '+path);
 if(existing!==expected)err('本地资产索引已过期，请运行 npm run assets 刷新 '+path);
}

async function differences(root,report){
 const prior=await readOutput(root,catalog);
 if(prior===null)err('缺少上版资产索引 '+catalog);
 const previous=readIndex(catalog,prior),diff=diffLibrary(previous,report);
 console.log('版本',previous.id.slice(0,12),'→',report.id.slice(0,12));
 for(const [key,label] of [['added','新增'],['changed','变动'],['missing','失联'],['aliases','同件异路径']]){
   console.log(label,diff[key].length);
   for(const item of diff[key])console.log(' ',key==='aliases'?item.path+' ↔ '+item.others.join(' · '):item);
 }
}

export async function libraryCommand(args,root=ROOT){
 const opts=new Set(['--check','--verify','--build','--diff']);
 if(args.length>1||args.length===1&&!opts.has(args[0]))err('asset-library.mjs [--check|--build|--verify|--diff]');
 const [action='--build']=args;
 const report=await collect(root,{local:action!=='--check'});
 const {stats,problems}=report;
 // The discrepancy list is most useful while pins are still under review.
 if(action==='--diff')await differences(root,report);
 if(problems.length)err(problems.join('\n'));
 if(action==='--build'||action==='--verify'){
   if(!await localFile(root,template))err('缺少资产库模板 '+template);
   const html=compileShelf(await fs.readFile(join(root,template),'utf8'),report);
   const outputs=[[catalog,jsonText(report)],[shelf,html]];
   if(action==='--build')await publish(root,outputs);
   for(const [path,text] of outputs)verifyIndex(path,await readOutput(root,path),text);
 }
 console.log(action,report.id.slice(0,12),report.cards.length+' 组',stats.count+' 项',stats.pinned+' 个固定版本',
    stats.unique+' 份不同内容',stats.bytes+' 字节',stats.missingProofs+' 个可选预览缺失');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)
 libraryCommand(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
