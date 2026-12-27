// Explicit files only. Read test sources as text so listing never loads the game.
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const root=fileURLToPath(new URL('../../',import.meta.url));
const pathOf=file=>relative(root,resolve(root,file.replaceAll('\\','/'))).replaceAll('\\','/');
const usage='用法  node scripts/studio/spring-check.mjs [--run] <仓库相对路径或绝对路径> ...\n'+
  '默认仅列出春版专项。--run 合并执行一次。遇到未覆盖的运行时文件时，请交由主线完整验证。';

// Tests often mount a parent instead of importing each leaf. Include the
// shared contracts here, without following the entire garden/stage import tree.
// Names omit tests/spring- and .test.mjs. A trailing * includes child suites.
const groups=[
  [/^scroll-(land|terrain|foot|uplands|relief)\b/,'scroll-land* scroll-terrain scroll-uplands scroll-paper-strata scroll-sky-gorge camera-composition'],
  [/^scroll-(paper|sheet|wash|folds)\b/,'scroll-paper* scroll-bridge'],
  [/^scroll-(boom|view)\b|^lens$/,'camera-composition lens scroll-sky-gorge'],
  [/^scroll-sky\b/,'scroll-sky*'],
  [/^scroll-(tern|flight|launch)\b/,'scroll-tern scroll-land-crags scroll-land-crease scroll-land-massif scroll-sky-heron scroll-wake-flight scroll-wake-swifts camera-composition'],
  [/^scroll-(wake|pass-audio)\b/,'scroll-wake*'],
  [/^scroll-(pass|space|path|chart|compass|chapter|sign|bypass)$/,'scroll-pass scroll-space scroll-relay scroll-bypass scroll-sign scroll-chapter'],
  [/^scroll-boat\b/,'scroll-boat scroll-sign'],
  [/^marten-(lamp|interact)\b/,'marten-lamp marten-interact scroll-wake-offer'],
  [/^marten-fx\b/,'marten-fx*'],
  // The shared rig fixtures construct the GLB URL from its short name.
  [/^(marten|rig)$/,'marten* hold-shoulders foley-bones gesture hook-combat performance pruner-combat rig scroll-sign scroll-wall-pose'],
  [/^marten\b/,'marten'],
  [/^light$/,'map-stage rig marten aurora* horizon'],
  [/^pruner\b/,'pruner*'],
  [/^(seal|nail-seal)\b/,'seal-acting nail-seal'],
  [/^scribe\b/,'scribe-acting scribe-model'],
  [/^critters\b/,'critters'],
  [/^(foley|boss-foley)\b/,'foley* boss-foley'],
  [/^(clash|dash|vfx|peal|current)\b/,'vfx* follow-vfx'],
  [/^(field|fields|paths|atlas)\b/,'map* atlas-route'],
  [/^(eaves|letterhouse|letter-frame)\b/,'letterhouse story-post'],
  [/^(dyeworks|inkyard|headworks|landmarks|reeds|windfield)\b/,'$1*'],
  [/^(aurora|water|wetstone)\b/,'aurora* caustic'],
  [/^(duel|press|brush-sight|paper-ink)\b/,'duel* paper-sight press-trial'],
  [/^(hook-bank|ink-bridge|ink-sluice|landing-ink|dawn-span|keepsake)\b/,'map-ink-route story*'],
];

function main(){
  const {positionals,values}=parseArgs({allowPositionals:true,
    options:{run:{type:'boolean'},help:{type:'boolean',short:'h'}}});
  if(values.help){console.log(usage);return 0;}
  if(!positionals.length){console.error(usage);return 2;}
  const tests=readdirSync(resolve(root,'tests')).filter(n=>/^spring-.*\.test\.mjs$/.test(n))
    .sort().map(n=>'tests/'+n);
  const changes=new Set(positionals.map(pathOf)),covered=new Set(),selected=new Set();
  // Include direct imports, helper modules, and literal asset paths such as
  // the GLB URLs used by the skin and camera tests.
  for(const test of tests){
    const code=readFileSync(resolve(root,test),'utf8');
    const refs=new Set([test]);
    for(const [,ref] of code.matchAll(/['"](\.\.?\/[^'"\s]+)['"]/g))refs.add(pathOf('tests/'+ref));
    for(const file of changes)if(refs.has(file)){
      selected.add(test);covered.add(file);
    }
  }
  for(const file of changes){
    const part=/^src\/game\/ebb\/spring-([\w-]+)\.(?:js|glb)$/.exec(file)?.[1];
    if(!part||!existsSync(resolve(root,file)))continue;
    const patterns=[part];
    for(const [pattern,list] of groups){
      const match=pattern.exec(part);
      if(match)patterns.push(...list.replace('$1',match[1]).split(' '));
    }
    for(const test of tests){
      const name=test.slice('tests/spring-'.length,-'.test.mjs'.length);
      if(patterns.some(p=>p===name||p.endsWith('*')&&(name===p.slice(0,-1)||name.startsWith(p.slice(0,-1)+'-')))){
        selected.add(test);covered.add(file);
      }
    }
  }
  const plan=[...selected].sort();
  for(const test of plan)console.log(test);
  const unknown=[...changes].filter(f=>!covered.has(f)&&!/^((docs|work)\/|.*\.md$)/i.test(f));
  if(unknown.length){
    console.error('未覆盖 '+unknown.join('、')+'。请完整验证（npm run check 和 npm test）。未启动测试。');
    return 2;
  }
  if(!plan.length){console.log('没有匹配的春版专项。');return 0;}
  if(!values.run)return 0;
  const result=spawnSync(process.execPath,['--test',...plan],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.signal)console.error('测试进程被信号终止 '+result.signal);
  return result.status??1;
}

try{process.exitCode=main();}
catch(error){console.error(error.message);process.exitCode=1;}
