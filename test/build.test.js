import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = join(root, 'src', 'build.js');

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 30_000,
  });
}

async function scratch() {
  const dir = await mkdtemp(join(tmpdir(), 'pricepage-'));
  return {
    dir,
    async cleanup() {
      await rm(dir, { recursive: true, force: true });
    },
  };
}

test('CLI: CSV → index.html, styles.css, app.js', async (t) => {
  const { dir, cleanup } = await scratch();
  t.after(cleanup);

  const input = join(dir, 'prices.csv');
  const output = join(dir, 'out');
  await writeFile(input, [
    '# name: Тестовая студия',
    '# currency: ₽',
    'category,name,description,price,duration,note',
    'Волосы,Стрижка,"С укладкой, без спешки",3200,60 мин,',
    'Ногти,Маникюр,С покрытием,2600,75 мин,"По записи"',
  ].join('\n'), 'utf8');

  const result = run([input, output]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /категорий — 2, позиций — 2/);

  const html = await readFile(join(output, 'index.html'), 'utf8');
  const css = await readFile(join(output, 'styles.css'), 'utf8');
  const js = await readFile(join(output, 'app.js'), 'utf8');

  assert.match(html, /Тестовая студия/);
  assert.match(html, /С укладкой, без спешки/);
  assert.match(html, /2\u00a0500\u00a0₽|3\u00a0200\u00a0₽/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /data-print/);
  assert.match(css, /@media print/);
  assert.match(js, /PricePageCore/);
  assert.equal(html.includes('<script src="http'), false);
});

test('CLI: JSON → готовая страница', async (t) => {
  const { dir, cleanup } = await scratch();
  t.after(cleanup);

  const input = join(dir, 'prices.json');
  const output = join(dir, 'out');
  await writeFile(input, JSON.stringify({
    business: { name: 'JSON Студия', tagline: 'Проверка' },
    categories: [{
      name: 'Услуги',
      items: [{ name: 'Консультация', description: 'Короткая встреча', price: 1500, duration: '30 мин' }],
    }],
  }), 'utf8');

  const result = run([input, output]);
  assert.equal(result.status, 0, result.stderr);

  const html = await readFile(join(output, 'index.html'), 'utf8');
  assert.match(html, /JSON Студия/);
  assert.match(html, /1\u00a0500\u00a0₽/);
  assert.match(html, /"@type": "OfferCatalog"/);
});

test('CLI: пустой прайс собирается с заглушкой', async (t) => {
  const { dir, cleanup } = await scratch();
  t.after(cleanup);

  const input = join(dir, 'empty.csv');
  const output = join(dir, 'out');
  await writeFile(input, 'name,price\n', 'utf8');

  const result = run([input, output]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /категорий — 0, позиций — 0/);

  const html = await readFile(join(output, 'index.html'), 'utf8');
  assert.match(html, /Прайс пока не заполнен/);
  assert.match(html, /"itemListElement": \[\]/);
});

test('CLI: понятные ошибки без аргументов, формата и данных', async (t) => {
  const { dir, cleanup } = await scratch();
  t.after(cleanup);

  const noArgs = run([]);
  assert.equal(noArgs.status, 1);
  assert.match(noArgs.stderr, /Использование/);

  const badFormat = run([join(dir, 'prices.txt'), join(dir, 'out')]);
  assert.equal(badFormat.status, 1);
  assert.match(badFormat.stderr, /\.csv или \.json/);

  const missingName = join(dir, 'bad.csv');
  await writeFile(missingName, 'category,price\nВолосы,1000\n', 'utf8');
  const badCsv = run([missingName, join(dir, 'out')]);
  assert.equal(badCsv.status, 1);
  assert.match(badCsv.stderr, /нет колонки name/);

  const badJson = join(dir, 'bad.json');
  await writeFile(badJson, '{"title": "нет категорий"}', 'utf8');
  const jsonResult = run([badJson, join(dir, 'out')]);
  assert.equal(jsonResult.status, 1);
  assert.match(jsonResult.stderr, /categories/);
});

test('CLI: создаёт вложенную папку и не требует установки зависимостей', async (t) => {
  const { dir, cleanup } = await scratch();
  t.after(cleanup);

  const input = join(dir, 'prices.csv');
  const output = join(dir, 'deep', 'nested', 'out');
  await writeFile(input, 'name,price,duration\nМассаж,2000,40 мин\n', 'utf8');
  await mkdir(join(dir, 'deep'));

  const result = run([input, output]);
  assert.equal(result.status, 0, result.stderr);

  const html = await readFile(join(output, 'index.html'), 'utf8');
  assert.match(html, /Массаж/);
  assert.match(html, /2\u00a0000\u00a0₽/);
});
