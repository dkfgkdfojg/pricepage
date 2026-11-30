const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function escapeJson(value) {
  return String(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pluralPositions(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} позиция`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} позиции`;
  return `${count} позиций`;
}

export function parsePriceNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  const raw = String(value ?? '').replace(/[\s\u00a0\u202f]/g, '');
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(raw)) return null;
  const number = Number(raw.replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

export function formatPrice(value, currency = '₽') {
  const number = parsePriceNumber(value);
  if (number === null) return String(value ?? '').trim();

  const fixed = number
    .toFixed(2)
    .replace(/\.00$/, '')
    .replace(/(\.\d)0$/, '$1');
  const [integer, decimals] = fixed.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const amount = decimals ? `${grouped},${decimals}` : grouped;
  return currency ? `${amount}\u00a0${currency}` : amount;
}

export function durationMinutes(value) {
  const source = String(value ?? '').toLowerCase().replace(/ё/g, 'е').trim();
  if (!source) return null;

  const iso = /^pt(?:(\d+)h)?(?:(\d+)m)?$/.exec(source);
  if (iso) {
    const hours = Number(iso[1] ?? 0);
    const minutes = Number(iso[2] ?? 0);
    const total = hours * 60 + minutes;
    return total > 0 ? total : null;
  }

  const hoursMatch = /(\d+(?:[.,]\d+)?)\s*(?:ч|час)/.exec(source);
  const minutesMatch = /(\d+)\s*(?:м|мин)/.exec(source);
  let total = 0;
  let found = false;

  if (hoursMatch) {
    total += Number(hoursMatch[1].replace(',', '.')) * 60;
    found = true;
  }
  if (minutesMatch) {
    total += Number(minutesMatch[1]);
    found = true;
  }
  if (!found && /^\d+$/.test(source)) {
    total = Number(source);
    found = total > 0;
  }

  return found ? Math.round(total) : null;
}

export function isoDuration(value) {
  const minutes = durationMinutes(value);
  if (minutes === null || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `PT${hours ? `${hours}H` : ''}${rest ? `${rest}M` : ''}`;
}

export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) return String(value ?? '').trim();
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return String(value ?? '').trim();
  return `${Number(match[3])} ${month} ${match[1]}`;
}

export function buildSearchIndex(item, categoryName = '') {
  return normalizeText(
    [item.name, item.description, item.note, item.duration, item.price, categoryName].join(' '),
  );
}

export function buildSchema(doc) {
  const offers = [];

  for (const category of doc.categories) {
    for (const item of category.items) {
      const service = { '@type': 'Service', name: item.name };
      if (item.description) service.description = item.description;

      const offer = {
        '@type': 'Offer',
        name: item.name,
        priceCurrency: doc.currencyCode,
        availability: 'https://schema.org/InStock',
        itemOffered: service,
        category: category.name,
      };

      const price = parsePriceNumber(item.price);
      if (price !== null) offer.price = price;

      const duration = isoDuration(item.duration);
      if (duration) offer.eligibleDuration = duration;

      offers.push(offer);
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: doc.business.name ? `${doc.business.name} — прайс-лист` : 'Прайс-лист',
    itemListElement: offers,
  };
}

function renderItem(item, categoryName, currency) {
  const search = buildSearchIndex(item, categoryName);
  const price = formatPrice(item.price, currency);
  const description = item.description
    ? `<span class="item-desc">${escapeHtml(item.description)}</span>`
    : '';
  const note = item.note ? `<span class="item-note">${escapeHtml(item.note)}</span>` : '';
  const duration = item.duration
    ? `<span class="item-duration">${escapeHtml(item.duration)}</span>`
    : '';
  const amount = price ? `<span class="item-amount">${escapeHtml(price)}</span>` : '';

  return `            <tr class="item" data-search="${escapeHtml(search)}">
              <th scope="row" class="item-main">
                <span class="item-name">${escapeHtml(item.name)}</span>
                ${description}
                ${note}
              </th>
              <td class="item-price">
                ${amount}
                ${duration}
              </td>
            </tr>`;
}

function renderCategory(category, index, currency) {
  const number = String(index + 1).padStart(2, '0');
  const id = `cat-${index + 1}`;
  const rows = category.items
    .map((item) => renderItem(item, category.name, currency))
    .join('\n');

  return `        <section class="category" data-category="${id}" aria-labelledby="${id}-title">
          <h2 class="category-title" id="${id}-title">
            <span class="category-num">${number}</span>
            <span class="category-name">${escapeHtml(category.name)}</span>
            <span class="category-rule" aria-hidden="true"></span>
            <span class="category-total">${category.items.length}</span>
          </h2>
          <table class="price-table">
            <caption class="visually-hidden">${escapeHtml(category.name)}</caption>
            <thead class="visually-hidden">
              <tr><th scope="col">Услуга</th><th scope="col">Цена и длительность</th></tr>
            </thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </section>`;
}

export function renderPage(doc) {
  const business = doc.business ?? {};
  const totalItems = doc.categories.reduce((sum, category) => sum + category.items.length, 0);
  const updated = doc.updated ? formatDate(doc.updated) : '';
  const schema = buildSchema(doc);

  const title = business.name ? `${business.name} — прайс-лист` : 'Прайс-лист';
  const description =
    business.tagline || 'Прайс-лист: услуги, цены и длительность. Поиск, фильтры и версия для печати.';

  const contacts = [business.address, business.phone, business.hours]
    .filter(Boolean)
    .map((part) => `<span>${escapeHtml(part)}</span>`)
    .join('');

  const filterButtons = [
    `<button type="button" class="filter-tab" data-target="all" aria-pressed="true">Все<span class="tab-count">${totalItems}</span></button>`,
    ...doc.categories.map(
      (category, index) =>
        `<button type="button" class="filter-tab" data-target="cat-${index + 1}" aria-pressed="false">${escapeHtml(category.name)}<span class="tab-count">${category.items.length}</span></button>`,
    ),
  ].join('\n          ');

  const toolbar =
    totalItems === 0
      ? ''
      : `      <div class="toolbar">
        <div class="wrap toolbar-inner">
          <div class="search-row">
            <div class="search-box">
              <label class="visually-hidden" for="q">Поиск по прайсу</label>
              <input id="q" type="search" placeholder="Найти услугу: стрижка, уход, маникюр…" autocomplete="off" spellcheck="false" aria-describedby="result-count">
              <button type="button" class="clear-button" id="clear" hidden>Сбросить</button>
            </div>
            <button type="button" class="print-button" data-print hidden>Печать</button>
          </div>
          <div class="filters" role="group" aria-label="Фильтр по категориям">
          ${filterButtons}
          </div>
          <p id="result-count" class="result-count" role="status" aria-live="polite">${pluralPositions(totalItems)}</p>
        </div>
      </div>`;

  const catalog =
    totalItems === 0
      ? `      <div class="empty-catalog">
        <p class="empty-title">Прайс пока не заполнен</p>
        <p class="empty-copy">Добавьте категории и позиции в CSV или JSON, затем пересоберите страницу командой <code>node src/build.js prices.csv out/</code>.</p>
      </div>`
      : `      <div class="catalog">
${doc.categories.map((category, index) => renderCategory(category, index, doc.currency)).join('\n')}
        <p class="no-results is-filtered-out" role="status">Ничего не найдено. Попробуйте другое слово или сбросьте фильтр.</p>
      </div>`;

  const footerName = business.name ? `${escapeHtml(business.name)} · ` : '';
  const footerDate = updated ? `обновлено ${escapeHtml(updated)}` : 'дата не указана';

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="color-scheme" content="light">
  <link rel="stylesheet" href="styles.css">
  <script type="application/ld+json">${escapeJson(JSON.stringify(schema, null, 2))}</script>
</head>
<body>
  <a class="skip-link" href="#catalog">Перейти к прайсу</a>
  <header class="masthead">
    <div class="wrap masthead-inner">
      <p class="eyebrow"><span>Прайс-лист</span><span>${updated ? `обновлено ${escapeHtml(updated)}` : 'актуальные цены'}</span></p>
      <h1>${escapeHtml(business.name || 'Прайс-лист')}</h1>
      ${business.tagline ? `<p class="tagline">${escapeHtml(business.tagline)}</p>` : ''}
      ${contacts ? `<p class="contacts">${contacts}</p>` : ''}
    </div>
  </header>
  <main id="catalog" class="wrap">
${toolbar}
${catalog}
  </main>
  <footer class="page-foot">
    <div class="wrap">
      <p>${footerName}${footerDate}</p>
      <p class="screen-only">Цены указаны в ${escapeHtml(doc.currency)}. Уточняйте условия у администратора.</p>
    </div>
  </footer>
  <script src="app.js" defer></script>
</body>
</html>
`;

  return { html, schema };
}
