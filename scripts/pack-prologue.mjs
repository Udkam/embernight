// Build a double-clickable copy with the same ES modules, pigments and recordings.
// Usage: node scripts/pack-prologue.mjs ABSOLUTE_OUTPUT.html
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bank } from '../src/prologue/soundbank.js';

const out = process.argv[2];
const src = fileURLToPath(new URL('../src/', import.meta.url));
if (!out || !isAbsolute(out) || !/\.html$/i.test(out) || !relative(src, out).startsWith('..' + sep)) {
  throw Error('Use an absolute .html destination outside src in the project.');
}
const read = (name, format) => readFile(resolve(src, name), format);
const encode = (bytes, mime) => 'data:' + mime + ';base64,' + bytes.toString('base64');
const imports = {};
const modules = ['prologue/main.js'];
for (const name of modules) {
  let code = await read(name, 'utf8');
  if (name !== 'prologue/three.min.js') {
    code = code.replace(/(\bfrom\s+)['"](\.{1,2}\/[-\w./]+\.js)['"]/g, (_, prefix, target) => {
      const key = posix.join(posix.dirname(name), target);
      if (key.startsWith('../')) throw Error('Module outside src');
      if (!modules.includes(key)) modules.push(key);
      return prefix + "'prelude/" + key + "'";
    });
  }
  imports['prelude/' + name] = encode(Buffer.from(code, 'utf8'), 'text/javascript;charset=utf-8');
}
const assets = {};
for (const { file: path } of Object.values(bank)) {
  assets[path] = encode(await read('assets/' + path), path.endsWith('.ogg') ? 'audio/ogg' : 'audio/wav');
}
const glb = await read('prologue/clockworks.glb');
const css = await read('prologue/stage.css', 'utf8');
const icon = encode(await read('prologue/pilgrim.svg'), 'image/svg+xml');
let html = await read('prologue.html', 'utf8');
function swap(needle, text) {
  if (!html.includes(needle)) throw Error('Entry has changed: ' + needle);
  html = html.replace(needle, () => text);
}
swap('./prologue/pilgrim.svg', icon);
swap('<link rel="stylesheet" href="./prologue/stage.css">', '<style>\n' + css + '\n</style>');
swap('<a id="archives" href="./" data-copy="archives"></a>', '');
swap(
  '<script type="module" src="./prologue/main.js"></script>',
  [
    '<script id="clockworks" type="application/octet-stream">' + glb.toString('base64') + '</script>',
    '<script>window.cinderAsset=(assets=>name=>assets[name])(' + JSON.stringify(assets) + ');</script>',
    '<script type="importmap">' + JSON.stringify({ imports }) + '</script>',
    '<script type="module">import "prelude/prologue/main.js";</script>',
  ].join('\n'),
);
if (/\b(?:src|href)="(?!#|data:)/.test(html) || !modules.includes('prologue/three.min.js'))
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
