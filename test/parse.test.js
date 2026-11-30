import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, docFromCsv, docFromJson, normalizeDoc } from '../src/parse.js';

test('parseCsv: BOM, CRLF, кавычки и запятые внутри полей', () => {
  const source = '\uFEFFcategory,name,description,price\r\nВолосы,"Стрижка, женская","Строка ""цитата""",2500\r\n';
  const rows = parseCsv(source);

  assert.equal(rows[0][0], 'category');
  assert.deepEqual(rows[1], ['Волосы', 'Стрижка, женская', 'Строка "цитата"', '2500']);
  assert.equal(rows.length, 2);
});

test('parseCsv: перевод строки внутри кавычек остаётся в поле', () => {
  const rows = parseCsv('name,description\nУслуга,"Первая строка\nВторая строка"\n');
  assert.equal(rows[1][0], 'Услуга');
  assert.equal(rows[1][1], 'Первая строка\nВторая строка');
});

test('docFromCsv: заголовки, метаданные, алиасы и порядок категорий', () => {
  const csv = [
    '# name: Тестовый салон',
    '# tagline: Спокойный сервис',
    '# currency: ₽',
    'категория,название,описание,цена,длительность,примечание',
    'Волосы,Стрижка,Коротко и аккуратно,2500,45 мин,',
    'Ногти,Маникюр,С покрытием,1800,60 мин,"Только по записи"',
    'Волосы,Укладка,Локоны,1500,30 мин,',
    ',Без категории,Попадает в «Услуги»,1000,20 мин,',
    'Волосы,,Без названия — пропуск,999,10 мин,',
  ].join('\n');

  const doc = docFromCsv(csv, { updated: '2026-12-01' });

  assert.equal(doc.business.name, 'Тестовый салон');
  assert.equal(doc.business.tagline, 'Спокойный сервис');
  assert.equal(doc.currency, '₽');
  assert.equal(doc.currencyCode, 'RUB');
  assert.equal(doc.updated, '2026-12-01');
  assert.deepEqual(doc.categories.map((category) => category.name), ['Волосы', 'Ногти', 'Услуги']);
  assert.equal(doc.categories[0].items.length, 2);
  assert.equal(doc.categories[1].items[0].note, 'Только по записи');
  assert.equal(doc.categories[2].items[0].name, 'Без категории');
});

test('docFromCsv: пустые строки и комментарии не мешают', () => {
  const csv = '\n# name: Студия\nname,price\n\nСтрижка,1000\n';
  const doc = docFromCsv(csv);

  assert.equal(doc.business.name, 'Студия');
  assert.equal(doc.categories.length, 1);
  assert.equal(doc.categories[0].name, 'Услуги');
  assert.equal(doc.categories[0].items[0].price, '1000');
});

test('docFromCsv: ошибки на пустом файле и без колонки name', () => {
  assert.throws(() => docFromCsv(''), /CSV пуст/);
  assert.throws(() => docFromCsv('category,price\nВолосы,1000'), /нет колонки name/);
});

test('docFromJson: объект с business и числовыми ценами', () => {
  const doc = docFromJson(JSON.stringify({
    business: { name: 'Студия', tagline: 'Тест' },
    currency: '$',
    categories: [
      { name: 'Стрижки', items: [{ name: 'Короткая', price: 40, duration: '30 мин' }] },
      { name: 'Пустая', items: [] },
    ],
  }));

  assert.equal(doc.business.name, 'Студия');
  assert.equal(doc.currencyCode, 'USD');
  assert.equal(doc.categories.length, 1);
  assert.equal(doc.categories[0].items[0].price, '40');
});

test('docFromJson: массив категорий и алиасы title/desc', () => {
  const doc = docFromJson(JSON.stringify([
    { title: 'Уход', items: [{ title: 'Маска', desc: 'Питание', price: '1 200' }] },
  ]));

  assert.equal(doc.categories[0].name, 'Уход');
  assert.equal(doc.categories[0].items[0].name, 'Маска');
  assert.equal(doc.categories[0].items[0].description, 'Питание');
});

test('docFromJson: ошибки формата', () => {
  assert.throws(() => docFromJson('{'), /JSON не разобран/);
  assert.throws(() => docFromJson('{"title":"Без категорий"}'), /categories/);
  assert.throws(() => docFromJson('null'), /объект или массив/);
});

test('normalizeDoc: склеивает одинаковые категории и допускает пустой прайс', () => {
  const doc = normalizeDoc({
    categories: [
      { name: 'Волосы', items: [{ name: 'Стрижка' }] },
      { name: 'Волосы', items: [{ name: 'Укладка' }] },
    ],
  });

  assert.equal(doc.categories.length, 1);
  assert.equal(doc.categories[0].items.length, 2);

  const empty = normalizeDoc({ categories: [] });
  assert.deepEqual(empty.categories, []);
  assert.equal(empty.currency, '₽');
  assert.equal(empty.currencyCode, 'RUB');
});
