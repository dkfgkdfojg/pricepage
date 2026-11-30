import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { APP_JS } from '../src/assets.js';
import { buildSearchIndex, normalizeText, renderPage } from '../src/render.js';
import { normalizeDoc } from '../src/parse.js';

const context = vm.createContext({});
vm.runInContext(APP_JS, context);
const core = context.PricePageCore;

test('app.js: функции поиска доступны и совпадают с серверной нормализацией', () => {
  assert.equal(typeof core.matches, 'function');
  assert.equal(core.normalizeText('  Ёлка   ПУШИСТАЯ '), 'елка пушистая');
  assert.equal(core.normalizeText('  Ёлка   ПУШИСТАЯ '), normalizeText('  Ёлка   ПУШИСТАЯ '));
});

test('app.js: поиск без учёта регистра, ё и лишних пробелов', () => {
  const index = 'женская стрижка с укладкой 60 мин 3200 волосы';

  assert.equal(core.matches(index, ''), true);
  assert.equal(core.matches(index, 'СТРИЖ'), true);
  assert.equal(core.matches(index, 'ёлка'), false);
  assert.equal(core.matches('ёлка пушистая', 'елка'), true);
  assert.equal(core.matches(index, '  стрижка   укладкой '), true);
  assert.equal(core.matches(index, 'стрижка маникюр'), false);
});

test('app.js: токены, пустой запрос и склонения', () => {
  assert.deepEqual([...core.tokenize('  Стрижка   Укладка ')], ['стрижка', 'укладка']);
  assert.deepEqual([...core.tokenize('   ')], []);
  assert.equal(core.pluralPositions(1), '1 позиция');
  assert.equal(core.pluralPositions(4), '4 позиции');
  assert.equal(core.pluralPositions(12), '12 позиций');
});

test('app.js: поиск работает по индексу из сгенерированного HTML', () => {
  const doc = normalizeDoc({
    categories: [{
      name: 'Волосы',
      items: [{ name: 'Женская стрижка', description: 'С укладкой', price: 3200, duration: '60 мин', note: 'По записи' }],
    }],
  });
  const { html } = renderPage(doc);
  const match = /data-search="([^"]+)"/.exec(html);

  assert.ok(match, 'строка содержит data-search');
  const index = match[1]
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");

  assert.equal(index, buildSearchIndex(doc.categories[0].items[0], 'Волосы'));
  assert.equal(core.matches(index, 'стрижка укладкой'), true);
  assert.equal(core.matches(index, 'записи 3200'), true);
  assert.equal(core.matches(index, 'маникюр'), false);
});
