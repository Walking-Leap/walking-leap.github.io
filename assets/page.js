/* The page's charts, videos and the citation's copy button. */
(function () {
  'use strict';
  if (/[?&]final\b/.test(location.search)) document.documentElement.classList.add('final');

  var C = window.WLCharts;
  var $ = function (id) { return document.getElementById(id); };
  /* This file serves the landing page and the subpages (rwm/, supermimic/). A chart is drawn only
     if its container is on the page (and charts.js is loaded); otherwise it is skipped silently. */
  function draw(kind, id, spec) {
    var el = $(id);
    if (!el || !C || typeof C[kind] !== 'function') return false;
    C[kind](el, spec);
    return true;
  }
  var bar = function (id, spec) { return draw('barChart', id, spec); };
  var line = function (id, spec) { return draw('lineChart', id, spec); };
  /* The site's root, from this script's own address, so media paths work from any folder depth. */
  var ROOT = (function () {
    var me = document.currentScript;
    var m = me && me.src ? /^(.*\/)assets\/page\.js(?:[?#].*)?$/.exec(me.src) : null;
    return m ? m[1] : '';
  })();
  var PPO = { key: 'ppo', label: 'PPO', color: 'var(--ppo)' };
  var RWM = { key: 'rwm', label: 'RWM', color: 'var(--rwm)' };
  var RWMU = { key: 'rwmu', label: 'RWM-U', color: 'var(--rwmu)' };
  var pct = function (v) { return v + '%'; };
  var plain = function (v) { return String(v); };

  /* ---------- SuperMimic on the hand (Brik): his evaluation at iteration 20,000 ---------- */
  /* Needs data-brik-run.js loaded before this file; without it (or without its fields) the block is skipped. */
  var R = window.BRIK_RUN, F = R && R.final;
  if (R && F) {
  var SM = { key: 'sm', label: 'SuperMimic-style (world model)', color: 'var(--sm)' };
  var ST = { key: 'ppo', label: 'PPO teachers → student', color: 'var(--ppo)' };
  var mm = function (v) { return v.toFixed(1); };
  var dg = function (v) { return v.toFixed(1); };
  bar('ch-sm-speed', {
    series: [SM, ST], tableHead: 'Key held',
    rows: [
      { label: 'Forward (W)', bars: [{ s: 'sm', v: Math.abs(F.forward_mm_s) }, { s: 'ppo', v: 31.2 }] },
      { label: 'Back (S)', bars: [{ s: 'sm', v: Math.abs(F.back_mm_s) }, { s: 'ppo', v: 5.7 }] },
      { label: 'Left (A)', bars: [{ s: 'sm', v: Math.abs(F.left_mm_s) }, { s: 'ppo', v: 3.4 }] },
      { label: 'Right (D)', bars: [{ s: 'sm', v: Math.abs(F.right_mm_s) }, { s: 'ppo', v: 2.5 }] }
    ],
    max: 40, ticks: [0, 10, 20, 30, 40], fmt: mm, tickFmt: plain, unit: 'mm/s', tipUnit: 'mm/s', lab: '96px'
  });
  bar('ch-sm-turn', {
    series: [SM, ST], tableHead: 'Key held',
    rows: [
      { label: 'Turn left (Q)', bars: [{ s: 'sm', v: Math.abs(F.turn_left_deg_s) }, { s: 'ppo', v: 5.5 }] },
      { label: 'Turn right (E)', bars: [{ s: 'sm', v: Math.abs(F.turn_right_deg_s) }, { s: 'ppo', v: 3.1 }] }
    ],
    max: 16, ticks: [0, 4, 8, 12, 16], fmt: dg, tickFmt: plain, unit: '°/s', tipUnit: '°/s', lab: '96px'
  });
  var kfmt = function (v) { return v === 0 ? '0' : (v / 1000) + 'k'; };
  var ifmt = function (v) { return v.toLocaleString('en-US'); };
  line('ch-sm-fwd', {
    series: [{ label: 'Forward speed', color: 'var(--sm)', data: R.forward }],
    xMin: 0, xMax: 20000, xTicks: [0, 5000, 10000, 15000, 20000], xFmt: ifmt, xTickFmt: kfmt, xLabel: 'Iteration ',
    yMin: 0, yMax: 40, yTicks: [0, 10, 20, 30, 40], yFmt: function (v) { return v.toFixed(1); }, yTickFmt: plain,
    unit: 'mm/s', ref: { y: 31.2, label: 'PPO student: 31.2' }, tableHead: 'Iteration',
    aria: 'Forward speed with W held, during training, from 1.7 mm/s at iteration 1,000 to 26.0 at 20,000'
  });
  line('ch-sm-wm', {
    series: [{ label: 'World-model loss', color: 'var(--sm)', data: R.loss }],
    xMin: 0, xMax: 20000, xTicks: [0, 5000, 10000, 15000, 20000], xFmt: ifmt, xTickFmt: kfmt, xLabel: 'Iteration ',
    yMin: 0, yMax: 0.25, yTicks: [0, 0.1, 0.2], yFmt: function (v) { return v.toFixed(3); },
    yTickFmt: function (v) { return v === 0 ? '0' : v.toFixed(1); },
    tableEvery: 20, tableHead: 'Iteration',
    aria: 'World-model training loss, from 0.216 at iteration 50 to 0.035 at 20,000'
  });
  }

  /* ---------- RWM ---------- */
  bar('ch-rwm-falls', {
    series: [PPO, RWM], tableHead: 'Policy',
    rows: [
      { label: 'PPO, the starting walker', bars: [{ s: 'ppo', v: 1.8 }] },
      { label: 'Same PPO run, in the simulator', bars: [{ s: 'ppo', v: 0 }] },
      { label: 'RWM, 4 variants', bars: [{ s: 'rwm', lo: 32, hi: 72, text: '32–72%', note: 'λ 1 or 10, imitation dropped or rebuilt' }] },
      { label: 'RWM + 1 round of its data loop', bars: [{ s: 'rwm', v: 90 }] }
    ],
    max: 100, ticks: [0, 25, 50, 75, 100], fmt: pct, unit: 'hands fallen in a 15 s walk', lab: '200px'
  });
  bar('ch-rwm-kicks', {
    series: [{ key: 'none', label: 'No policy', color: 'var(--neutral)' }, PPO, RWM], tableHead: 'Policy',
    rows: [
      { label: 'Holding still', bars: [{ s: 'none', v: 23 }] },
      { label: 'PPO, in the simulator', bars: [{ s: 'ppo', v: 0 }] },
      { label: 'RWM', bars: [{ s: 'rwm', v: 39 }] },
      { label: 'RWM after 3 loop rounds', bars: [{ s: 'rwm', v: 19 }] }
    ],
    max: 50, ticks: [0, 25, 50], fmt: pct, unit: 'hands fallen after a 0.5 m/s kick', lab: '200px'
  });

  /* ---------- RWM-U ---------- */
  bar('ch-u-tilt', {
    series: [
      { key: 'sim', label: 'Simulator data only (RWM)', color: 'var(--rwm)' },
      { key: 'mix', label: '80% simulator + 20% real (RWM-U)', color: 'var(--rwmu)' }
    ], tableHead: 'Held-out real walks',
    rows: [
      { label: 'Table A, held-out walks', bars: [{ s: 'sim', v: 2.57 }, { s: 'mix', v: 1.15 }] },
      { label: 'Table B, never seen', bars: [{ s: 'sim', v: 1.45 }, { s: 'mix', v: 0.68 }] }
    ],
    max: 3.2, ticks: [0, 1, 2, 3], fmt: function (v) { return v.toFixed(2) + '°'; }, tickFmt: function (v) { return v + '°'; },
    unit: 'error in tilt, 1 s ahead', lab: '170px'
  });
  bar('ch-u-lambda', {
    series: [PPO, RWMU], tableHead: 'Policy',
    rows: [
      { label: 'PPO, the fast walker', bars: [{ s: 'ppo', v: 0.6 }] },
      { label: 'RWM-U, λ = 0 (no penalty)', bars: [{ s: 'rwmu', v: 18.9 }] },
      { label: 'λ = 10', bars: [{ s: 'rwmu', v: 31.8 }] },
      { label: 'λ = 30', bars: [{ s: 'rwmu', v: 10.4 }] },
      { label: 'λ = 100', bars: [{ s: 'rwmu', v: 3.1, note: '55.7 of 65 mm/s' }] }
    ],
    max: 40, ticks: [0, 10, 20, 30, 40], fmt: pct, unit: 'hands fallen in a 15 s walk', lab: '200px'
  });
  function realChart(id, vals, spec) {
    spec.series = [PPO, RWMU];
    spec.legend = false;
    spec.tableHead = 'Walker';
    spec.lab = '104px';
    spec.rows = [
      { label: 'PPO · table A', bars: [{ s: 'ppo', v: vals[0] }] },
      { label: 'PPO · table B', bars: [{ s: 'ppo', v: vals[1] }] },
      { label: 'RWM-U', bars: [{ s: 'rwmu', v: vals[2] }] }
    ];
    bar(id, spec);
  }
  realChart('ch-real-roll', [0.42, 0.39, 0.31], { max: 0.5, ticks: [0, 0.25, 0.5], fmt: function (v) { return v.toFixed(2); }, tickFmt: plain, unit: 'rad/s', tipUnit: 'rad/s' });
  realChart('ch-real-tilt', [12.0, 11.1, 9.9], { max: 15, ticks: [0, 5, 10, 15], fmt: function (v) { return v.toFixed(1) + '°'; }, tickFmt: function (v) { return v + '°'; } });
  realChart('ch-real-turn', [77, 63, 47], { max: 125, ticks: [0, 50, 100], fmt: pct, unit: 'of the asked rate' });

  /* ---------- videos play only while on screen ---------- */
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids = document.querySelectorAll('video[data-auto]');
  if (still || !('IntersectionObserver' in window)) {
    vids.forEach(function (v) { v.controls = true; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* ---------- the three videos at the top: a slot shows its file once it exists ---------- */
  document.querySelectorAll('.slot[data-video]').forEach(function (slot) {
    var v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'metadata';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.addEventListener('loadedmetadata', function () {
      slot.classList.add('has-video');
      if (still) { v.controls = true; return; }
      if (io) { io.observe(v); return; } /* like the others: plays only while on screen */
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener('error', function () { v.remove(); });
    v.src = slot.getAttribute('data-video');
    slot.querySelector('.frame').appendChild(v);
  });

  /* ---------- click anywhere: the hand answers with an emoji ---------- */
  var HANDS = [
    ['thumbs-up', '👍'], ['peace', '✌️'], ['point', '☝️'], ['rock', '🤘'], ['call-me', '🤙'],
    ['vulcan', '🖖'], ['wave', '👋'], ['ok', '👌'], ['fist', '✊']
  ];
  HANDS.forEach(function (h) { var im = new Image(); im.src = ROOT + 'media/emoji/' + h[0] + '.png'; });
  var lastHand = -1;
  var SKIP = 'a, button, input, textarea, select, summary, label, video, iframe, svg, canvas, .stl-view, .bslot, .tooltip, [role="button"]';
  var deg = function (a, b) { return (a + Math.random() * (b - a)).toFixed(1) + 'deg'; };
  document.addEventListener('click', function (e) {
    if (e.button !== 0) return;
    if (e.target.closest && e.target.closest(SKIP)) return;
    if (window.getSelection && String(window.getSelection()).length > 0) return;
    var k;
    do { k = Math.floor(Math.random() * HANDS.length); } while (k === lastHand);
    lastHand = k;
    var pop = document.createElement('div');
    pop.className = 'hand-pop';
    pop.style.left = e.clientX + 'px';
    pop.style.top = e.clientY + 'px';
    pop.style.setProperty('--r0', deg(-30, -10));
    pop.style.setProperty('--r1', deg(-4, 12));
    pop.style.setProperty('--r2', deg(-10, 4));
    var img = document.createElement('img');
    img.src = ROOT + 'media/emoji/' + HANDS[k][0] + '.png';
    img.alt = '';
    var emo = document.createElement('span');
    emo.className = 'emo';
    emo.textContent = HANDS[k][1];
    pop.appendChild(img);
    pop.appendChild(emo);
    document.body.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1250);
  });

  /* ---------- copy the BibTeX ---------- */
  document.querySelectorAll('.bib button').forEach(function (b) {
    b.addEventListener('click', function () {
      var pre = b.parentNode.querySelector('pre');
      if (!pre || !navigator.clipboard) return;
      navigator.clipboard.writeText(pre.textContent).then(function () {
        b.textContent = 'Copied';
        setTimeout(function () { b.textContent = 'Copy'; }, 1500);
      });
    });
  });
})();
