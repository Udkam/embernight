// Build a double-clickable copy with the same ES modules, pigments and recordings.
// Usage: node scripts/pack-embernight.mjs ABSOLUTE_OUTPUT.html [--raw-mesh] [--spring]
// --spring adds the opt-in development visit (?garden=1&spring=1).
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { modelFiles, stageModels } from '../src/game/embedded.js';
import { cycles } from '../src/game/tide/soundbank.js';

// Resolve only assets referenced by reachable modules. A data: module has
// no relative base, and the shipwright passes a URL object to paint().
export function linkModule(name, code, modules, textures) {
  if (name === 'vendor/three.min.js') return code;
  function local(target) {
    const key = posix.join(posix.dirname(name), target);
    if (key.startsWith('../')) throw Error('Dependency outside src: ' + target);
    return key;
  }
  return code.replace(/(\bfrom\s*)['"](\.{1,2}\/[-\w./]+\.js)['"]/g, (_, prefix, target) => {
    const key = local(target);
    modules.add(key);
    return prefix + "'embernight-data/" + key + "'";
  }).replace(/\bnew URL\(\s*['"](\.{1,2}\/[-\w./]+\.png)['"]\s*,\s*import\.meta\.url\s*\)/g, (_, target) => {
    const path = local(target);
    const id = path === 'game/ebb/carrier-albedo.png' ? 'carrier-portrait' : 'night-image-' + posix.basename(path, '.png');
    if (textures.has(id) && textures.get(id) !== path) throw Error('Duplicate texture key: ' + id);
    textures.set(id, path);
    return "new URL('data:image/png;base64,'+document.getElementById('" + id + "').textContent)";
  });
}

export function packingPlan(flags = []) {
  for (const arg of flags) if (!['--raw-mesh','--spring'].includes(arg)) throw Error('Unknown option: ' + arg);
  const spring = flags.includes('--spring');
  const models = new Set(stageModels(false));
  if (spring) for (const id of stageModels(true)) models.add(id);
  const audio = ['voices',...Object.keys(cycles),'ironwork','estuary','earmarks'];
  return { spring, models, audio, gzip: !flags.includes('--raw-mesh') };
}

export function assetScript(assets, spring) {
  const enable = spring ? 'window.embernightAsset.spring=true;' : '';
  return '<script>window.embernightAsset=(index=>name=>document.getElementById(index[name])?.textContent)(' +
    JSON.stringify(assets) + ');' + enable + '</script>';
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url))
  await pack(process.argv[2], packingPlan(process.argv.slice(3)));

async function pack(out, {spring, models, audio, gzip}) {
  const src = fileURLToPath(new URL('../src/', import.meta.url));
  if (!out || !isAbsolute(out) || !/\.html$/i.test(out) || !relative(src, out).startsWith('..' + sep)) {
    throw Error('Use an absolute .html destination outside src in the project.');
  }
  const read = (name, format) => readFile(resolve(src, name), format);
  const encode = (bytes, mime) => 'data:' + mime + ';base64,' + bytes.toString('base64');
  const imports = {};
  const modules = new Set(['game/main.js']), textures = new Map();
  for (const name of modules) {
    const code = linkModule(name, await read(name, 'utf8'), modules, textures);
    imports['embernight-data/' + name] = encode(Buffer.from(code, 'utf8'), 'text/javascript;charset=utf-8');
  }
  const data=[],assets={},known=new Map();
  const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
  function block(id,bytes,compress=false){
    const value=compress?gzipSync(bytes,{level:9}):bytes;
    if(compress&&!gunzipSync(value).equals(bytes))throw Error('Mesh round trip: '+id);
    const codec=compress?' data-codec="gzip"':'';
    data.push('<script id="'+id+'" type="application/octet-stream"'+codec+
      ' data-size="'+bytes.length+'" data-hash="'+sha(bytes)+'">'+value.toString('base64')+'</script>');
  }
  for(const id of models) block(id,await read('game/'+modelFiles[id]),gzip);
  for(const [id,path] of textures) block(id,await read(path));
  for(const name of audio){
    const bytes=await read('assets/audio/'+(name==='voices'?'':'tide/')+name+'.mp3');
    const hash=sha(bytes);
    if(!known.has(hash)){
      const id='night-audio-'+name;
      block(id,bytes);
      known.set(hash,id);
    }
    assets[name]=known.get(hash);
  }
  const css = await read('game/embernight.css', 'utf8');
  const icon = encode(await read('assets/pilgrim.svg'), 'image/svg+xml');
  let html = await read('index.html', 'utf8');
  function swap(needle, text) {
    if (!html.includes(needle)) throw Error('Entry has changed: ' + needle);
    html = html.replace(needle, () => text);
  }
  swap('./assets/pilgrim.svg', icon);
  swap('<link rel="stylesheet" href="./game/embernight.css">', '<style>\n' + css + '\n</style>');
  swap(
    '<script type="module" src="./game/main.js"></script>',
    [
      ...data,
      assetScript(assets, spring),
      '<script type="importmap">' + JSON.stringify({ imports }) + '</script>',
      '<script type="module">import "embernight-data/game/main.js";</script>',
    ].join('\n'),
  );
  if (/\b(?:src|href)="(?!#|data:)/.test(html) || !modules.has('vendor/three.min.js'))
    throw Error('Incomplete offline copy');
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html, 'utf8');
  console.log(
    out,
    (await stat(out)).size,
    'bytes,',
    modules.size,
    'modules,',
    Object.keys(assets).length,
    'recordings',
  );
}
