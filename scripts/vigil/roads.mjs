import { roads } from '../../src/vigil/land.js';
import { isAbsolute, resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const out = process.argv[2];
if (!out || !isAbsolute(out)) throw Error('Pass absolute Sculta build directory');
await mkdir(out, { recursive: true });
await writeFile(resolve(out, 'roads.json'), JSON.stringify(roads, null, 2) + '\n', 'utf8');
