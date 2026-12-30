/* Pruitt Contractor Services — quick-quote tool.
   All ranges are 2026 central-Indiana MARKET ranges, labeled as estimates on-page.
   Pruitt publishes no roll-off pricing; the only company price in this tool is the
   Dumpster-in-a-Bag at $150, published by Pruitt on their own Facebook page (Dec 2026).
   Every node is resolved ONCE at init into a cache (Clouser lesson, 2026-12-29):
   render() and handlers only mutate cached nodes. */
(function () {
  var cfg = JSON.parse(document.getElementById('quote-config').textContent);
  var ids = ['panel-dumpster','panel-clearing','panel-tree','d-size','d-period','d-material',
    'c-acres','c-density','t-count','t-size','t-stump','m-primary','m-secondary','m-source',
    'quote-card','quote-range','quote-basis','ballpark_range','attach-summary','service','details'];
  var el = {};
  ids.forEach(function (id) { el[id] = document.getElementById(id); });
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.cond-chip'));
  var state = { mode: 'dumpster' };

  function round(v, step) { return Math.round(v / step) * step; }
  function money(v) { return '$' + v.toLocaleString('en-US'); }
  function lookup(list, key) { for (var i = 0; i < list.length; i++) { if (list[i].key === key) return list[i]; } return list[0]; }

  function compute() {
    if (state.mode === 'dumpster') {
      var s = lookup(cfg.dumpster.sizes, el['d-size'].value);
      if (s.flat) {
        return { primary: s.label, secondary: 'Bag, delivery & pickup included',
          range: money(s.flat), basis: 'That is Pruitt\u2019s own published price \u2014 posted on their Facebook page in December 2026. One price: the bag, delivery, and pickup when you\u2019re done.',
          source: 'Published company price \u00b7 Pruitt Contractor Services Facebook post, Dec 2026', service: 'Roll-off dumpster service' };
      }
      var p = lookup(cfg.dumpster.periods, el['d-period'].value);
      var mt = lookup(cfg.dumpster.materials, el['d-material'].value);
      var lo = round(s.low * p.mult * mt.mult, 25), hi = round(s.high * p.mult * mt.mult, 25);
      return { primary: s.label, secondary: p.label + ' \u00b7 ' + mt.label,
        range: money(lo) + ' \u2013 ' + money(hi),
        basis: 'Market-range estimate for a ' + s.label.toLowerCase() + ' roll-off: base ' + money(s.low) + '\u2013' + money(s.high) + ' (delivery, pickup, standard rental, typical disposal), adjusted for rental length and material weight. Pruitt publishes no roll-off prices \u2014 your exact quote is free.',
        source: '2026 central-Indiana market ranges \u00b7 formulas shown below', service: 'Roll-off dumpster service' };
    }
    if (state.mode === 'clearing') {
      var a = parseFloat(el['c-acres'].value), d = lookup(cfg.clearing.densities, el['c-density'].value);
      var lo2 = round(a * cfg.clearing.acreLow * d.mult, 50), hi2 = round(a * cfg.clearing.acreHigh * d.mult, 50);
      return { primary: a + (a === 1 ? ' acre' : ' acres'), secondary: d.label,
        range: money(lo2) + ' \u2013 ' + money(hi2),
        basis: 'Market-range estimate: ' + money(cfg.clearing.acreLow) + '\u2013' + money(cfg.clearing.acreHigh) + ' per acre, adjusted for cover (' + d.label.toLowerCase() + ' \u00d7' + d.mult + '). Stumps, hauling distance, and access move the real number \u2014 the exact quote is free, after a look at the land.',
        source: '2026 central-Indiana market ranges \u00b7 formulas shown below', service: 'Land clearing' };
    }
    var n = parseInt(el['t-count'].value, 10) || 0;
    var ts = lookup(cfg.tree.sizes, el['t-size'].value);
    if (n === 0) {
      return { primary: '0 trees', secondary: ts.label, range: 'Add a tree to see your quick quote',
        basis: 'Step the count up and the quick quote builds itself.', source: 'Pick a size class and start counting', service: 'Tree removal' };
    }
    var lo3 = n * ts.low, hi3 = n * ts.high, extra = '';
    if (el['t-stump'].checked) { lo3 += n * cfg.tree.stumpLow; hi3 += n * cfg.tree.stumpHigh; extra = ' + stump grinding'; }
    lo3 = round(lo3, 25); hi3 = round(hi3, 25);
    return { primary: n + (n === 1 ? ' tree' : ' trees'), secondary: ts.label + extra,
      range: money(lo3) + ' \u2013 ' + money(hi3),
      basis: 'Market-range estimate: ' + money(ts.low) + '\u2013' + money(ts.high) + ' per ' + ts.label.toLowerCase() + ' tree, removal and haul-away' + (el['t-stump'].checked ? ', plus stump grinding at ' + money(cfg.tree.stumpLow) + '\u2013' + money(cfg.tree.stumpHigh) + ' per stump' : '') + '. Power lines, lean, and tight yards move the real number \u2014 the exact quote is free.',
      source: '2026 central-Indiana market ranges \u00b7 formulas shown below', service: 'Tree removal' };
  }

  function render() {
    var r = compute();
    el['m-primary'].textContent = r.primary;
    el['m-secondary'].textContent = r.secondary;
    el['m-source'].textContent = r.source;
    el['quote-range'].textContent = r.range;
    el['quote-basis'].textContent = r.basis;
    el['quote-card'].classList.add('ready');
    el['ballpark_range'].value = r.range;
    el['attach-summary'].hidden = false;
    el['attach-summary'].textContent = 'Attached from the tool: ' + r.primary + ' \u00b7 ' + r.secondary + ' \u00b7 Quick quote: ' + r.range;
    el['service'].value = r.service;
  }

  function setMode(m) {
    state.mode = m;
    modeBtns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === m); });
    el['panel-dumpster'].style.display = m === 'dumpster' ? '' : 'none';
    el['panel-clearing'].style.display = m === 'clearing' ? '' : 'none';
    el['panel-tree'].style.display = m === 'tree' ? '' : 'none';
    render();
  }
  modeBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  ['d-size','d-period','d-material','c-acres','c-density','t-size'].forEach(function (id) {
    el[id].addEventListener('change', render); el[id].addEventListener('input', render);
  });
  el['t-stump'].addEventListener('change', render);

  var qEl = document.getElementById('t-count-q');
  document.getElementById('t-minus').addEventListener('click', function () {
    var v = Math.max(0, (parseInt(el['t-count'].value, 10) || 0) - 1);
    el['t-count'].value = v; qEl.textContent = v; render();
  });
  document.getElementById('t-plus').addEventListener('click', function () {
    var v = Math.min(25, (parseInt(el['t-count'].value, 10) || 0) + 1);
    el['t-count'].value = v; qEl.textContent = v; render();
  });

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var on = c.getAttribute('aria-pressed') === 'true';
      c.setAttribute('aria-pressed', String(!on));
      var notes = chips.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })
        .map(function (x) { return x.getAttribute('data-chip'); });
      el['details'].value = notes.length ? 'Notes: ' + notes.join('; ') + '.' : '';
    });
  });

  var form = document.getElementById('estimate-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelector('.form-success').classList.add('show');
    form.querySelector('.form-success').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  render();
})();
