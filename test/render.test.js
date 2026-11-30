import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSchema,
  buildSearchIndex,
  durationMinutes,
  escapeHtml,
  escapeJson,
  formatDate,
  formatPrice,
  isoDuration,
  normalizeText,
  parsePriceNumber,
  pluralPositions,
  renderPage,
} from '../src/render.js';
import { normalizeDoc } from '../src/parse.js';
import { APP_JS, STYLES_CSS } from '../src/assets.js';

function sampleDoc(overrides = {}) {
  return normalizeDoc({
    business: { name: 'Студия «Пример»', tagline: 'Тестовый прайс', phone: '+7 000' },
    currency: '₽',
    updated: '2026-12-01',
    categories: [
      {
        name: 'Волосы',
        items: [
          { name: 'Стрижка', description: 'С укладкой', price: 2500, duration: '45 мин', note: 'По записи' },
          { name: 'Укладка', description: 'Локоны', price: 'по запросу', duration: '1 ч 30 мин' },
        ],
      },
      {
        name: 'Ногти',
        items: [{ name: 'Маникюр', description: 'С покрытием', price: '1 800', duration: '60 мин' }],
      },
    ],
    ...overrides,
  });
}

function schemaFrom(html) {
  const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(match, 'в HTML есть JSON-LD');
  return JSON.parse(match[1]);
}

test('escapeHtml: экранирует спецсимволы и кавычки', () => {
  assert.equal(
    escapeHtml('<script>alert("x") & \'y\'</script>'),
    '&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;',
  );
});

test('escapeJson: не даёт закрыть script и экранирует HTML', () => {
  const output = escapeJson('{"x":"</script><b>&\u2028"}');
  assert.equal(output.includes('</script>'), false);
  assert.equal(output.includes('<'), false);
  assert.equal(output.includes('\\u003c'), true);
  assert.equal(output.includes('\\u0026'), true);
  assert.equal(output.includes('\\u2028'), true);
});

test('renderPage: пользовательские данные экранируются в HTML и JSON-LD', () => {
  const doc = normalizeDoc({
    business: { name: '<b>Салон</b> & "тест"' },
    categories: [{
      name: 'Категория <i>',
      items: [{
        name: '<img src=x onerror=alert(1)>',
        description: '</script><script>alert(2)</script>',
        price: 100,
      }],
    }],
  });

  const { html } = renderPage(doc);
  assert.equal(html.includes('<img src=x onerror=alert(1)>'), false);
  assert.equal(html.includes('&lt;img src=x onerror=alert(1)&gt;'), true);
  assert.equal(html.includes('<b>Салон</b>'), false);
  assert.equal(html.includes('&lt;b&gt;Салон&lt;/b&gt;'), true);

  const schemaBlock = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1];
  assert.equal(schemaBlock.includes('<'), false);
  assert.equal(schemaBlock.includes('</script>'), false);
});

test('renderPage: категории, позиции, длительность и печать', () => {
  const { html } = renderPage(sampleDoc());

  assert.match(html, /<html lang="ru">/);
  assert.match(html, /data-category="cat-1"/);
  assert.match(html, /data-category="cat-2"/);
  assert.match(html, /data-target="cat-2"/);
  assert.match(html, /2\u00a0500\u00a0₽/);
  assert.match(html, /по запросу/);
  assert.match(html, /45 мин/);
  assert.match(html, /1 ч 30 мин/);
  assert.match(html, /data-print/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /обновлено 1 декабря 2026/);
});

test('renderPage: пустой прайс не падает и показывает заглушку', () => {
  const doc = normalizeDoc({ business: { name: 'Пусто' }, categories: [] });
  const { html, schema } = renderPage(doc);

  assert.match(html, /Прайс пока не заполнен/);
  assert.equal(html.includes('id="q"'), false);
  assert.deepEqual(schema.itemListElement, []);
  assert.equal(schema['@type'], 'OfferCatalog');
});

test('schema.org: OfferCatalog с Offer, Service, ценой и длительностью', () => {
  const doc = sampleDoc();
  const { html } = renderPage(doc);
  const schema = schemaFrom(html);

  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema['@type'], 'OfferCatalog');
  assert.equal(schema.itemListElement.length, 3);

  const first = schema.itemListElement[0];
  assert.equal(first['@type'], 'Offer');
  assert.equal(first.priceCurrency, 'RUB');
  assert.equal(first.price, 2500);
  assert.equal(first.eligibleDuration, 'PT45M');
  assert.equal(first.category, 'Волосы');
  assert.equal(first.itemOffered['@type'], 'Service');
  assert.equal(first.itemOffered.name, 'Стрижка');
  assert.equal(first.itemOffered.description, 'С укладкой');

  const second = schema.itemListElement[1];
  assert.equal('price' in second, false);
  assert.equal(second.eligibleDuration, 'PT1H30M');
});

test('buildSchema: валюта и текстовая цена без числового price', () => {
  const doc = normalizeDoc({
    currency: '€',
    categories: [{ name: 'Услуги', items: [{ name: 'Консультация', price: 'по запросу', duration: '30 мин' }] }],
  });
  const schema = buildSchema(doc);

  assert.equal(schema.itemListElement[0].priceCurrency, 'EUR');
  assert.equal('price' in schema.itemListElement[0], false);
  assert.equal(schema.itemListElement[0].eligibleDuration, 'PT30M');
});

test('цена и длительность: форматирование и ISO 8601', () => {
  assert.equal(parsePriceNumber('2 500'), 2500);
  assert.equal(parsePriceNumber('1 200,50'), 1200.5);
  assert.equal(parsePriceNumber('по запросу'), null);
  assert.equal(formatPrice(2500), '2\u00a0500\u00a0₽');
  assert.equal(formatPrice('1800', '$'), '1\u00a0800\u00a0$');
  assert.equal(formatPrice('по запросу'), 'по запросу');

  assert.equal(durationMinutes('45 мин'), 45);
  assert.equal(durationMinutes('1 ч 30 мин'), 90);
  assert.equal(durationMinutes('90 минут'), 90);
  assert.equal(durationMinutes('1,5 ч'), 90);
  assert.equal(durationMinutes('PT2H'), 120);
  assert.equal(durationMinutes('по запросу'), null);
  assert.equal(isoDuration('1 ч 30 мин'), 'PT1H30M');
  assert.equal(isoDuration('60 мин'), 'PT1H');
  assert.equal(isoDuration(''), null);
});

test('даты и склонения', () => {
  assert.equal(formatDate('2026-12-01'), '1 декабря 2026');
  assert.equal(formatDate('не дата'), 'не дата');
  assert.equal(pluralPositions(1), '1 позиция');
  assert.equal(pluralPositions(3), '3 позиции');
  assert.equal(pluralPositions(11), '11 позиций');
  assert.equal(pluralPositions(22), '22 позиции');
});

test('поисковый индекс содержит название, описание, ноту, цену и категорию', () => {
  const index = buildSearchIndex(
    { name: 'Стрижка', description: 'С укладкой', note: 'По записи', duration: '45 мин', price: 2500 },
    'Волосы',
  );

  assert.equal(index, normalizeText(index));
  for (const part of ['стрижка', 'укладкой', 'по записи', '45', '2500', 'волосы']) {
    assert.ok(index.includes(part), `индекс содержит ${part}`);
  }
});

test('нет CDN, внешних шрифтов и @import', () => {
  const { html } = renderPage(sampleDoc());
  const external = [...(html + STYLES_CSS + APP_JS).matchAll(/https?:\/\/[^\s"'<>)]+/g)]
    .map((match) => match[0]);

  assert.ok(external.length > 0, 'schema.org использует https');
  for (const url of external) {
    assert.ok(url.startsWith('https://schema.org'), `внешний ресурс: ${url}`);
  }
  assert.equal(STYLES_CSS.includes('@import'), false);
  assert.equal(/fonts\.googleapis|fonts\.gstatic|cdn\./i.test(html + STYLES_CSS + APP_JS), false);
  assert.equal(/<script[^>]+src=["']https?:/i.test(html), false);
});

test('CSS: A4-печать, фокус и контрастная тема', () => {
  assert.match(STYLES_CSS, /@media print/);
  assert.match(STYLES_CSS, /size:\s*A4/);
  assert.match(STYLES_CSS, /break-inside:\s*avoid/);
  assert.match(STYLES_CSS, /:focus-visible/);
  assert.match(STYLES_CSS, /--ink:\s*#1e1b16/);
  assert.match(STYLES_CSS, /--paper:\s*#f7f2e8/);
  assert.match(APP_JS, /beforeprint/);
  assert.match(APP_JS, /is-filtered-out/);
});
