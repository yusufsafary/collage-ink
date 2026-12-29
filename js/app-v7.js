(function () {
  'use strict';
  var API = 'https://collage-api.houseartbase.workers.dev';
  var EPOCH = Date.UTC(2026, 11, 29);
  var canvas = document.getElementById('board');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 1000, H = 1000;
  var colours = ['#6d28e8', '#8fe388', '#1d1430', '#ff6b4a', '#ffd166', '#4cc9f0'];
  var colourNames = ['violet', 'green', 'ink', 'coral', 'yellow', 'sky'];
  var sizes = [14, 24, 36];
  var colour = colours[0];
  var size = sizes[1];
  var community = [];
  var mine = null;
  var drawing = false;
  var marked = false;
  var sending = false;

  var countEl = document.getElementById('count');
  var cdEl = document.getElementById('cd');
  var canvasNoEls = document.querySelectorAll('[data-canvas-no]');
  var stampEl = document.getElementById('stamp');
  var addBtn = document.getElementById('addBtn');
  var clearBtn = document.getElementById('clearBtn');
  var shareBtn = document.getElementById('shareBtn');
  var statusEl = document.getElementById('status');

  function pad3(n) { return String(n).padStart(3, '0'); }
  function canvasNumber(now) {
    var day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return Math.max(1, Math.floor((day - EPOCH) / 86400000) + 1);
  }
  function todayKey(now) {
    return now.getUTCFullYear() + '-' + String(now.getUTCMonth() + 1).padStart(2, '0') +
      '-' + String(now.getUTCDate()).padStart(2, '0');
  }
  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }
  function refreshCanvasLabels() {
    var label = '#' + pad3(canvasNumber(new Date()));
    canvasNoEls.forEach(function (el) { el.textContent = label; });
    var text = marked
      ? 'I added my mark to Canvas ' + label + ' on collage.ink. One mark a day. Drawn by everyone. @collageink'
      : 'Canvas ' + label + ' on collage.ink. One mark a day. Drawn by everyone. @collageink';
    shareBtn.href = 'https://x.com/intent/post?text=' + encodeURIComponent(text) +
      '&url=' + encodeURIComponent('https://collage.ink');
  }

  function paper(g, fill, a, b, w, h, r) {
    g.save();
    g.translate(a + w / 2, b + h / 2);
    g.rotate(r * Math.PI / 180);
    g.globalAlpha = 0.92;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(-w / 2, -h / 2 + 22);
    g.lineTo(-w / 4, -h / 2);
    g.lineTo(w / 3, -h / 2 + 14);
    g.lineTo(w / 2, -h / 4);
    g.lineTo(w / 2 - 16, h / 2);
    g.lineTo(0, h / 2 - 16);
    g.lineTo(-w / 2 + 11, h / 3);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawBase(g) {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fff8ec';
    g.fillRect(0, 0, W, H);
    paper(g, '#6d28e8', 59, 86, 457, 317, -6);
    paper(g, '#b6f09c', 548, 59, 392, 263, 5);
    paper(g, '#ffd166', 352, 575, 443, 298, -4);
    paper(g, '#ff6b4a', 70, 688, 352, 239, 7);
    g.globalAlpha = 1;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    var arcs = [
      ['#1d1430', 121, 403, 336, 242, 403, 430, 19],
      ['#4cc9f0', 161, 188, 403, 121, 564, 282, 22],
      ['#ff6b4a', 632, 403, 806, 269, 914, 443, 20],
      ['#6d28e8', 242, 632, 457, 538, 632, 672, 19],
      ['#1d1430', 578, 753, 753, 645, 887, 780, 17],
      ['#8fe388', 121, 833, 296, 753, 443, 874, 20],
      ['#ffd166', 699, 161, 833, 121, 927, 228, 16],
      ['#6d28e8', 81, 564, 215, 497, 336, 591, 16],
      ['#4cc9f0', 511, 860, 672, 806, 820, 900, 19],
      ['#ff6b4a', 323, 336, 484, 282, 605, 390, 16]
    ];
    arcs.forEach(function (s) {
      g.strokeStyle = s[0];
      g.lineWidth = s[7];
      g.beginPath();
      g.moveTo(s[1], s[2]);
      g.quadraticCurveTo(s[3], s[4], s[5], s[6]);
      g.stroke();
    });
    function loop(fill, cx, cy, r, w) {
      g.strokeStyle = fill;
      g.lineWidth = w;
      g.beginPath();
      g.arc(cx, cy, r, Math.PI * 0.15, Math.PI * 1.75);
      g.stroke();
    }
    loop('#ff6b4a', 806, 578, 56, 17);
    loop('#1d1430', 202, 323, 46, 16);
    loop('#4cc9f0', 443, 793, 51, 17);
    function zig(fill, a, b, n, w) {
      g.strokeStyle = fill;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a, b);
      for (var i = 1; i <= n; i++) g.lineTo(a + i * 46, b + (i % 2 ? -35 : 0));
      g.stroke();
    }
    zig('#6d28e8', 632, 874, 5, 16);
    zig('#ffd166', 108, 484, 4, 15);
    [[887, 121, '#1d1430'], [121, 121, '#ff6b4a'], [927, 753, '#ffd166'],
     [564, 443, '#8fe388'], [323, 887, '#6d28e8']].forEach(function (d) {
      g.fillStyle = d[2];
      g.beginPath();
      g.arc(d[0], d[1], 17, 0, 7);
      g.fill();
    });
    g.strokeStyle = '#1d1430';
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(753, 336);
    g.lineTo(833, 417);
    g.moveTo(833, 336);
    g.lineTo(753, 417);
    g.stroke();
    g.fillStyle = '#fff8ec';
    g.strokeStyle = '#1d1430';
    g.lineWidth = 3.5;
    g.beginPath();
    if (g.roundRect) g.roundRect(48, H - 113, 339, 65, 14); else g.rect(48, H - 113, 339, 65);
    g.fill();
    g.stroke();
    g.fillStyle = '#1d1430';
    g.font = 'italic 700 36px Georgia';
    g.fillText('today, together', 75, H - 70);
  }

  function normalisePoints(raw) {
    if (!Array.isArray(raw)) return [];
    var pts = [];
    raw.forEach(function (p) {
      var x, y;
      if (Array.isArray(p)) { x = Number(p[0]); y = Number(p[1]); }
      else if (p && typeof p === 'object') { x = Number(p.x); y = Number(p.y); }
      if (isFinite(x) && isFinite(y)) {
        pts.push([Math.max(0, Math.min(1000, x)), Math.max(0, Math.min(1000, y))]);
      }
    });
    return pts;
  }

  function drawStroke(g, stroke) {
    var pts = normalisePoints(stroke.points);
    if (!pts.length) return;
    var w = Number(stroke.size);
    if (!isFinite(w) || w <= 0) w = 24;
    w = Math.max(3, Math.min(64, w));
    var col = typeof stroke.color === 'string' ? stroke.color : '#6d28e8';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function trace(width, style) {
      g.strokeStyle = style;
      g.fillStyle = style;
      g.lineWidth = width;
      if (pts.length === 1) {
        g.beginPath();
        g.arc(pts[0][0], pts[0][1], width / 2, 0, 7);
        g.fill();
        return;
      }
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
    }
    trace(w + 14, '#1d1430');
    trace(w + 6, '#fff8ec');
    trace(w, col);
  }

  function render() {
    drawBase(ctx);
    community.forEach(function (s) { drawStroke(ctx, s); });
    if (mine && mine.points.length) drawStroke(ctx, mine);
  }

  var swWrap = document.getElementById('swatches');
  colours.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sw' + (i === 0 ? ' on' : '');
    b.style.background = c;
    b.setAttribute('aria-label', 'Colour ' + colourNames[i]);
    b.addEventListener('click', function () {
      colour = c;
      swWrap.querySelectorAll('.sw').forEach(function (s) { s.classList.remove('on'); });
      b.classList.add('on');
      if (mine && !marked) { mine.color = c; render(); }
    });
    swWrap.appendChild(b);
  });
  var szWrap = document.getElementById('sizes');
  sizes.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sz' + (i === 1 ? ' on' : '');
    b.setAttribute('aria-label', 'Brush size ' + s);
    var dot = document.createElement('i');
    var px = [8, 14, 20][i];
    dot.style.width = px + 'px';
    dot.style.height = px + 'px';
    b.appendChild(dot);
    b.addEventListener('click', function () {
      size = s;
      szWrap.querySelectorAll('.sz').forEach(function (t) { t.classList.remove('on'); });
      b.classList.add('on');
      if (mine && !marked) { mine.size = s; render(); }
    });
    szWrap.appendChild(b);
  });

  function setControlsEnabled(on) {
    swWrap.querySelectorAll('.sw').forEach(function (b) { b.disabled = !on; });
    szWrap.querySelectorAll('.sz').forEach(function (b) { b.disabled = !on; });
    clearBtn.disabled = !on;
  }

  function applyMarked(message) {
    marked = true;
    stampEl.classList.add('show');
    addBtn.disabled = true;
    addBtn.innerHTML = 'Marked today <span aria-hidden="true">&#10003;</span>';
    shareBtn.classList.add('show');
    refreshCanvasLabels();
    setControlsEnabled(false);
    if (message) setStatus(message, 'ok');
  }

  function checkStoredMark() {
    var saved = null;
    try { saved = localStorage.getItem('collage-marked'); } catch (e) { saved = null; }
    if (saved === todayKey(new Date())) {
      applyMarked('Already marked today. Come back tomorrow for a fresh Canvas.');
      return true;
    }
    return false;
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return [
      Math.round(Math.max(0, Math.min(1000, (e.clientX - r.left) * 1000 / r.width))),
      Math.round(Math.max(0, Math.min(1000, (e.clientY - r.top) * 1000 / r.height)))
    ];
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (marked || sending) return;
    if (mine && mine.points.length) {
      setStatus('One stroke only. Clear your stroke to draw again.', 'err');
      return;
    }
    e.preventDefault();
    drawing = true;
    mine = { points: [pos(e)], color: colour, size: size };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    render();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing || !mine) return;
    e.preventDefault();
    var p = pos(e);
    var last = mine.points[mine.points.length - 1];
    var dx = p[0] - last[0], dy = p[1] - last[1];
    if (dx * dx + dy * dy >= 16 && mine.points.length < 400) {
      mine.points.push(p);
      render();
    }
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    if (mine && mine.points.length) {
      setStatus('Stroke ready. Tap Add your mark to join Canvas ' +
        '#' + pad3(canvasNumber(new Date())) + '.', '');
    }
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  clearBtn.addEventListener('click', function () {
    if (marked || sending) return;
    mine = null;
    drawing = false;
    render();
    setStatus('Stroke cleared. Draw one fresh stroke.', '');
  });

  function fetchJson(path, options) {
    return fetch(API + path, options).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        return { ok: res.ok, status: res.status, data: data, text: text };
      });
    });
  }

  function loadState() {
    return fetchJson('/state').then(function (r) {
      if (!r.ok || !r.data) throw new Error('state unavailable');
      var d = r.data;
      var n = [d.count, d.marks, d.total, d.markCount, d.strokeCount]
        .filter(function (v) { return typeof v === 'number' && isFinite(v); })[0];
      if (typeof n === 'number') {
        countEl.textContent = n.toLocaleString('en-US');
        var ml = document.getElementById('markLiveLabel');
        if (ml) ml.textContent = n.toLocaleString('en-US') + (n === 1 ? ' mark live' : ' marks live');
      } else {
        countEl.textContent = '-';
      }
      return true;
    }).catch(function () {
      countEl.textContent = '-';
      return false;
    });
  }

  function loadStrokes() {
    return fetchJson('/strokes').then(function (r) {
      if (!r.ok || !r.data) throw new Error('strokes unavailable');
      var list = Array.isArray(r.data) ? r.data : r.data.strokes;
      if (!Array.isArray(list)) throw new Error('strokes unavailable');
      community = list.filter(function (s) { return s && Array.isArray(s.points); });
      render();
      return true;
    }).catch(function () {
      community = [];
      render();
      return false;
    });
  }

  function loadLive() {
    return Promise.all([loadState(), loadStrokes()]).then(function (results) {
      if (!results[0] || !results[1]) {
        if (!marked) {
          setStatus('Marks could not load right now. Base artwork is showing; ' +
            'drawing still works, saving may fail until API is back.', 'err');
        }
      } else if (!marked && !(mine && mine.points.length)) {
        setStatus('', '');
      }
    });
  }

  addBtn.addEventListener('click', function () {
    if (marked || sending) return;
    if (!mine || !mine.points.length) {
      setStatus('Draw one stroke first, then tap Add your mark.', 'err');
      return;
    }
    var walletEl = document.getElementById('wallet');
    var walletVal = walletEl ? walletEl.value.trim() : '';
    if (!/^0x[0-9a-fA-F]{40}$/.test(walletVal)) {
      setStatus('Enter an Ink wallet holding at least 135,000 $COL first.', 'err');
      if (walletEl) walletEl.focus();
      return;
    }
    sending = true;
    addBtn.disabled = true;
    addBtn.textContent = 'Adding your mark...';
    setStatus('Saving your mark...', '');
    fetchJson('/mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify((function(){var b={points:mine.points.slice(0,400),color:mine.color,size:mine.size};var w=document.getElementById('wallet');if(w&&w.value.trim())b.wallet=w.value.trim();return b;})())
    }).then(function (r) {
      sending = false;
      if (r.ok) {
        community.push({ points: mine.points, color: mine.color, size: mine.size });
        mine = null;
        render();
        try { localStorage.setItem('collage-marked', todayKey(new Date())); } catch (e) {}
        applyMarked('Mark saved. You are part of Canvas #' +
          pad3(canvasNumber(new Date())) + ' forever.');
        loadState();
        return;
      }
      addBtn.disabled = false;
      addBtn.innerHTML = 'Add your mark <span aria-hidden="true">+</span>';
      var msg = '';
      if (r.data && typeof r.data.error === 'string') msg = r.data.error;
      else if (r.data && typeof r.data.message === 'string') msg = r.data.message;
      if (msg === 'holder_gate') {
        setStatus('Wallet holds below 135,000 $COL. Holder gate is live; add $COL or use a holder wallet. Your stroke stays on screen.', 'err');
      } else if (msg === 'invalid_wallet') {
        setStatus('Wallet address looks invalid. Check it and try again. Your stroke stays on screen.', 'err');
      } else if (msg === 'canvas_full') {
        setStatus('Canvas is full at 999 participants. Come back tomorrow for a fresh Canvas.', 'err');
      } else if (r.status === 409 || /already/i.test(msg)) {
        try { localStorage.setItem('collage-marked', todayKey(new Date())); } catch (e) {}
        applyMarked('Already marked today. Come back tomorrow for a fresh Canvas.');
      } else {
        setStatus('Mark could not be saved' + (msg ? ': ' + msg : '') +
          '. Your stroke stays on screen; try again soon.', 'err');
      }
    }).catch(function () {
      sending = false;
      addBtn.disabled = false;
      addBtn.innerHTML = 'Add your mark <span aria-hidden="true">+</span>';
      setStatus('Mark could not be saved. API is unreachable right now. ' +
        'Your stroke stays on screen; try again soon.', 'err');
    });
  });

  var currentDay = todayKey(new Date());
  function tick() {
    var now = new Date();
    var end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    var s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
    cdEl.textContent = String(Math.floor(s / 3600)).padStart(2, '0') + ':' +
      String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' +
      String(s % 60).padStart(2, '0') + ' UTC';
    if (todayKey(now) !== currentDay) {
      currentDay = todayKey(now);
      marked = false;
      mine = null;
      stampEl.classList.remove('show');
      shareBtn.classList.remove('show');
      addBtn.disabled = false;
      addBtn.innerHTML = 'Add your mark <span aria-hidden="true">+</span>';
      setControlsEnabled(true);
      refreshCanvasLabels();
      loadLive();
    }
  }

  refreshCanvasLabels();
  render();
  checkStoredMark();
  loadLive();
  tick();
  setInterval(tick, 1000);
  setInterval(function(){ if(!document.hidden) loadLive(); }, 30000);
  var dl=document.getElementById('dlBtn');
  if(dl) dl.addEventListener('click',function(){
    var a=document.createElement('a');
    a.download='collage-canvas-'+pad3(canvasNumber(new Date()))+'.png';
    a.href=canvas.toDataURL('image/png'); a.click();
    setStatus('Canvas image downloaded. Share it anywhere.','ok');
  });
})();
