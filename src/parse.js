const FIELD_ALIASES = {
  category: ['category', 'категория', 'раздел'],
  name: ['name', 'название', 'услуга', 'позиция', 'наименование'],
  description: ['description', 'описание'],
  price: ['price', 'цена', 'стоимость'],
  duration: ['duration', 'длительность', 'время'],
  note: ['note', 'примечание', 'комментарий'],
};

const META_ALIASES = {
  name: ['name', 'название', 'бизнес'],
  tagline: ['tagline', 'слоган', 'подзаголовок'],
  address: ['address', 'адрес'],
  phone: ['phone', 'телефон'],
  hours: ['hours', 'часы', 'график'],
  currency: ['currency', 'валюта'],
  currencycode: ['currencycode', 'код валюты'],
  updated: ['updated', 'обновлено', 'дата'],
};

const CURRENCY_CODES = {
  '₽': 'RUB',
  'руб': 'RUB',
  'руб.': 'RUB',
  RUB: 'RUB',
  $: 'USD',
  USD: 'USD',
  '€': 'EUR',
  EUR: 'EUR',
  '₸': 'KZT',
  KZT: 'KZT',
  '₴': 'UAH',
  UAH: 'UAH',
  '£': 'GBP',
  GBP: 'GBP',
  '¥': 'JPY',
  JPY: 'JPY',
};

function text(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function normalizeKey(value) {
  return text(value).toLowerCase().replace(/ё/g, 'е');
}

function fieldForHeader(header) {
  const key = normalizeKey(header);
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    if (aliases.includes(key)) return field;
  }
  return null;
}

function metaFor(key) {
  const normalized = normalizeKey(key);
  for (const [field, aliases] of Object.entries(META_ALIASES)) {
    if (aliases.includes(normalized)) return field;
  }
  return null;
}

function normalizePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return text(value);
}

function currencyToCode(currency) {
  const direct = CURRENCY_CODES[text(currency)];
  if (direct) return direct;
  const upper = text(currency).toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) return upper;
  return 'RUB';
}

export function parseCsv(input) {
  const source = String(input ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let index = 0;

  while (index < source.length) {
    const char = source[index];

    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        quoted = false;
        index += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = true;
      index += 1;
      continue;
    }
    if (char === ',') {
      row.push(field);
      field = '';
      index += 1;
      continue;
    }
    if (char === '\r' || char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      index += char === '\r' && source[index + 1] === '\n' ? 2 : 1;
      continue;
    }

    field += char;
    index += 1;
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function normalizeDoc(input, defaults = {}) {
  const source = Array.isArray(input)
    ? { categories: input }
    : input && typeof input === 'object'
      ? input
      : {};

  const rawBusiness =
    source.business && typeof source.business === 'object' ? source.business : {};

  const business = {
    name: text(rawBusiness.name ?? source.name ?? source.businessName ?? defaults.name),
    tagline: text(rawBusiness.tagline ?? source.tagline ?? source.description ?? defaults.tagline),
    address: text(rawBusiness.address ?? source.address ?? defaults.address),
    phone: text(rawBusiness.phone ?? source.phone ?? defaults.phone),
    hours: text(rawBusiness.hours ?? source.hours ?? defaults.hours),
  };

  const currency = text(source.currency ?? defaults.currency) || '₽';
  const currencyCode =
    text(source.currencyCode ?? defaults.currencyCode) || currencyToCode(currency);

  const byName = new Map();
  const categories = [];
  const rawCategories = Array.isArray(source.categories) ? source.categories : [];

  for (const rawCategory of rawCategories) {
    if (!rawCategory) continue;
    const categoryName = text(
      typeof rawCategory === 'string' ? rawCategory : rawCategory.name ?? rawCategory.title,
    );
    if (!categoryName) continue;

    const items = [];
    const rawItems = Array.isArray(rawCategory.items) ? rawCategory.items : [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = {
        name: text(rawItem.name ?? rawItem.title),
        description: text(rawItem.description ?? rawItem.desc),
        price: normalizePrice(rawItem.price ?? rawItem.cost),
        duration: text(rawItem.duration ?? rawItem.time),
        note: text(rawItem.note ?? rawItem.comment),
      };
      if (!item.name) continue;
      items.push(item);
    }

    if (items.length === 0) continue;

    if (byName.has(categoryName)) {
      byName.get(categoryName).items.push(...items);
      continue;
    }

    const category = { name: categoryName, items };
    byName.set(categoryName, category);
    categories.push(category);
  }

  return {
    title: business.name ? `${business.name} — прайс-лист` : 'Прайс-лист',
    business,
    currency,
    currencyCode,
    updated: text(source.updated ?? defaults.updated),
    categories,
  };
}

export function docFromCsv(input, defaults = {}) {
  const rows = parseCsv(input);
  const meta = {};
  const dataRows = [];

  for (const row of rows) {
    const joined = row.join(',').trim();
    if (joined === '') continue;

    if (joined.startsWith('#')) {
      const match = /^#\s*([^:]+):\s*(.*)$/.exec(joined);
      if (match) {
        const key = metaFor(match[1]);
        if (key) meta[key] = match[2].trim();
      }
      continue;
    }

    dataRows.push(row);
  }

  if (dataRows.length === 0) {
    throw new Error('CSV пуст: нет заголовков и позиций.');
  }

  const header = dataRows[0].map(normalizeKey);
  const columns = {};
  header.forEach((name, index) => {
    const field = fieldForHeader(name);
    if (field && columns[field] === undefined) columns[field] = index;
  });

  if (columns.name === undefined) {
    throw new Error('CSV: нет колонки name (название / услуга / наименование).');
  }

  const categories = new Map();
  for (const row of dataRows.slice(1)) {
    const cell = (field) => (columns[field] === undefined ? '' : text(row[columns[field]]));
    const name = cell('name');
    if (!name) continue;

    const categoryName = cell('category') || 'Услуги';
    if (!categories.has(categoryName)) {
      categories.set(categoryName, { name: categoryName, items: [] });
    }
    categories.get(categoryName).items.push({
      name,
      description: cell('description'),
      price: cell('price'),
      duration: cell('duration'),
      note: cell('note'),
    });
  }

  return normalizeDoc(
    {
      name: meta.name ?? defaults.name,
      tagline: meta.tagline ?? defaults.tagline,
      address: meta.address ?? defaults.address,
      phone: meta.phone ?? defaults.phone,
      hours: meta.hours ?? defaults.hours,
      currency: meta.currency ?? defaults.currency,
      currencyCode: meta.currencycode ?? defaults.currencyCode,
      updated: meta.updated ?? defaults.updated,
      categories: [...categories.values()],
    },
    defaults,
  );
}

export function docFromJson(input, defaults = {}) {
  let data;
  try {
    data = JSON.parse(String(input));
  } catch (error) {
    throw new Error(`JSON не разобран: ${error.message}`);
  }

  if (!data || typeof data !== 'object') {
    throw new Error('JSON: ожидается объект или массив категорий.');
  }
  if (!Array.isArray(data) && !Array.isArray(data.categories)) {
    throw new Error('JSON: нет массива categories.');
  }

  return normalizeDoc(data, defaults);
}
