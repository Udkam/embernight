import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Journey, SAVE, describe } from '../src/game/journey.js';
import { Crossing } from '../src/game/ebb/crossing.js';
import { feedback } from '../src/game/tide/script.js';

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');

test('the root serves Embernight and uses the same entry as the offline build', async () => {
  const entry = await read('src/index.html');
  const pkg = JSON.parse(await read('package.json'));
  const lock = JSON.parse(await read('package-lock.json'));
  assert.equal(pkg.name, 'embernight');
  assert.equal(pkg.name, lock.name);
  assert.equal(pkg.name, lock.packages[''].name);
  assert.equal(pkg.homepage, 'https://foreseer.site/embernight/');
  const title = '枝上无花 · Embernight';
  assert.ok(entry.includes('<title>' + title + '</title>'));
  assert.ok(entry.includes('property="og:title" content="' + title + '"'));
  assert.ok(entry.includes('aria-label="枝上无花。方向键选择'));
  assert.ok(entry.includes('<main id="playfield" aria-label="枝上无花 · 朝颜园">'));
  assert.doesNotMatch(entry, /断钟长夜/);
  assert.ok(entry.includes('type="module" src="./game/main.js"'));
  assert.ok((await read('scripts/pack-embernight.mjs')).includes("read('index.html', 'utf8')"));
  const screen = JSON.parse(describe(new Journey(214).s));
  assert.equal(screen.title, title);
  assert.equal(screen.mode, 'title');
  assert.equal(pkg.repository.url, 'https://github.com/Udkam/embernight.git');
  assert.equal(pkg.version, lock.version);
  assert.equal(pkg.version, lock.packages[''].version);
  assert.ok(SAVE.startsWith(pkg.name + '.'));
});

test('the playable title and playtest report share the new name and keep the old report format', () => {
  const { s } = new Crossing(214, null, {}, {});
  assert.equal(s.panel.title, '枝上无花');
  assert.equal(feedback(s).title, '枝上无花 · 水下第三声');
  assert.equal(feedback(s).format, 'embernight-playtest/1');
});
