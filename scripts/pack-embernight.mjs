// Build a double-clickable copy with the same ES modules, pigments and recordings.
// Usage: node scripts/pack-embernight.mjs ABSOLUTE_OUTPUT.html [--raw-mesh]
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cycles } from '../src/game/tide/soundbank.js';

const out = process.argv[2];
const src = fileURLToPath(new URL('../src/', import.meta.url));
if (!out || !isAbsolute(out) || !/\.html$/i.test(out) || !relative(src, out).startsWith('..' + sep)) {
  throw Error('Use an absolute .html destination outside src in the project.');
}
const read = (name, format) => readFile(resolve(src, name), format);
const encode = (bytes, mime) => 'data:' + mime + ';base64,' + bytes.toString('base64');
const imports = {};
const modules = ['game/main.js'];
for (const name of modules) {
  let code = await read(name, 'utf8');
  if (name !== 'vendor/three.min.js') {
    code = code.replace(/(\bfrom\s+)['"](\.{1,2}\/[-\w./]+\.js)['"]/g, (_, prefix, target) => {
      const key = posix.join(posix.dirname(name), target);
      if (key.startsWith('../')) throw Error('Module outside src');
      if (!modules.includes(key)) modules.push(key);
      return prefix + "'embernight-data/" + key + "'";
    });
  }
  imports['embernight-data/' + name] = encode(Buffer.from(code, 'utf8'), 'text/javascript;charset=utf-8');
}
const data=[],assets={},known=new Map();
const gzip=!process.argv.includes('--raw-mesh');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function block(id,bytes,compress=false){
  const value=compress?gzipSync(bytes,{level:9}):bytes;
  if(compress&&!gunzipSync(value).equals(bytes))throw Error('Mesh round trip: '+id);
  const codec=compress?' data-codec="gzip"':'';
  data.push('<script id="'+id+'" type="application/octet-stream"'+codec+
    ' data-size="'+bytes.length+'" data-hash="'+sha(bytes)+'">'+value.toString('base64')+'</script>');
}
for(const [id,path] of Object.entries({embernight:'game/embernight.glb',ebb:'game/ebb/city.glb',tide:'game/tide/tide.glb'}))
  block(id,await read(path),gzip);
for(const name of ['voices',...Object.keys(cycles),'ironwork','estuary','earmarks']){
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
    '<script>window.embernightAsset=(index=>name=>document.getElementById(index[name])?.textContent)(' + JSON.stringify(assets) + ');</script>',
    '<script type="importmap">' + JSON.stringify({ imports }) + '</script>',
    '<script type="module">import "embernight-data/game/main.js";</script>',
  ].join('\n'),
);
if (/\b(?:src|href)="(?!#|data:)/.test(html) || !modules.includes('vendor/three.min.js'))
  throw Error('Incomplete offline copy');
await mkdir(dirname(out), { recursive: true });
await writeFile(out, html, 'utf8');
console.log(
  out,
  (await stat(out)).size,
  'bytes,',
  modules.length,
  'modules,',
  Object.keys(assets).length,
  'recordings',
);
