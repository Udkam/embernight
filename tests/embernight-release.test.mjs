import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Journey, SAVE, describe } from '../src/vigil/journey.js';
import { SAVE_KEY } from '../src/storage.js';

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');

test('the root serves Embernight and uses the same entry as the offline build', async () => {
  const entry = await read('src/index.html');
  const pkg = JSON.parse(await read('package.json'));
  const lock = JSON.parse(await read('package-lock.json'));
  assert.equal(pkg.name, 'embernight');
  assert.equal(pkg.name, lock.name);
  assert.equal(pkg.name, lock.packages[''].name);
  assert.equal(pkg.homepage, 'https://foreseer.site/embernight/');
  const title = '断钟长夜 · Embernight';
  assert.ok(entry.includes('<title>' + title + '</title>'));
  assert.ok(entry.includes('property="og:title" content="' + title + '"'));
  assert.ok(entry.includes('type="module" src="./vigil/main.js"'));
  assert.ok((await read('scripts/pack-vigil.mjs')).includes("read('index.html', 'utf8')"));
  const screen = JSON.parse(describe(new Journey(214).s));
  assert.equal(screen.title, title);
  assert.equal(screen.mode, 'title');
  for (const file of ['src/index.html', 'src/vigil/journey.js', 'src/vigil/menus.js']) {
    assert.doesNotMatch(await read(file), /Cinder Below|余\s*烬\s*之\s*下/i);
  }
});

test('the pixel edition keeps its own entry and both formats retain their save keys', async () => {
  const classic = await read('src/classic.html');
  assert.ok(classic.includes('<title>断钟长夜 · Embernight Classic</title>'));
  assert.ok(classic.includes('type="module" src="./app.js"'));
  assert.equal(SAVE, 'embernight.vigil.r3');
  assert.equal(SAVE_KEY, 'cinder-below-v1');
  assert.notEqual(SAVE, SAVE_KEY);
});
