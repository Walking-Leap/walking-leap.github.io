/* Brik's benchmark charts (SuperMimic, PPO, SAC, TD3 on the same task and budget).
   Data: assets/data-brik-bench.js, written by scripts/export_site_data.py in
   github.com/BrikHMP18/comp-765-project, and assets/data-brik-eff.js, copied by hand
   from the report's tables. Kept apart from page.js so the two of us do not edit the
   same file. Every chart is drawn only if its element is on the page. */
(function () {
  'use strict';
  var C = window.WLCharts, B = window.BRIK_BENCH, E = window.BRIK_EFF;
  var $ = function (id) { return document.getElementById(id); };
  if (!C) return;

  var SM = { key: 'supermimic', label: 'SuperMimic', color: 'var(--sm)' };
  var PPO = { key: 'ppo', label: 'PPO', color: 'var(--ppo)' };
  var M = [
    SM, PPO,
    { key: 'fastsac', label: 'FastSAC', color: '#1c6f6a' },
    { key: 'sac', label: 'SAC', color: '#5fb3ad' },
    { key: 'fasttd3', label: 'FastTD3', color: '#7458a6' },
    { key: 'td3', label: 'TD3', color: '#a08ccb' }
  ];
  /* the two runs that are shown the clip directly: read apart from the other six */
  var REF = [
    { key: 'fasttd3_ref', label: 'FastTD3+Ref', color: '#b0347f' },
    { key: 'td3_ref', label: 'TD3+Ref', color: '#de8fbf' }
  ];
  var two = function (v) { return v.toFixed(2); };
  var one = function (v) { return v.toFixed(1); };
  var plain = function (v) { return String(v); };

  if (B && $('ch-bk-curves')) {
    C.lineChart($('ch-bk-curves'), {
      series: M.concat(REF).filter(function (m) { return B.curves[m.key]; })
        .map(function (m) { return { label: m.label, color: m.color, data: B.curves[m.key] }; }),
      xMin: 0, xMax: 4, xTicks: [0, 1, 2, 3, 4], xFmt: function (v) { return v.toFixed(2) + ' h'; },
      xTickFmt: plain, xLabel: 'H100 hours ',
      yMin: 0, yMax: 1, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: two, yTickFmt: plain,
      unit: '', tableHead: 'H100 hours', tableEvery: 4, height: 250,
      aria: 'Score during training over four H100 hours, eight runs: PPO leads for most of the budget, SuperMimic reaches it by the end'
    });
  }

  if (B && $('ch-bk-final')) {
    var NOM = { key: 'nom', label: 'Nominal hand (trained on)', color: 'var(--ink-2)' };
    var RAN = { key: 'ran', label: 'Randomized hand', color: 'var(--ink-3)' };
    /* The data file keeps three decimals, so a value ending in 5 can print one hundredth
       off the report's table (which rounds the unrounded score). Labels as in the report. */
    var AS_PRINTED = { 'fasttd3.randomized': '0.11' };
    var bar = function (m, f, which, s) {
      var b = { s: s, v: f[which].score, note: f[which].fallen + ' of 192 hands fell' };
      if (AS_PRINTED[m.key + '.' + which]) b.text = AS_PRINTED[m.key + '.' + which];
      return b;
    };
    var rows = M.concat(REF).filter(function (m) { return B.final[m.key]; }).map(function (m) {
      var f = B.final[m.key];
      return { label: m.label, bars: [bar(m, f, 'nominal', 'nom'), bar(m, f, 'randomized', 'ran')] };
    });
    C.barChart($('ch-bk-final'), {
      series: [NOM, RAN], tableHead: 'Method', rows: rows,
      max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], fmt: two, tickFmt: plain, unit: 'score', tipUnit: '', lab: '104px'
    });
  }

  /* ---------- efficiency: the clock against simulator steps ---------- */
  if (E) {
    var by = {};
    E.efficiency.forEach(function (r) { by[r[0]] = r; });
    var s = by['SuperMimic'], p = by['PPO'];
    var S2 = { key: 'sm', label: 'SuperMimic', color: 'var(--sm)' };
    var P2 = { key: 'ppo', label: 'PPO', color: 'var(--ppo)' };
    if ($('ch-bk-hours')) {
      C.barChart($('ch-bk-hours'), {
        series: [S2, P2], tableHead: 'Key',
        rows: [
          { label: 'Forward', bars: [{ s: 'sm', v: s[3] }, { s: 'ppo', v: p[3] }] },
          { label: 'Back', bars: [{ s: 'sm', v: s[5] }, { s: 'ppo', v: p[5] }] }
        ],
        max: 3, ticks: [0, 1, 2, 3], fmt: function (v) { return one(v) + ' h'; }, tickFmt: plain,
        unit: 'H100 hours to first reach 90% of the clip', lab: '70px'
      });
    }
    if ($('ch-bk-steps')) {
      C.barChart($('ch-bk-steps'), {
        series: [S2, P2], tableHead: 'Key',
        rows: [
          { label: 'Forward', bars: [{ s: 'sm', v: s[4], note: 'a tie at the spacing of PPO’s tests' }, { s: 'ppo', v: p[4], note: 'a tie at the spacing of PPO’s tests' }] },
          { label: 'Back', bars: [{ s: 'sm', v: s[6] }, { s: 'ppo', v: p[6] }] }
        ],
        max: 200, ticks: [0, 50, 100, 150, 200], fmt: function (v) { return v + ' M'; }, tickFmt: plain,
        unit: 'million simulator steps to first reach 90% of the clip', lab: '70px'
      });
    }
    if ($('ch-bk-iter')) {
      C.barChart($('ch-bk-iter'), {
        series: [{ key: 'it', label: 'Share of one iteration', color: 'var(--sm)' }], tableHead: 'Phase',
        rows: E.iteration.map(function (r) { return { label: r[0], bars: [{ s: 'it', v: r[1] }] }; }),
        max: 50, ticks: [0, 10, 20, 30, 40, 50], fmt: function (v) { return v + '%'; },
        unit: 'of one iteration (0.60 s)', lab: '200px'
      });
    }
  }
})();
