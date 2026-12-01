/* Lacrosse Board pages: the moving play in the hero, the field explorer,
   and quiet scroll reveals. Fields come from fields.js, which is exported
   from the app's own field specs, so every line is where the app draws it. */
(function () {
  'use strict';
  var F = window.LAX_FIELDS;
  var JA = (document.documentElement.lang || '').indexOf('ja') === 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  var C = {
    surround: '#1F3D2B', turf: '#2E6B45', line: '#FFFFFF', goal: '#FF8A1F',
    a: '#1E6FE0', b: '#D93A3A', ball: '#FFD21F', ballOutline: '#3A2E00',
    accent: '#3DDC84', rec: '#E5484D', text: '#F2F4F3', muted: '#9AA39E'
  };
  var FONT = "Inter,'Noto Sans JP',system-ui,sans-serif";

  /* ---------- header + reveal ---------- */
  var top = document.querySelector('.top');
  if (top) {
    var onScroll = function () { top.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
  if (!F) return;

  /* ---------- drawing helpers ---------- */
  function fieldMarkup(f) {
    var p = f.paths;
    return '<rect x="0" y="0" width="' + f.w + '" height="' + f.l + '" fill="' + C.turf + '"/>' +
      '<path d="' + p.normal + '" fill="none" stroke="#fff" stroke-width="0.22"/>' +
      '<path d="' + p.heavy + '" fill="none" stroke="#fff" stroke-width="0.4"/>' +
      '<path d="' + p.boundary + '" fill="none" stroke="#fff" stroke-width="0.36"/>' +
      (p.fill ? '<path d="' + p.fill + '" fill="#fff"/>' : '') +
      '<path d="' + p.goals + '" fill="none" stroke="' + C.goal + '" stroke-width="0.3"/>';
  }
  function labelSize(label) {
    return [1.7, 1.7, 1.45, 1.15, 0.95][Math.min(label.length, 4)];
  }
  function pieceInner(kind, team, label) {
    if (kind === 'ball') {
      return '<circle r="0.9" fill="' + C.ball + '" stroke="' + C.ballOutline + '" stroke-width="0.2"/>';
    }
    var fill = team === 'b' ? C.b : C.a;
    var s = '<circle r="1.9" fill="' + fill + '" stroke="#fff" stroke-width="0.22"/>';
    if (label) {
      s += '<text y="' + (labelSize(label) * 0.36).toFixed(2) + '" text-anchor="middle" font-size="' + labelSize(label) +
        '" font-weight="700" fill="#fff" style="font-family:' + FONT + '">' + label + '</text>';
    }
    return s;
  }
  function el(tag, attrs, html) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html) n.innerHTML = html;
    return n;
  }

  /* ---------- hero: a play recorded move by move ---------- */
  var hero = document.getElementById('hero-board');
  if (hero) buildHero(hero);

  function buildHero(host) {
    var f = F.mensFull;
    var preset = f.presets.filter(function (p) { return p.id === '1-3-2'; })[0];
    var S = 6.2, OX = 9, OY = 100;
    var t = JA
      ? { title: '新しいプレー', field: '男子フル', moves: ['動かす', '描く', '消す', '駒'], rec: '録画中' }
      : { title: 'New play', field: "Men's full", moves: ['Move', 'Draw', 'Erase', 'Pieces'], rec: 'Recording' };

    var svg = el('svg', { viewBox: '0 0 390 844', role: 'img', 'aria-label': JA
      ? '駒を動かしてプレーを記録していくアプリの画面'
      : 'The app recording a play as pieces are moved' });
    svg.innerHTML =
      '<rect width="390" height="844" fill="#101613"/>' +
      // status bar
      '<text x="40" y="35" font-size="16" font-weight="600" fill="#fff" style="font-family:' + FONT + '">9:41</text>' +
      '<g fill="#fff"><rect x="300" y="25" width="3.5" height="6" rx="1"/><rect x="306" y="22.5" width="3.5" height="8.5" rx="1"/><rect x="312" y="20" width="3.5" height="11" rx="1"/><rect x="318" y="17.5" width="3.5" height="13.5" rx="1"/>' +
      '<rect x="330" y="18" width="24" height="12" rx="3.5" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="332" y="20" width="18" height="8" rx="2"/><rect x="355.5" y="22" width="2" height="4" rx="1" fill-opacity=".5"/></g>' +
      // app bar
      '<text x="18" y="72" font-size="16" font-weight="700" fill="' + C.text + '" style="font-family:' + FONT + '">' + t.title + '</text>' +
      '<text x="18" y="89" font-size="11.5" fill="' + C.muted + '" style="font-family:' + FONT + '">' + t.field + '</text>' +
      '<g fill="none" stroke="' + C.text + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M268 66 l-5 5 5 5 M263 71 h11 a6 6 0 0 1 0 12 h-4"/>' +
      '<path d="M302 66 l5 5 -5 5 M307 71 h-11 a6 6 0 0 0 0 12 h4" stroke-opacity=".35"/>' +
      '<circle cx="334" cy="76" r="9"/><path d="M331 73.5 a3 3 0 1 1 4 2.8 c-1 .4 -1 1 -1 2"/><circle cx="334" cy="81.2" r=".4" fill="' + C.text + '"/>' +
      '<path d="M356 70 h16 M356 82 h16"/><circle cx="361" cy="70" r="2.6" fill="#101613"/><circle cx="367" cy="82" r="2.6" fill="#101613"/></g>' +
      // board
      '<g id="hb-board" transform="translate(' + OX + ',' + OY + ') scale(' + S + ')">' +
      '<clipPath id="hb-clip"><rect x="0" y="0" width="' + f.w + '" height="' + f.l + '"/></clipPath>' +
      '<g clip-path="url(#hb-clip)">' + fieldMarkup(f) + '</g>' +
      '<g id="hb-lines"></g><g id="hb-pieces"></g>' +
      '<circle id="hb-flash" cx="30.6" cy="10.9" r="1" fill="none" stroke="' + C.ball + '" stroke-width="0.35" opacity="0"/>' +
      '<rect id="hb-rec" x="-0.15" y="-0.15" width="' + (f.w + 0.3) + '" height="' + (f.l + 0.3) + '" fill="none" stroke="' + C.rec + '" stroke-width="0.32" opacity="0"/>' +
      '</g>' +
      // transport row
      '<g fill="none" stroke="' + C.text + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".55">' +
      '<path d="M18 740 l10 7 -10 7 z" fill="' + C.text + '" stroke="none"/>' +
      '<path d="M78 742 h12 l-3 -3 M90 752 h-12 l3 3"/>' +
      '<path d="M108 741 h12 M111 741 v-2 h6 v2 M110 741 l1 14 h6 l1 -14"/></g>' +
      '<text x="44" y="752" font-size="12.5" font-weight="700" fill="' + C.text + '" opacity=".55" style="font-family:' + FONT + '">1x</text>' +
      '<g id="hb-chips"></g>' +
      // toolbar
      '<rect x="0" y="776" width="390" height="68" fill="#161D19"/>' +
      '<g id="hb-tools" style="font-family:' + FONT + '" font-size="10" text-anchor="middle"></g>' +
      '<circle id="hb-ring" cx="352" cy="806" r="23" fill="none" stroke="' + C.rec + '" stroke-width="2" opacity="0"/>' +
      '<circle cx="352" cy="806" r="19" fill="none" stroke="#fff" stroke-width="2.5"/>' +
      '<circle id="hb-btn" cx="352" cy="806" r="14.5" fill="' + C.rec + '"/>' +
      '<rect x="128" y="834" width="134" height="4.5" rx="2.25" fill="#fff" opacity=".9"/>';
    host.appendChild(svg);

    // toolbar items
    var tools = svg.querySelector('#hb-tools');
    var icons = [
      '<path d="M0 -7 v14 M-7 0 h14 M0 -7 l-2.5 2.5 M0 -7 l2.5 2.5 M0 7 l-2.5 -2.5 M0 7 l2.5 -2.5 M-7 0 l2.5 -2.5 M-7 0 l2.5 2.5 M7 0 l-2.5 -2.5 M7 0 l-2.5 2.5"/>',
      '<path d="M-6 6 l2 -6 8 -8 4 4 -8 8 z"/>',
      '<path d="M-7 4 l7 -9 6 5 -6 7 h-5 z M-1 7 h8"/>',
      '<circle cx="-3" cy="-2" r="3.2"/><circle cx="4" cy="3" r="3.2"/>'
    ];
    t.moves.forEach(function (name, i) {
      var x = 38 + i * 62, on = i === 0;
      tools.insertAdjacentHTML('beforeend',
        (on ? '<rect x="' + (x - 20) + '" y="788" width="40" height="22" rx="11" fill="' + C.accent + '"/>' : '') +
        '<g transform="translate(' + x + ',799)" fill="none" stroke="' + (on ? '#06200F' : C.text) + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="' + (on ? 1 : 0.7) + '">' + icons[i] + '</g>' +
        '<text x="' + x + '" y="826" fill="' + (on ? C.text : C.muted) + '">' + name + '</text>');
    });

    // pieces
    var layer = svg.querySelector('#hb-pieces');
    var nodes = {}, home = {};
    preset.pieces.forEach(function (p) {
      var id = p[0];
      if (p[1] === 'ball') return;
      home[id] = [p[4], p[5]];
      var g = el('g', {}, pieceInner(p[1], p[2], p[3]));
      layer.appendChild(g);
      nodes[id] = g;
    });
    var ballNode = el('g', {}, pieceInner('ball'));
    layer.appendChild(ballNode);

    var BALL_OFF = [1.55, 1.35];
    var GOAL = [30.6, 10.9];
    var STEPS = [
      { dur: 1000, moves: { a7: [42.5, 20.2], b7: [40.3, 22.6] }, runs: [['a7', [40, 29], [43.5, 25], [42.5, 20.2]]] },
      { dur: 900, moves: { b5: [37.6, 18.7], a5: [27.2, 16.8] } },
      { dur: 650, ball: 'a5', pass: true },
      { dur: 420, ball: GOAL, shot: true }
    ];

    var lines = svg.querySelector('#hb-lines');
    var chipsG = svg.querySelector('#hb-chips');
    var rec = svg.querySelector('#hb-rec');
    var ring = svg.querySelector('#hb-ring');
    var btn = svg.querySelector('#hb-btn');
    var flash = svg.querySelector('#hb-flash');

    function bez(a, c, b, u) {
      var v = 1 - u;
      return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]];
    }
    function arrowHead(c, b, color) {
      var dx = b[0] - c[0], dy = b[1] - c[1], L = Math.hypot(dx, dy) || 1;
      var ux = dx / L, uy = dy / L, s = 1.25;
      var tip = [b[0] + ux * 0.2, b[1] + uy * 0.2];
      var l = [tip[0] - ux * s * 1.5 - uy * s * 0.75, tip[1] - uy * s * 1.5 + ux * s * 0.75];
      var r = [tip[0] - ux * s * 1.5 + uy * s * 0.75, tip[1] - uy * s * 1.5 - ux * s * 0.75];
      return '<path d="M' + tip.join(' ') + 'L' + l.join(' ') + 'L' + r.join(' ') + 'Z" fill="' + color + '"/>';
    }
    var maskN = 0;
    function addLine(a, c, b, color, dashed) {
      // Shorten the end so the head stops at the edge of the piece.
      var d = 'M' + a.join(' ') + 'Q' + c.join(' ') + ' ' + b.join(' ');
      var id = 'hbm' + (maskN++);
      var g = el('g', {});
      g.innerHTML =
        '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-5" y="-5" width="70" height="110"><path d="' + d + '" fill="none" stroke="#fff" stroke-width="1.4" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></mask>' +
        '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (dashed ? 0.32 : 0.36) + '" stroke-linecap="round"' +
        (dashed ? ' stroke-dasharray="0.9 0.7"' : '') + ' mask="url(#' + id + ')"/>' +
        '<g class="hd" opacity="0">' + arrowHead(c, b, color) + '</g>';
      lines.appendChild(g);
      var reveal = g.querySelector('mask path');
      var head = g.querySelector('.hd');
      return function (u) {
        reveal.setAttribute('stroke-dashoffset', String(1 - u));
        head.setAttribute('opacity', u > 0.92 ? '1' : '0');
      };
    }
    function trimmed(a, c, b, cut) {
      var dx = b[0] - c[0], dy = b[1] - c[1], L = Math.hypot(dx, dy) || 1;
      return [b[0] - dx / L * cut, b[1] - dy / L * cut];
    }

    function chips(n) {
      var s = '';
      for (var i = 1; i <= n; i++) {
        var x = 170 + (i - 1) * 40, on = i === n;
        s += '<circle cx="' + x + '" cy="748" r="15" fill="' + (on ? C.accent : '#161D19') + '" stroke="' + (on ? C.accent : '#3a4640') + '" stroke-width="1.5"/>' +
          '<text x="' + x + '" y="753" text-anchor="middle" font-size="13.5" font-weight="700" fill="' + (on ? '#06200F' : C.text) + '" style="font-family:' + FONT + '">' + i + '</text>';
      }
      chipsG.innerHTML = s;
    }

    var pos, ball, carrier;
    function place(id, p) { nodes[id].setAttribute('transform', 'translate(' + p[0].toFixed(3) + ' ' + p[1].toFixed(3) + ')'); }
    function placeBall(p) { ballNode.setAttribute('transform', 'translate(' + p[0].toFixed(3) + ' ' + p[1].toFixed(3) + ')'); }
    function reset() {
      pos = {};
      for (var id in home) { pos[id] = home[id].slice(); place(id, pos[id]); }
      carrier = 'a7';
      ball = [pos.a7[0] + BALL_OFF[0], pos.a7[1] + BALL_OFF[1]];
      placeBall(ball);
      lines.innerHTML = '';
      chipsG.innerHTML = '';
      flash.setAttribute('opacity', '0');
    }
    function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

    // Build the timeline: each entry is [duration, fn(progress)].
    var timeline = [];
    function seg(d, fn) { timeline.push([d, fn]); }

    seg(700, function () {});
    seg(380, function (u) { // press record
      btn.setAttribute('r', String(14.5 - Math.sin(u * Math.PI) * 3));
      rec.setAttribute('opacity', String(u));
      ring.setAttribute('opacity', String(u));
    });
    var stillEnd = 0;
    STEPS.forEach(function (st, i) {
      var from, drawers, ballFrom, ballTo;
      if (st.shot) stillEnd = timeline.length;
      seg(st.dur, function (u, first) {
        if (first) {
          chips(i + 1);
          from = {};
          for (var id in st.moves || {}) from[id] = pos[id].slice();
          drawers = (st.runs || []).map(function (r) {
            return addLine(r[1], r[2], trimmed(r[1], r[2], r[3], 2.3), '#fff', false);
          });
          if (st.ball) {
            ballFrom = ball.slice();
            var tgt = typeof st.ball === 'string' ? [pos[st.ball][0] + BALL_OFF[0] * -0.2, pos[st.ball][1] + BALL_OFF[1]] : st.ball;
            ballTo = tgt;
            if (st.pass) {
              var mid = [(ballFrom[0] + tgt[0]) / 2, (ballFrom[1] + tgt[1]) / 2 - 1.2];
              drawers.push(addLine(ballFrom, mid, trimmed(ballFrom, mid, tgt, 2.2), C.ball, true));
            }
          }
        }
        var e = ease(u);
        for (var id2 in from) {
          var a = from[id2], b = st.moves[id2];
          pos[id2] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
          place(id2, pos[id2]);
        }
        drawers.forEach(function (d) { d(Math.min(1, u * 1.08)); });
        if (st.ball) {
          var k = st.shot ? u * u : e;
          ball = [ballFrom[0] + (ballTo[0] - ballFrom[0]) * k, ballFrom[1] + (ballTo[1] - ballFrom[1]) * k];
          if (u >= 1 && typeof st.ball === 'string') carrier = st.ball; else if (u >= 1) carrier = null;
        } else if (carrier) {
          ball = [pos[carrier][0] + BALL_OFF[0], pos[carrier][1] + BALL_OFF[1]];
        }
        placeBall(ball);
        if (st.shot && u >= 1) flash.setAttribute('opacity', '1');
      });
      seg(i === STEPS.length - 1 ? 0 : 230, function () {
        if (carrier) { ball = [pos[carrier][0] + (carrier === 'a5' ? BALL_OFF[0] * -0.2 : BALL_OFF[0]), pos[carrier][1] + BALL_OFF[1]]; placeBall(ball); }
      });
    });
    seg(700, function (u) { // goal flash
      flash.setAttribute('r', String(1 + u * 4));
      flash.setAttribute('opacity', String(1 - u));
    });
    seg(500, function (u) { // stop recording
      rec.setAttribute('opacity', String(1 - u));
      ring.setAttribute('opacity', String(1 - u));
    });
    seg(1600, function () {});
    seg(450, function (u) { svg.querySelector('#hb-board').style.opacity = String(1 - u * 0.85); chipsG.style.opacity = String(1 - u); });
    seg(1, function () { reset(); });
    seg(450, function (u) { svg.querySelector('#hb-board').style.opacity = String(0.15 + u * 0.85); chipsG.style.opacity = '1'; });

    reset();

    if (reduce) {
      // A still of the play, arrows drawn, nothing moving.
      timeline.slice(0, stillEnd).forEach(function (s) { s[1](0, true); s[1](1, false); });
      rec.setAttribute('opacity', '0'); ring.setAttribute('opacity', '0');
      return;
    }

    var idx = 0, segStart = null, running = false, visible = true, raf = 0;
    function frame(ts) {
      if (!running) return;
      if (segStart === null) { segStart = ts; timeline[idx][1](0, true); }
      var d = timeline[idx][0], u = d ? Math.min(1, (ts - segStart) / d) : 1;
      timeline[idx][1](u, false);
      if (u >= 1) { idx = (idx + 1) % timeline.length; segStart = null; }
      raf = requestAnimationFrame(frame);
    }
    function play() { if (!running && visible && !document.hidden) { running = true; segStart = null; raf = requestAnimationFrame(frame); } }
    function pause() { running = false; cancelAnimationFrame(raf); }
    // Restarting a segment mid-way would re-run its "first" setup, so a pause
    // finishes the current segment first by restarting it from zero only when
    // it has not drawn anything yet; simpler to resume at the next segment.
    function resume() { if (segStart !== null) { timeline[idx][1](1, false); idx = (idx + 1) % timeline.length; } play(); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) resume(); else pause();
      }).observe(host);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else resume(); });
    play();
  }

  /* ---------- field explorer ---------- */
  var ex = document.getElementById('explorer');
  if (ex) buildExplorer(ex);

  function buildExplorer(root) {
    var NAMES = JA
      ? { settled: '6対6', faceoff: 'フェイスオフ', draw: 'ドロー', circle: 'サークル', zone33: '3-3ゾーン', pack: 'パック', box1: 'ボックス＋1', open: 'オープン', overload: 'オーバーロード', zone212: '2-1-2ゾーン' }
      : { settled: '6 v 6', faceoff: 'Face-off', draw: 'Draw', circle: 'Circle', zone33: '3-3 zone', pack: 'Packed in', box1: 'Box + 1', open: 'Open', overload: 'Overload', zone212: '2-1-2 zone' };
    var DEFENSE = { zone33: 1, pack: 1, box1: 1, zone212: 1 };
    var FIELDS = {
      mensHalf: { start: 'settled', spec: JA ? '男子 · 60 × 100 m · 1チーム10人 · ハーフコート表示' : "Men's · 60 × 100 m · 10 a side · half-field view" },
      womensHalf: { start: 'settled', spec: JA ? '女子 · 60 × 100 m · 1チーム10人 · ハーフコート表示' : "Women's · 60 × 100 m · 10 a side · half-field view" },
      sixes: { start: 'draw', spec: JA ? 'Sixes · 36 × 70 m · 1チーム6人' : 'Sixes · 36 × 70 m · 6 a side' },
      box: { start: 'faceoff', spec: JA ? 'ボックス · 25.9 × 61 m · 1チーム6人' : 'Box · 25.9 × 61 m · 6 a side' }
    };
    var pitch = root.querySelector('.pitch');
    var specEl = root.querySelector('.spec');
    var offense = root.querySelector('[data-sets="offense"]');
    var defense = root.querySelector('[data-sets="defense"]');
    var tabs = root.querySelectorAll('.tab');
    var current, nodes;

    function name(id) { return NAMES[id] || id; }
    function draw(type) {
      current = type;
      var f = F[type], v = f.view, m = 1.2;
      var svg = el('svg', { viewBox: (v.x - m) + ' ' + (v.y - m) + ' ' + (v.width + 2 * m) + ' ' + (v.height + 2 * m), preserveAspectRatio: 'xMidYMid meet', class: 'fade', role: 'img', 'aria-label': FIELDS[type].spec });
      svg.innerHTML = '<clipPath id="ex-clip-' + type + '"><rect x="' + (v.x - 0.4) + '" y="' + (v.y - 0.4) + '" width="' + (v.width + 0.8) + '" height="' + (v.height + 0.8) + '"/></clipPath>' +
        '<g clip-path="url(#ex-clip-' + type + ')">' + fieldMarkup(f) + '</g><g class="pcs"></g>';
      var pcs = svg.querySelector('.pcs');
      nodes = {};
      f.start.forEach(function (p) {
        var g = el('g', { class: 'piece' }, pieceInner(p[1], p[2], p[3]));
        g.style.transform = 'translate(' + p[4] + 'px,' + p[5] + 'px)';
        pcs.appendChild(g);
        nodes[p[0]] = g;
      });
      pitch.innerHTML = '';
      pitch.appendChild(svg);
      specEl.textContent = FIELDS[type].spec;

      var startId = FIELDS[type].start;
      offense.innerHTML = '';
      defense.innerHTML = '';
      offense.appendChild(chip('start', name(startId), true));
      f.presets.forEach(function (p) {
        (DEFENSE[p.id] ? defense : offense).appendChild(chip(p.id, name(p.id), false));
      });
    }
    function chip(id, label, on) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = label;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () { apply(id); root.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); });
      return b;
    }
    function apply(id) {
      var f = F[current];
      var pieces = id === 'start' ? f.start : f.presets.filter(function (p) { return p.id === id; })[0].pieces;
      pieces.forEach(function (p) {
        var n = nodes[p[0]];
        if (n) n.style.transform = 'translate(' + p[4] + 'px,' + p[5] + 'px)';
      });
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', x === tab ? 'true' : 'false'); });
        draw(tab.getAttribute('data-field'));
      });
    });
    draw('mensHalf');
  }
})();
