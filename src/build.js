#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { docFromCsv, docFromJson } from './parse.js';
import { renderPage } from './render.js';
import { APP_JS, STYLES_CSS } from './assets.js';

function today() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function usage() {
  console.error('Использование: node src/build.js <prices.csv|prices.json> <out-dir/>');
}

async function main(argv) {
  const [input, output] = argv;

  if (!input || !output) {
    usage();
    process.exitCode = 1;
    return;
  }

  const extension = extname(input).toLowerCase();
  if (extension !== '.csv' && extension !== '.json') {
    console.error(`Неподдерживаемый формат ${extension || '(без расширения)'}: нужен .csv или .json`);
    process.exitCode = 1;
    return;
  }

  let source;
  try {
    source = await readFile(input, 'utf8');
  } catch (error) {
    console.error(`Не удалось прочитать ${input}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  let doc;
  try {
    doc = extension === '.csv'
      ? docFromCsv(source, { updated: today() })
      : docFromJson(source, { updated: today() });
  } catch (error) {
    console.error(`Ошибка прайса: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const { html } = renderPage(doc);
  const outputDir = resolve(output);

  await mkdir(outputDir, { recursive: true });
  await Promise.all([
    writeFile(resolve(outputDir, 'index.html'), html, 'utf8'),
    writeFile(resolve(outputDir, 'styles.css'), STYLES_CSS, 'utf8'),
    writeFile(resolve(outputDir, 'app.js'), APP_JS, 'utf8'),
  ]);

  const items = doc.categories.reduce((sum, category) => sum + category.items.length, 0);
  console.log(
    `PricePage: категорий — ${doc.categories.length}, позиций — ${items} → ${outputDir}`,
  );
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
