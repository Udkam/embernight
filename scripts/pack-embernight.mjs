// Build a double-clickable copy with the same ES modules, pigments and recordings.
// Usage: node scripts/pack-embernight.mjs ABSOLUTE_OUTPUT.html
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { music } from '../src/game/cues.js';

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
const assets = {};
for (const name of [...Object.keys(music), 'voices']) {
  assets[name] = (await read('assets/audio/' + name + '.mp3')).toString('base64');
}
const glb = await read('game/embernight.glb');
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
    '<script id="embernight" type="application/octet-stream">' + glb.toString('base64') + '</script>',
    '<script>window.embernightAsset=(assets=>name=>assets[name])(' + JSON.stringify(assets) + ');</script>',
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
