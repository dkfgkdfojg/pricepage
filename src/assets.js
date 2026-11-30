export const STYLES_CSS = `:root {
  --paper: #f7f2e8;
  --paper-raised: #efe7d8;
  --ink: #1e1b16;
  --muted: #5b5346;
  --rule: #d8cfbe;
  --rule-strong: #b7ac98;
  --accent: #87331f;
  --accent-dark: #6d2818;
  --focus: #155e52;
  --sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
}

* {
  box-sizing: border-box;
}

html {
  color-scheme: light;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 16px;
  line-height: 1.5;
  text-rendering: optimizeLegibility;
}

[hidden] {
  display: none !important;
}

.wrap {
  width: min(1080px, calc(100% - 2.5rem));
  margin-inline: auto;
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.skip-link {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 20;
  transform: translateY(-200%);
  padding: 0.6rem 0.9rem;
  background: var(--ink);
  color: var(--paper);
  font-size: 0.9rem;
  text-decoration: none;
}

.skip-link:focus {
  transform: translateY(0);
}

:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
  border-radius: 1px;
}

.masthead {
  padding: clamp(2.75rem, 7vw, 5.5rem) 0 clamp(1.25rem, 3vw, 2rem);
  border-bottom: 2px solid var(--ink);
}

.eyebrow {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 0 1.1rem;
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.19em;
  text-transform: uppercase;
}

.eyebrow span + span {
  text-align: right;
}

h1 {
  max-width: 18ch;
  margin: 0 0 0.7rem;
  font-family: var(--serif);
  font-size: clamp(2.7rem, 7.5vw, 5.4rem);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 0.94;
  text-wrap: balance;
}

.tagline {
  max-width: 48ch;
  margin: 0;
  color: var(--muted);
  font-size: clamp(1rem, 1.6vw, 1.2rem);
  line-height: 1.45;
}

.contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.1rem;
  margin: 1.4rem 0 0;
  color: var(--muted);
  font-size: 0.82rem;
  letter-spacing: 0.03em;
}

.contacts span + span::before {
  content: "·";
  margin-right: 1.1rem;
  color: var(--rule-strong);
}

.toolbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--paper);
  border-bottom: 1px solid var(--rule);
}

.toolbar-inner {
  padding: 0.9rem 0 0.7rem;
}

.search-row {
  display: flex;
  align-items: stretch;
  gap: 0.75rem;
}

.search-box {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  gap: 0.5rem;
  border-bottom: 1px solid var(--ink);
}

#q {
  flex: 1;
  min-width: 0;
  padding: 0.6rem 0.15rem;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: 1.05rem;
}

#q::placeholder {
  color: #766d5e;
  opacity: 1;
}

#q:focus-visible {
  outline-offset: 5px;
}

.clear-button,
.print-button,
.filter-tab {
  font: inherit;
  cursor: pointer;
}

.clear-button {
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--rule-strong);
  background: transparent;
  color: var(--muted);
  font-size: 0.8rem;
}

.clear-button:hover {
  border-color: var(--ink);
  color: var(--ink);
}

.print-button {
  padding: 0.55rem 1.1rem;
  border: 1px solid var(--ink);
  background: var(--ink);
  color: var(--paper);
  font-size: 0.9rem;
  letter-spacing: 0.03em;
}

.print-button:hover {
  background: var(--accent-dark);
  border-color: var(--accent-dark);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-top: 0.8rem;
}

.filter-tab {
  padding: 0.38rem 0.8rem;
  border: 1px solid var(--rule-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  font-size: 0.88rem;
  line-height: 1.3;
}

.filter-tab:hover {
  border-color: var(--ink);
}

.filter-tab[aria-pressed="true"] {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}

.tab-count {
  margin-left: 0.4em;
  font-size: 0.78em;
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}

.result-count {
  margin: 0.55rem 0 0;
  color: var(--muted);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
}

.catalog {
  padding: 0.5rem 0 2.5rem;
}

.category {
  padding: 1.8rem 0 1rem;
  border-bottom: 1px solid var(--rule);
}

.category:last-of-type {
  border-bottom: 0;
}

.category-title {
  display: flex;
  align-items: baseline;
  gap: 0.8rem;
  margin: 0 0 0.45rem;
  color: var(--muted);
  font-family: var(--sans);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.category-num {
  color: var(--accent);
  font-family: var(--serif);
  font-size: 0.92rem;
  letter-spacing: 0.04em;
}

.category-rule {
  flex: 1;
  border-top: 1px solid var(--rule);
  transform: translateY(-0.16em);
}

.category-total {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.05em;
}

.price-table {
  width: 100%;
  border-collapse: collapse;
}

.item {
  border-bottom: 1px dotted #c9bfae;
}

.item:last-child {
  border-bottom: 0;
}

.item th,
.item td {
  padding: 0.78rem 0;
  vertical-align: baseline;
  text-align: left;
  font-weight: 400;
}

.item-main {
  padding-right: 1.5rem !important;
}

.item-name {
  display: block;
  font-family: var(--serif);
  font-size: 1.2rem;
  line-height: 1.25;
}

.item-desc {
  display: block;
  max-width: 64ch;
  margin-top: 0.2rem;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.45;
}

.item-note {
  display: inline-block;
  margin-top: 0.28rem;
  color: var(--accent);
  font-size: 0.78rem;
  letter-spacing: 0.02em;
}

.item-price {
  width: 1%;
  text-align: right !important;
  white-space: nowrap;
}

.item-amount {
  display: block;
  font-family: var(--serif);
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
}

.item-duration {
  display: block;
  margin-top: 0.08rem;
  color: var(--muted);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}

.item.is-filtered-out {
  display: none;
}

.category.is-filtered-out {
  display: none;
}

.no-results {
  margin: 3rem 0 1rem;
  padding: 1.5rem 0;
  border-top: 1px solid var(--rule);
  border-bottom: 1px solid var(--rule);
  color: var(--muted);
  font-family: var(--serif);
  font-size: 1.25rem;
}

.no-results.is-filtered-out {
  display: none;
}

.empty-catalog {
  max-width: 52ch;
  padding: clamp(2rem, 6vw, 4rem) 0;
}

.empty-title {
  margin: 0 0 0.5rem;
  font-family: var(--serif);
  font-size: clamp(1.6rem, 4vw, 2.4rem);
  line-height: 1.15;
}

.empty-copy {
  margin: 0;
  color: var(--muted);
}

.empty-copy code {
  padding: 0.1em 0.3em;
  background: var(--paper-raised);
  color: var(--ink);
  font-size: 0.9em;
}

.page-foot {
  padding: 1.5rem 0 2.5rem;
  border-top: 1px solid var(--rule);
  color: var(--muted);
  font-size: 0.78rem;
  letter-spacing: 0.03em;
}

.page-foot p {
  margin: 0.15rem 0;
}

@media (hover: hover) {
  .item:hover {
    background: rgba(135, 51, 31, 0.045);
  }
}

@media (max-width: 640px) {
  .wrap {
    width: calc(100% - 1.6rem);
  }

  .masthead {
    padding-top: 2.2rem;
  }

  .eyebrow {
    font-size: 0.66rem;
    letter-spacing: 0.13em;
  }

  h1 {
    max-width: none;
    font-size: clamp(2.2rem, 12vw, 3.4rem);
  }

  .contacts {
    display: block;
  }

  .contacts span {
    display: block;
  }

  .contacts span + span::before {
    content: none;
  }

  .toolbar-inner {
    padding-top: 0.7rem;
  }

  .search-row {
    flex-wrap: wrap;
  }

  .search-box {
    flex-basis: 100%;
  }

  .print-button {
    padding: 0.45rem 0.9rem;
  }

  .item-name {
    font-size: 1.06rem;
  }

  .item-desc {
    font-size: 0.84rem;
  }

  .item-main {
    padding-right: 0.9rem !important;
  }

  .item-amount {
    font-size: 1rem;
  }
}

@media print {
  @page {
    size: A4;
    margin: 14mm 12mm;
  }

  :root {
    --paper: #fff;
    --ink: #000;
    --muted: #222;
    --rule: #bbb;
    --rule-strong: #888;
    --accent: #000;
  }

  body {
    background: #fff;
    color: #000;
    font-size: 9.5pt;
    line-height: 1.35;
  }

  .wrap {
    width: auto;
    margin: 0;
  }

  .skip-link,
  .toolbar,
  .screen-only,
  .no-results,
  .empty-copy code {
    display: none !important;
  }

  .masthead {
    padding: 0 0 5mm;
    border-bottom: 1pt solid #000;
  }

  .eyebrow {
    margin-bottom: 3mm;
    color: #000;
  }

  .eyebrow span + span {
    text-align: right;
  }

  h1 {
    margin-bottom: 3mm;
    font-size: 26pt;
    line-height: 1;
  }

  .tagline,
  .contacts {
    color: #000;
  }

  .catalog {
    padding: 3mm 0 0;
  }

  .category {
    padding: 4mm 0 2mm;
    border-bottom: 0.5pt solid #999;
    break-inside: avoid;
  }

  .category-title {
    margin-bottom: 2mm;
    color: #000;
    break-after: avoid;
  }

  .category.is-filtered-out {
    display: block !important;
  }

  .item {
    border-bottom: 0.5pt dotted #999;
    break-inside: avoid;
  }

  .item.is-filtered-out {
    display: table-row !important;
  }

  .item th,
  .item td {
    padding: 2mm 0;
  }

  .item-name {
    font-size: 11pt;
  }

  .item-desc {
    color: #222;
    font-size: 8.5pt;
  }

  .item-note {
    color: #000;
    font-size: 8pt;
  }

  .item-amount {
    font-size: 10pt;
  }

  .item-duration {
    color: #222;
    font-size: 8pt;
  }

  .page-foot {
    margin-top: 4mm;
    padding: 2mm 0 0;
    border-top: 0.5pt solid #999;
    color: #222;
    break-inside: avoid;
  }

  a {
    color: #000;
    text-decoration: none;
  }
}
`;

export const APP_JS = `(function () {
  'use strict';

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\\s+/g, ' ')
      .trim();
  }

  function tokenize(query) {
    var text = normalizeText(query);
    return text ? text.split(' ') : [];
  }

  function matches(index, query) {
    var tokens = tokenize(query);
    if (tokens.length === 0) return true;
    var haystack = normalizeText(index);
    for (var i = 0; i < tokens.length; i += 1) {
      if (haystack.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function pluralPositions(count) {
    var mod10 = count % 10;
    var mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return count + ' позиция';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return count + ' позиции';
    return count + ' позиций';
  }

  if (typeof globalThis !== 'undefined') {
    globalThis.PricePageCore = {
      normalizeText: normalizeText,
      tokenize: tokenize,
      matches: matches,
      pluralPositions: pluralPositions
    };
  }

  function init() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('.category'));
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.filter-tab'));
    var input = document.querySelector('#q');
    var clear = document.querySelector('#clear');
    var print = document.querySelector('[data-print]');
    var count = document.querySelector('#result-count');
    var empty = document.querySelector('.no-results');
    var active = 'all';

    if (print) {
      print.hidden = false;
      print.addEventListener('click', function () {
        window.print();
      });
    }

    function apply() {
      var query = input ? input.value : '';
      var total = 0;

      sections.forEach(function (section) {
        var visible = 0;
        var rows = section.querySelectorAll('.item');
        Array.prototype.forEach.call(rows, function (row) {
          var shown = matches(row.getAttribute('data-search') || '', query);
          row.classList.toggle('is-filtered-out', !shown);
          if (shown) visible += 1;
        });
        var inActive = active === 'all' || section.getAttribute('data-category') === active;
        section.classList.toggle('is-filtered-out', !inActive || visible === 0);
        if (inActive) total += visible;
      });

      if (count) count.textContent = pluralPositions(total);
      if (empty) empty.classList.toggle('is-filtered-out', total !== 0);
      if (clear) clear.hidden = normalizeText(query).length === 0;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        active = tab.getAttribute('data-target') || 'all';
        tabs.forEach(function (other) {
          other.setAttribute('aria-pressed', other === tab ? 'true' : 'false');
        });
        apply();
      });
    });

    if (input) {
      input.addEventListener('input', apply);
      input.addEventListener('search', apply);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && input.value) {
          input.value = '';
          apply();
        }
      });
    }

    if (clear) {
      clear.addEventListener('click', function () {
        if (input) {
          input.value = '';
          input.focus();
        }
        apply();
      });
    }

    window.addEventListener('beforeprint', function () {
      sections.forEach(function (section) {
        section.classList.remove('is-filtered-out');
        Array.prototype.forEach.call(section.querySelectorAll('.item'), function (row) {
          row.classList.remove('is-filtered-out');
        });
      });
      if (empty) empty.classList.add('is-filtered-out');
    });

    window.addEventListener('afterprint', apply);

    apply();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
`;
