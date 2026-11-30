(function () {
  'use strict';

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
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
