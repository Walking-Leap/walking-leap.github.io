/* Small dependency-free charts: horizontal bars (single, grouped or ranges) and line charts.
   Every chart: values written on the marks, a hover/focus tooltip, and a table view. */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* one shared tooltip */
  var tip = null;
  function tooltip() {
    if (!tip) {
      tip = el('div', 'tooltip');
      tip.setAttribute('role', 'status');
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }
  function showTip(x, y, head, rows) {
    var t = tooltip();
    t.textContent = '';
    if (head) t.appendChild(el('div', 'tt-h', head));
    rows.forEach(function (r) {
      var row = el('div', 'tt-row');
      var k = el('span', 'tt-key');
      k.style.background = r.color;
      row.appendChild(k);
      row.appendChild(el('strong', null, r.value));
      if (r.label) row.appendChild(el('span', 'tt-lab', r.label));
      t.appendChild(row);
    });
    t.hidden = false;
    var w = t.offsetWidth, h = t.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = x + 14, top = y + 14;
    if (left + w > vw - 8) left = x - w - 14;
    if (top + h > vh - 8) top = y - h - 14;
    t.style.left = Math.max(8, left) + 'px';
    t.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }
  window.addEventListener('scroll', hideTip, { passive: true });

  function legend(series, kind) {
    var lg = el('div', 'legend');
    series.forEach(function (s) {
      var it = el('span');
      var sw = el('span', kind === 'line' ? 'ln' : 'sw');
      sw.style.background = s.color;
      it.appendChild(sw);
      it.appendChild(document.createTextNode(s.label));
      lg.appendChild(it);
    });
    return lg;
  }

  function tableView(head, rows) {
    var d = el('details');
    d.appendChild(el('summary', null, 'Table'));
    var wrap = el('div', 'scroll-x');
    var tb = el('table', 'data');
    var tr = el('tr');
    head.forEach(function (h, i) { tr.appendChild(el('th', i ? 'n' : null, h)); });
    tb.appendChild(tr);
    rows.forEach(function (r) {
      var tr2 = el('tr');
      r.forEach(function (c, i) { tr2.appendChild(el('td', i ? 'n' : null, c)); });
      tb.appendChild(tr2);
    });
    wrap.appendChild(tb);
    d.appendChild(wrap);
    return d;
  }

  /* spec: { series:[{key,label,color}], rows:[{label, bars:[{s, v, lo?, hi?, text?, note?}]}],
             max, ticks, fmt, tickFmt, unit, lab, legend (default: when 2+ series), tableHead } */
  function barChart(root, spec) {
    var byKey = {};
    spec.series.forEach(function (s) { byKey[s.key] = s; });
    var fmt = spec.fmt || function (v) { return String(v); };
    var max = spec.max;
    if (spec.lab) root.style.setProperty('--lab', spec.lab);
    var showLegend = spec.legend != null ? spec.legend : spec.series.length > 1;
    if (showLegend) root.appendChild(legend(spec.series, 'bar'));

    var bars = el('div', 'bars');
    spec.rows.forEach(function (row) {
      var r = el('div', 'brow');
      r.appendChild(el('div', 'lab', row.label));
      var track = el('div', 'btrack');
      (spec.ticks || []).forEach(function (t) {
        var g = el('div', 'gridl');
        g.style.left = (100 * t / max) + '%';
        track.appendChild(g);
      });
      row.bars.forEach(function (b) {
        var s = byKey[b.s];
        var slot = el('div', 'bslot');
        slot.tabIndex = 0;
        var isRange = b.lo != null;
        var lo = isRange ? b.lo : 0, hi = isRange ? b.hi : b.v;
        var bar = el('div', 'bar' + (isRange ? ' range' : ''));
        bar.style.left = (100 * lo / max) + '%';
        bar.style.width = Math.max(0.5, 100 * (hi - lo) / max) + '%';
        bar.style.background = s.color;
        slot.appendChild(bar);
        var text = b.text || fmt(b.v);
        var val = el('span', 'val', text);
        if (hi / max > 0.8) {
          val.className = 'val in';
          val.style.right = (100 - 100 * hi / max) + '%';
        } else {
          val.style.left = (100 * hi / max) + '%';
        }
        slot.appendChild(val);
        var lab = s.label + (b.note ? ' · ' + b.note : '');
        var show = function (x, y) { showTip(x, y, row.label, [{ color: s.color, value: text + (spec.tipUnit ? ' ' + spec.tipUnit : ''), label: lab }]); };
        slot.addEventListener('pointermove', function (e) { show(e.clientX, e.clientY); });
        slot.addEventListener('pointerleave', hideTip);
        slot.addEventListener('focus', function () {
          var rc = bar.getBoundingClientRect();
          show(rc.right, rc.top);
        });
        slot.addEventListener('blur', hideTip);
        slot.setAttribute('aria-label', row.label + ', ' + lab + ': ' + text);
        track.appendChild(slot);
      });
      r.appendChild(track);
      bars.appendChild(r);
    });
    root.appendChild(bars);

    if (spec.ticks) {
      var ax = el('div', 'axis');
      ax.appendChild(el('div'));
      var tk = el('div', 'ticks');
      spec.ticks.forEach(function (t) {
        var s = el('span', null, (spec.tickFmt || fmt)(t));
        s.style.left = (100 * t / max) + '%';
        tk.appendChild(s);
      });
      ax.appendChild(tk);
      if (spec.unit) ax.appendChild(el('div', 'unit', spec.unit));
      root.appendChild(ax);
    }

    var head = [spec.tableHead || ''].concat(spec.series.map(function (s) { return s.label; }));
    var rows = spec.rows.map(function (row) {
      return [row.label].concat(spec.series.map(function (s) {
        var b = row.bars.filter(function (x) { return x.s === s.key; })[0];
        return b ? (b.text || fmt(b.v)) : '–';
      }));
    });
    root.appendChild(tableView(head, rows));
  }

  /* spec: { series:[{label,color,data:[[x,y],...]}], xMin,xMax,yMin,yMax, xTicks,yTicks, xFmt,yFmt,
             unit, xLabel, ref:{y,label}, height, tableEvery, tableHead } */
  function lineChart(root, spec) {
    var NS = 'http://www.w3.org/2000/svg';
    var H = spec.height || 210;
    var m = { l: 46, r: 58, t: 12, b: 26 };
    var xFmt = spec.xFmt || String, yFmt = spec.yFmt || String;
    if (spec.series.length > 1) root.appendChild(legend(spec.series, 'line'));
    var holder = el('div', 'lc');
    root.appendChild(holder);

    function s(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }

    function render() {
      holder.textContent = '';
      var W = Math.max(260, holder.clientWidth || 600);
      var svg = s('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': spec.aria || '', tabindex: '0' }, holder);
      var iw = W - m.l - m.r, ih = H - m.t - m.b;
      var X = function (x) { return m.l + iw * (x - spec.xMin) / (spec.xMax - spec.xMin); };
      var Y = function (y) { return m.t + ih * (1 - (y - spec.yMin) / (spec.yMax - spec.yMin)); };

      spec.yTicks.forEach(function (t) {
        s('line', { x1: m.l, x2: m.l + iw, y1: Y(t), y2: Y(t), class: 'gl' }, svg);
        s('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end', class: 'tk' }, svg).textContent = (spec.yTickFmt || yFmt)(t);
      });
      spec.xTicks.forEach(function (t) {
        s('text', { x: X(t), y: H - 6, 'text-anchor': 'middle', class: 'tk' }, svg).textContent = (spec.xTickFmt || xFmt)(t);
      });
      if (spec.ref) {
        s('line', { x1: m.l, x2: m.l + iw, y1: Y(spec.ref.y), y2: Y(spec.ref.y), style: 'stroke: var(--ink-3); stroke-width: 1' }, svg);
        s('text', { x: m.l + 6, y: Y(spec.ref.y) - 6, class: 'tk' }, svg).textContent = spec.ref.label;
      }
      spec.series.forEach(function (se) {
        var d = se.data.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
        s('path', { d: d, class: 'series', style: 'stroke:' + se.color }, svg);
        var last = se.data[se.data.length - 1];
        s('circle', { cx: X(last[0]), cy: Y(last[1]), r: 4, class: 'dot', style: 'fill:' + se.color }, svg);
        s('text', { x: X(last[0]) + 8, y: Y(last[1]) + 4, class: 'tk', style: 'fill: var(--ink); font-weight: 600' }, svg).textContent = yFmt(last[1]);
      });

      var xh = s('line', { y1: m.t, y2: m.t + ih, class: 'xh', visibility: 'hidden' }, svg);
      var dots = spec.series.map(function (se) { return s('circle', { r: 4, class: 'dot', style: 'fill:' + se.color, visibility: 'hidden' }, svg); });
      var hit = s('rect', { x: m.l - 6, y: 0, width: iw + 12, height: H, fill: 'transparent' }, svg);
      var xs = spec.series[0].data.map(function (p) { return p[0]; });
      function nearest(clientX) {
        var r = svg.getBoundingClientRect();
        var x = spec.xMin + (clientX - r.left - m.l) / iw * (spec.xMax - spec.xMin);
        var best = 0;
        for (var i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[best] - x)) best = i;
        return best;
      }
      function show(i, cx, cy) {
        xh.setAttribute('x1', X(xs[i]));
        xh.setAttribute('x2', X(xs[i]));
        xh.setAttribute('visibility', 'visible');
        var rows = [];
        spec.series.forEach(function (se, k) {
          var p = se.data[i];
          if (!p) return;
          dots[k].setAttribute('cx', X(p[0]));
          dots[k].setAttribute('cy', Y(p[1]));
          dots[k].setAttribute('visibility', 'visible');
          rows.push({ color: se.color, value: yFmt(p[1]) + (spec.unit ? ' ' + spec.unit : ''), label: se.label });
        });
        showTip(cx, cy, (spec.xLabel || '') + xFmt(xs[i]), rows);
      }
      function hide() {
        xh.setAttribute('visibility', 'hidden');
        dots.forEach(function (d) { d.setAttribute('visibility', 'hidden'); });
        hideTip();
      }
      hit.addEventListener('pointermove', function (e) { show(nearest(e.clientX), e.clientX, e.clientY); });
      hit.addEventListener('pointerleave', hide);
      var ki = xs.length - 1;
      function keyShow() {
        var r = svg.getBoundingClientRect();
        show(ki, r.left + X(xs[ki]), r.top + m.t);
      }
      svg.addEventListener('focus', keyShow);
      svg.addEventListener('blur', hide);
      svg.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        ki = Math.max(0, Math.min(xs.length - 1, ki + (e.key === 'ArrowRight' ? 1 : -1)));
        keyShow();
        e.preventDefault();
      });
    }
    render();
    var timer;
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(render, 120); });

    var every = spec.tableEvery || 1;
    var n = spec.series[0].data.length;
    var head = [spec.tableHead || 'x'].concat(spec.series.map(function (se) { return se.label; }));
    var rows = [];
    for (var i = 0; i < n; i++) {
      if (i % every !== every - 1 && i !== n - 1) continue;
      rows.push([xFmt(spec.series[0].data[i][0])].concat(spec.series.map(function (se) { return se.data[i] ? yFmt(se.data[i][1]) : '–'; })));
    }
    root.appendChild(tableView(head, rows));
  }

  window.WLCharts = { barChart: barChart, lineChart: lineChart };
})();
