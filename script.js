/* =========================================================
   happy 20th — character-art bouquet, red velvet cake, candles
   ---------------------------------------------------------
   The scene is drawn small and hidden, then every little block
   of it is turned into one coloured character  . : - = + * x o % # @
   (dark/dense things get heavier characters).
   ========================================================= */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.3 : 1;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const FONT = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace';
  const RAMP = ['.', ':', '-', '=', '+', '*', 'x', 'o', '%', '#', '@'];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- random helpers (seeded so the bouquet is always the same) ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(2026);               // change this number for a different flower arrangement
  const rr   = (a, b) => a + (b - a) * rand();
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  const deg  = r => (r * 180) / Math.PI;

  /* ---------- wind ---------- */
  function wind(t, x) {
    const gust = .7 + .3 * Math.sin(t * .35) + .2 * Math.sin(t * .9 + 1.3);
    return gust * (Math.sin(t * 1.6 - x * .012) + .45 * Math.sin(t * 2.7 - x * .02 + 1.7));
  }

  /* =========================================================
     SHAPE HELPERS (all drawing is in "scene units": 1000 x 720)
     ========================================================= */
  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  function star(c, n, ro, ri, rot) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n;
      const r = i % 2 ? ri : ro;
      i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill();
  }
  const bez = (p, t) => {
    const u = 1 - t;
    return [
      u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
      u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]
    ];
  };

  /* =========================================================
     THE FLOWERS — each draw function paints around (0,0)
     ========================================================= */
  const PAL = {
    lisiA: { shade: '#efbfcc', outer: '#f4cfd9', mid: '#f8dde4', center: '#e7a2b6', line: '#dc9fb1' },
    lisiB: { shade: '#f0c8d3', outer: '#f7d9e1', mid: '#fae3e9', center: '#eab0c0', line: '#e0aab9' },
    white: { shade: '#e9e0cc', outer: '#fffdf8', mid: '#fbf6ea', center: '#e9d9a6', line: '#d8cdb3' },
    ivory: { shade: '#e2d4b4', outer: '#f6edd8', mid: '#fbf4e4', center: '#dcc88e', line: '#d1c19c' }
  };

  function drawCup(c, f) {            // lisianthus + white / ivory blooms
    const r = f.r, p = f.pal;
    c.fillStyle = p.shade; circle(c, 0, 0, r * .98);
    c.strokeStyle = p.line; c.lineWidth = 2.4;
    for (let i = 0; i < f.n1; i++) {
      const a = (i * TAU) / f.n1;
      c.fillStyle = p.outer; c.beginPath(); c.arc(Math.cos(a) * r * .52, Math.sin(a) * r * .52, r * .5, 0, TAU); c.fill(); c.stroke();
    }
    for (let i = 0; i < f.n2; i++) {
      const a = (i * TAU) / f.n2 + .5;
      c.fillStyle = p.mid; c.beginPath(); c.arc(Math.cos(a) * r * .3, Math.sin(a) * r * .3, r * .4, 0, TAU); c.fill(); c.stroke();
    }
    c.fillStyle = p.center; circle(c, 0, 0, r * .16);
  }
  function drawRose(c, f) {           // black baccara
    const r = f.r;
    c.fillStyle = '#2a0510'; circle(c, 0, 0, r);
    c.fillStyle = '#4b0f22';
    for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; circle(c, Math.cos(a) * r * .42, Math.sin(a) * r * .42, r * .42); }
    c.fillStyle = '#66152c'; circle(c, 0, 0, r * .36);
    c.fillStyle = '#2a0510'; circle(c, 0, 0, r * .16);
    c.strokeStyle = '#8f2a44'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * .62, 3.6, 5.2); c.stroke();
  }
  function drawDahlia(c, f) {         // burgundy dahlia
    const r = f.r;
    c.fillStyle = '#4a0a1d'; circle(c, 0, 0, r * .6);
    c.fillStyle = '#5a0d24'; star(c, 15, r, r * .62, f.a);
    c.fillStyle = '#76142f'; star(c, 12, r * .76, r * .46, f.a + .2);
    c.fillStyle = '#93203f'; star(c, 10, r * .54, r * .32, f.a + .4);
    c.fillStyle = '#b0315a'; star(c, 8, r * .32, r * .2, f.a + .1);
    c.fillStyle = '#d1587d'; circle(c, 0, 0, r * .08);
  }
  function drawCosmos(c, f) {         // chocolate cosmos
    const r = f.r;
    c.fillStyle = '#4a2316'; c.strokeStyle = '#2e150c'; c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate((i * TAU) / 8);
      c.beginPath(); c.ellipse(r * .55, 0, r * .46, r * .3, 0, 0, TAU); c.fill(); c.stroke();
      c.restore();
    }
    c.fillStyle = '#2a1209'; circle(c, 0, 0, r * .26);
    c.fillStyle = '#d9a441'; circle(c, 0, 0, r * .13);
  }
  function drawFreesia(c, f) {        // white freesia sprig
    const P = f.P;
    c.strokeStyle = '#7f9b69'; c.lineWidth = 5.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); c.stroke();
    c.fillStyle = '#d8e6c0';
    f.buds.forEach(b => { c.beginPath(); c.ellipse(b.x, b.y, 5, 9, b.rot, 0, TAU); c.fill(); });
    f.blooms.forEach(b => {
      c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
      c.fillStyle = '#fffefa'; c.strokeStyle = '#d9d2bf'; c.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        c.beginPath(); c.arc(Math.cos(a) * b.s * .5, Math.sin(a) * b.s * .5, b.s * .34, 0, TAU); c.fill(); c.stroke();
      }
      c.fillStyle = '#f3df93'; circle(c, 0, 0, b.s * .22);
      c.restore();
    });
  }
  function drawAstilbe(c, f) {        // pink astilbe plume
    c.strokeStyle = '#c76a8f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(f.curve * .3, -f.len * .5, f.curve, -f.len); c.stroke();
    f.dots.forEach(d => { c.fillStyle = d.col; circle(c, d.x, d.y, d.r); });
  }
  function drawLeaf(c, f) {
    c.fillStyle = f.color; c.strokeStyle = '#587550'; c.lineWidth = 2;
    c.fill(f.path); c.stroke(f.path);
  }

  /* ---------- per-flower data (made once, so shapes don't jump around) ---------- */
  function makeCup(r, pal, n1, n2) { return { r, pal, n1, n2, draw: drawCup }; }
  function makeFreesia(len) {
    const P = [[0, 0], [0, -len * .45], [len * .08, -len * .75], [len * .36, -len * .98]];
    const blooms = [], buds = [];
    [[.34, .17], [.52, .155], [.7, .13], [.85, .105]].forEach(([t, k], i) => {
      const [x, y] = bez(P, t);
      const side = i % 2 ? 1 : -1;
      blooms.push({ x: x + side * len * k * .3, y, s: len * k * 1.7, rot: rr(0, 1) });
    });
    [.96, 1].forEach(t => { const [x, y] = bez(P, t); buds.push({ x, y, rot: .5 }); });
    return { r: 20, P, blooms, buds, draw: drawFreesia };
  }
  function makeAstilbe(len, w, curve) {
    const cols = ['#e785ac', '#ee9fbd', '#f5b6cd', '#d96b98', '#f0a6c0'];
    const dots = [];
    const n = 24;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const half = (w / 2) * Math.pow(1 - t, .85) * (.4 + .6 * Math.min(1, t * 4));
      for (let j = 0; j < 3; j++) {
        dots.push({ x: curve * t * t + rr(-half, half), y: -t * len + rr(-3, 3), r: rr(4, 7) * (1 - .4 * t), col: pick(cols) });
      }
    }
    return { r: 18, len, curve, dots, draw: drawAstilbe };
  }

  /* =========================================================
     BOUQUET LAYOUT (bouquet coordinates: wrapper tip at 0,0,
     opening at x = L, blooms fan out to the right)
     ========================================================= */
  const L = 420, H = 215, TIP = 6, TIPH = 15;

  const plan = [
    ['dahlia', 4], ['rose', 4], ['white', 3], ['ivory', 3],
    ['lisi', 5], ['cosmos', 6], ['freesia', 4], ['astilbe', 5]
  ];
  const MAKE = {
    dahlia:  () => ({ r: 33, a: rr(0, 1), draw: drawDahlia, amp: 1.3, hamp: 2.5 }),
    rose:    () => ({ r: 29, draw: drawRose, amp: 1.4, hamp: 2.5 }),
    white:   () => Object.assign(makeCup(30, PAL.white, 8, 6), { amp: 1.7, hamp: 3 }),
    ivory:   () => Object.assign(makeCup(30, PAL.ivory, 7, 6), { amp: 1.7, hamp: 3 }),
    lisi:    () => Object.assign(makeCup(29, rand() < .5 ? PAL.lisiA : PAL.lisiB, 6, 5), { amp: 1.8, hamp: 3.2 }),
    cosmos:  () => ({ r: 23, draw: drawCosmos, amp: 2.1, hamp: 4 }),
    freesia: () => Object.assign(makeFreesia(rr(88, 108)), { amp: 2.4, hamp: 4.5, spiky: true }),
    astilbe: () => Object.assign(makeAstilbe(rr(88, 112), rr(34, 44), rr(-18, 18)), { amp: 2.6, hamp: 4.5, spiky: true })
  };

  const DOME = { cx: 540, cy: 0, rx: 130, ry: 172 };      // where the blooms sit
  const items = [];
  plan.forEach(([k, n]) => { for (let i = 0; i < n; i++) items.push(MAKE[k]()); });
  items.sort((a, b) => (a.spiky ? 1 : 0) - (b.spiky ? 1 : 0) || b.r - a.r);

  const spots = [];
  items.forEach(it => {
    let best = null, bestScore = -1;
    for (let c = 0; c < 80; c++) {
      const a = rand() * TAU, d = Math.sqrt(rand());
      const x = DOME.cx + Math.cos(a) * DOME.rx * d;
      const y = DOME.cy + Math.sin(a) * DOME.ry * d;
      if (x < L + 10) continue;
      const nrm = Math.hypot((x - DOME.cx) / DOME.rx, (y - DOME.cy) / DOME.ry);
      if (it.spiky && nrm < .55) continue;
      let score = Infinity;
      for (const s of spots) score = Math.min(score, Math.hypot(x - s.x, y - s.y) / (it.r + s.r));
      if (score > bestScore) { best = { x, y }; bestScore = score; }
    }
    if (!best) best = { x: DOME.cx, y: rr(-60, 60) };
    it.px = best.x; it.py = best.y;
    spots.push({ x: best.x, y: best.y, r: it.r });
  });

  function place(it) {
    it.ax = rr(325, 375);
    it.ay = it.py * .16 + rr(-8, 8);
    it.hx = it.px - it.ax;
    it.hy = it.py - it.ay;
    it.x = it.ax + it.hx;
    it.curve = rr(-14, 14);
    it.ph = rand() * TAU;
    it.stemW = 6.5;
    it.stemColor = '#6f8c5e';
    const theta = Math.atan2(it.hy, it.hx);
    it.rot = it.spiky ? theta + Math.PI / 2 + rr(-.3, .3) : rr(0, TAU);
    return it;
  }
  const spikies = items.filter(i => i.spiky).map(place);
  const rounds  = items.filter(i => !i.spiky).sort(() => rand() - .5).map(place);

  /* greenery around the edge */
  const leaves = [];
  for (let i = 0; leaves.length < 16 && i < 400; i++) {
    const a = rand() * TAU, d = rr(.78, 1.02);
    const x = DOME.cx + Math.cos(a) * DOME.rx * d;
    const y = DOME.cy + Math.sin(a) * DOME.ry * d;
    if (x < L + 12) continue;
    const lf = place({ px: x, py: y, r: 20, amp: 3.2, hamp: 5, draw: drawLeaf });
    const len = rr(60, 95), w = rr(13, 20);
    lf.path = new Path2D(`M0,0 C${w},${-len * .3} ${w * .7},${-len * .8} 0,${-len} C${-w * .7},${-len * .8} ${-w},${-len * .3} 0,0Z`);
    lf.color = pick(['#7e9a72', '#6c8b63', '#8fa882']);
    lf.rot = Math.atan2(lf.hy, lf.hx) + Math.PI / 2 + rr(-.6, .6);
    lf.stemW = 5;
    leaves.push(lf);
  }

  function drawFlower(c, f, t, K) {
    const w = wind(t, f.x), w2 = wind(t + .45, f.x + 60);
    c.save();
    c.translate(f.ax, f.ay);
    c.rotate(w * f.amp * K * D2R);
    c.strokeStyle = f.stemColor; c.lineWidth = f.stemW; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(f.hx * .5, f.hy * .5 + f.curve, f.hx, f.hy); c.stroke();
    c.translate(f.hx, f.hy);
    c.translate(w2 * 1.8 * K, Math.sin(t * 2.1 + f.ph) * 1.2 * K);
    c.rotate(((w2 * f.hamp + Math.sin(t * 1.7 + f.ph) * f.hamp * .5) * K) * D2R + f.rot);
    f.draw(c, f);
    c.restore();
  }

  /* ---------- wrapper (warm ivory) + wine red bow ---------- */
  function ruffle(x0, yFrom, yTo, amp, t, ph) {
    const pts = [];
    const n = Math.max(2, Math.round(Math.abs(yTo - yFrom) / 7));
    for (let i = 0; i <= n; i++) {
      const y = yFrom + ((yTo - yFrom) * i) / n;
      const taper = Math.sin((Math.PI * i) / n) * .85 + .15;
      const x = x0 + amp * taper * (Math.sin(y * .085 + ph - t * 2.3) + .5 * Math.sin(y * .19 - t * 1.4 + ph));
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    return pts.join(' L');
  }
  const backPath  = t => `M${TIP},${-TIPH} L${L + 4},${-H} L${ruffle(L + 6, -H, H, 5, t, .8)} L${TIP},${TIPH} Q-6,0 ${TIP},${-TIPH}Z`;
  const frontPath = t => `M${TIP},${TIPH} L${ruffle(L, H, -H * .5, 4, t, 2.1)} L${TIP + 4},-8 Q-4,0 ${TIP},${TIPH}Z`;
  const WRAP_CLIP = new Path2D('M6,-15 L424,-215 L424,215 L6,15 Q-6,0 6,-15 Z');
  const TAIL = new Path2D('M-3,4 C-12,28 -30,52 -46,88 L-33,80 L-27,96 C-18,64 -10,34 0,6Z');
  const LOOP_L = new Path2D('M0,0 C-18,-36 -74,-44 -80,-6 C-76,30 -22,26 0,0Z');
  const LOOP_R = new Path2D('M0,0 C18,-36 74,-44 80,-6 C76,30 22,26 0,0Z');

  function drawBouquet(c, t, K) {
    c.save();
    c.translate(70, 402); c.rotate(-12 * D2R);
    c.lineCap = 'round'; c.lineJoin = 'round';

    // cut stem ends poking out of the tip
    c.strokeStyle = '#7f9b69'; c.lineWidth = 9;
    [-9, -1, 8].forEach(y => { c.beginPath(); c.moveTo(-54, y); c.lineTo(26, y * .4); c.stroke(); });
    c.fillStyle = '#d9e3bd'; [-9, -1, 8].forEach(y => circle(c, -54, y, 4.5));

    // back sheet
    const gb = c.createLinearGradient(0, -220, 0, 40);
    gb.addColorStop(0, 'rgba(226,204,163,.12)'); gb.addColorStop(1, 'rgba(236,220,188,.12)');
    c.fillStyle = gb; c.strokeStyle = '#a78c62'; c.lineWidth = 6;
    const back = new Path2D(backPath(t * K));
    c.fill(back); c.stroke(back);

    leaves.forEach(f => drawFlower(c, f, t, K));
    spikies.forEach(f => drawFlower(c, f, t, K));
    rounds.forEach(f => drawFlower(c, f, t, K));

    // front sheet
    const gf = c.createLinearGradient(0, -110, 0, 220);
    gf.addColorStop(0, 'rgba(252,243,223,.14)'); gf.addColorStop(1, 'rgba(233,214,178,.14)');
    c.fillStyle = gf; c.strokeStyle = '#a78c62'; c.lineWidth = 6;
    const front = new Path2D(frontPath(t * K));
    c.fill(front); c.stroke(front);
    // paper folds
    c.strokeStyle = 'rgba(156,124,78,.9)'; c.lineWidth = 6;
    [['M10,-6 L416,-104'], ['M14,3 Q200,30 398,58'], ['M14,7 Q210,80 402,124'], ['M14,10 Q200,120 404,182']]
      .forEach(([d]) => c.stroke(new Path2D(d)));

    // ribbon band
    c.save(); c.clip(WRAP_CLIP);
    const gw = c.createLinearGradient(138, 0, 160, 0);
    gw.addColorStop(0, '#4a0a19'); gw.addColorStop(.5, '#7c1b32'); gw.addColorStop(1, '#4a0a19');
    c.strokeStyle = gw; c.lineWidth = 24; c.lineCap = 'butt';
    c.stroke(new Path2D('M148,-92 Q164,0 148,92'));
    c.restore();

    // bow (loops sit along the ribbon, tails flutter in the wind)
    c.save();
    c.translate(154, 0); c.rotate(-Math.PI / 2); c.scale(.95, .95);
    const wb = wind(t, 150);
    c.strokeStyle = '#36060f'; c.lineWidth = 3;
    c.save(); c.rotate(wb * 5 * K * D2R); c.fillStyle = '#5b0f20'; c.fill(TAIL); c.stroke(TAIL); c.restore();
    c.save(); c.rotate((wind(t + .5, 150) * 5 * K + 3) * D2R); c.scale(-1, 1); c.fillStyle = '#6a1527'; c.fill(TAIL); c.stroke(TAIL); c.restore();
    const gl = c.createLinearGradient(-80, -40, 80, 30);
    gl.addColorStop(0, '#8d2239'); gl.addColorStop(1, '#4b0b1a');
    c.fillStyle = gl; c.fill(LOOP_L); c.stroke(LOOP_L); c.fill(LOOP_R); c.stroke(LOOP_R);
    c.fillStyle = '#7a1a30'; c.beginPath(); c.ellipse(0, 0, 12, 14, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();

    c.restore();
  }

  /* =========================================================
     THE CAKE (red velvet) + GOLDEN CANDLES
     ========================================================= */
  const BODY = new Path2D('M340,430 L340,560 A160,38 0 0 0 660,560 L660,430 A160,38 0 0 1 340,430 Z');
  const band = (y0, y1) => new Path2D(`M340,${y0} A160,38 0 0 0 660,${y0} L660,${y1} A160,38 0 0 1 340,${y1} Z`);
  const BANDS = [band(430, 448), band(478, 492), band(522, 536)];
  const DRIPS = [352, 392, 440, 487, 538, 586, 628].map(x => {
    const yb = 448 + 38 * Math.sqrt(1 - Math.pow((x - 500) / 160, 2));
    return { x, yb, len: rr(8, 22), w: rr(6, 8.5) };
  });
  const ROSETTES = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    ROSETTES.push({ x: 500 + 148 * Math.cos(a), y: 430 + 30 * Math.sin(a) });
  }
  ROSETTES.sort((a, b) => a.y - b.y);
  const CRUMBS = [];
  for (let i = 0; i < 40; i++) {
    const a = rand() * TAU, r = Math.sqrt(rand());
    CRUMBS.push({ x: 500 + Math.cos(a) * 112 * r, y: 431 + Math.sin(a) * 24 * r, r: rr(3.2, 5.6), col: pick(['#8d0e1c', '#a31224', '#6f0a16', '#b8212f']) });
  }

  const DIGIT_2 = new Path2D('M8 25 C8 -5 52 -5 52 25 C52 45 20 60 6 88 L54 88');
  const CANDLES = [{ cx: 445, kind: 2, seed: 0 }, { cx: 555, kind: 0, seed: 2.3 }];
  const CANDLE_BASE = 440, CANDLE_SCALE = 1.45;
  const WICK_Y = CANDLE_BASE + CANDLE_SCALE * (-14 - 88);

  function drawCake(c) {
    // plate (just its rim)
    c.lineJoin = 'round';
    c.strokeStyle = '#c4a46a'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(500, 562, 238, 56, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#d9bf8c'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(500, 560, 212, 48, 0, 0, TAU); c.stroke();

    // clear whatever is behind the cake (so the bouquet really sits behind it)
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000'; c.fill(BODY);
    c.beginPath(); c.ellipse(500, 430, 160, 38, 0, 0, TAU); c.fill();
    c.restore();

    // sides: red velvet sponge; the cream-cheese layers + drips are left empty (cream shows through)
    c.save(); c.clip(BODY);
    const gs = c.createLinearGradient(0, 430, 0, 600);
    gs.addColorStop(0, '#b81c2c'); gs.addColorStop(1, '#860c1a');
    c.fillStyle = gs; c.fillRect(335, 425, 330, 200);
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000';
    BANDS.forEach(b => c.fill(b));
    DRIPS.forEach(d => {
      c.beginPath();
      c.moveTo(d.x - d.w, d.yb - 8); c.lineTo(d.x - d.w, d.yb + d.len);
      c.arc(d.x, d.yb + d.len, d.w, Math.PI, 0, true);
      c.lineTo(d.x + d.w, d.yb - 8); c.closePath(); c.fill();
    });
    c.globalCompositeOperation = 'source-atop';
    const sh = c.createLinearGradient(340, 0, 660, 0);
    sh.addColorStop(0, 'rgba(42,0,5,.42)'); sh.addColorStop(.28, 'rgba(42,0,5,0)');
    sh.addColorStop(.68, 'rgba(42,0,5,0)'); sh.addColorStop(1, 'rgba(42,0,5,.48)');
    c.fillStyle = sh; c.fillRect(335, 425, 330, 200);
    c.restore();
    // thin outline round each cream layer so the stripes read
    c.strokeStyle = 'rgba(176,143,100,.9)'; c.lineWidth = 3.5;
    [[430,448],[478,492],[522,536]].forEach(([a, b]) => {
      c.beginPath(); c.moveTo(340, a); c.ellipse(500, a, 160, 38, 0, Math.PI, 0, true); c.stroke();
      c.beginPath(); c.moveTo(340, b); c.ellipse(500, b, 160, 38, 0, Math.PI, 0, true); c.stroke();
    });
    c.strokeStyle = 'rgba(74,6,16,.6)'; c.lineWidth = 4;
    c.stroke(new Path2D('M340,430 L340,560 A160,38 0 0 0 660,560 L660,430'));

    // top: cream-cheese frosting, rosettes, red crumbs
    c.strokeStyle = '#b8997a'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(500, 430, 160, 38, 0, 0, TAU); c.stroke();
    c.lineWidth = 4;
    ROSETTES.forEach(p => {
      c.strokeStyle = '#c4a583';
      c.beginPath(); c.ellipse(p.x, p.y, 12, 9.5, 0, 0, TAU); c.stroke();
      c.beginPath(); c.arc(p.x, p.y, 4, .3, 4.6); c.stroke();
    });
    CRUMBS.forEach(k => { c.fillStyle = k.col; circle(c, k.x, k.y, k.r); });

    // candles: golden 2 and 0 (first clear a little margin round each, so they stand out)
    const strokeDigitOf = (cd) => cd.kind === 2 ? c.stroke(DIGIT_2) : (c.beginPath(), c.ellipse(30, 45, 24, 42, 0, 0, TAU), c.stroke());
    CANDLES.forEach(cd => {
      c.save();
      c.translate(cd.cx, CANDLE_BASE); c.scale(CANDLE_SCALE, CANDLE_SCALE); c.translate(-30, -88);
      c.globalCompositeOperation = 'destination-out';
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 34;
      strokeDigitOf(cd);
      c.restore();
    });
  }

  /* ---------- flames (drawn on their own layer so they can glow) ---------- */
  const FLAME_OUT = new Path2D('M0,-46 C9,-30 15,-18 15,-8 C15,2 8,8 0,8 C-8,8 -15,2 -15,-8 C-15,-18 -9,-30 0,-46Z');
  const FLAME_MID = new Path2D('M0,-36 C6,-24 10,-14 10,-6 C10,1 5,5 0,5 C-5,5 -10,1 -10,-6 C-10,-14 -6,-24 0,-36Z');
  const FLAME_IN  = new Path2D('M0,-22 C4,-14 6,-8 6,-3 C6,1 3,3 0,3 C-3,3 -6,1 -6,-3 C-6,-8 -4,-14 0,-22Z');

  function drawCandles(c) {          // golden 2 and 0 (drawn on the bold layer so they come out as dense characters)
    CANDLES.forEach(cd => {
      c.save();
      c.translate(cd.cx, CANDLE_BASE); c.scale(CANDLE_SCALE, CANDLE_SCALE); c.translate(-30, -88);
      c.lineCap = 'round'; c.lineJoin = 'round';
      const strokeDigit = () => cd.kind === 2 ? c.stroke(DIGIT_2) : (c.beginPath(), c.ellipse(30, 45, 24, 42, 0, 0, TAU), c.stroke());
      c.strokeStyle = '#8f6a12'; c.lineWidth = 20; strokeDigit();
      c.strokeStyle = '#d6a01a'; c.lineWidth = 12; strokeDigit();
      c.strokeStyle = '#3a2a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(30, -4); c.lineTo(30, -14); c.stroke();
      c.restore();
    });
  }

  function drawFlames(c, t, K) {
    drawCandles(c);
    CANDLES.forEach((cd, i) => {
      const s = cd.seed;
      const lean = wind(t + i * .3, 480 + i * 90) * 3 * K;
      const rot = ((Math.sin(t * 5.3 + s) * 3 + Math.sin(t * 8.1 + s * 2) * 2 + (Math.random() - .5) * 3) * K) + lean;
      const sy = 1 + (Math.sin(t * 7.7 + s) * .07 + Math.sin(t * 3.1 + s) * .05 + (Math.random() - .5) * .08) * K;
      const sx = 1 - (sy - 1) * .6;
      c.save();
      c.translate(cd.cx, WICK_Y);
      c.rotate(rot * D2R);
      c.scale(1.4 * sx, 1.4 * sy);
      const gl = c.createRadialGradient(0, -22, 2, 0, -22, 58);
      gl.addColorStop(0, 'rgba(255,170,40,.38)'); gl.addColorStop(1, 'rgba(255,170,40,0)');
      c.fillStyle = gl; circle(c, 0, -22, 58);
      c.fillStyle = '#e8590c'; c.fill(FLAME_OUT);
      c.fillStyle = '#ff8a00'; c.fill(FLAME_MID);
      c.fillStyle = '#ffb703'; c.fill(FLAME_IN);
      c.restore();
    });
  }

  /* =========================================================
     CHARACTER RENDERER
     ========================================================= */
  const out = $('ascii');
  const oc = out.getContext('2d');
  const lo = document.createElement('canvas');
  const fl = document.createElement('canvas');
  const loc = lo.getContext('2d', { willReadFrequently: true });
  const flc = fl.getContext('2d', { willReadFrequently: true });

  let cols, rows, cellW, cellH, dpr, noise, fontPx, sx, sy;

  function layout() {
    const W = out.parentElement.clientWidth || 900;
    cols = clamp(Math.round(W / 6.2), 96, 180);
    cellW = W / cols;
    cellH = cellW * 2;
    rows = Math.round(.72 * cols / 2);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    out.width = Math.round(W * dpr);
    out.height = Math.round(rows * cellH * dpr);
    out.style.height = rows * cellH + 'px';
    lo.width = fl.width = cols * 2;
    lo.height = fl.height = rows * 4;
    sx = lo.width / 1000; sy = lo.height / 720;

    const nr = mulberry32(7);
    noise = new Float32Array(cols * rows);
    for (let i = 0; i < noise.length; i++) noise[i] = (nr() - .5) * 1.7;

    oc.setTransform(dpr, 0, 0, dpr, 0, 0);
    oc.font = `100px ${FONT}`;
    const mw = oc.measureText('M').width / 100 || .6;
    fontPx = cellW / mw;
    oc.font = `${fontPx}px ${FONT}`;
    oc.textAlign = 'center';
    oc.textBaseline = 'middle';
  }

  /* turns a colour into the colour of its character:
     pale things get a light, soft ink; dark things get a deep, rich ink */
  const inkCache = new Map();
  function inkFor(r, g, b) {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let v = inkCache.get(key);
    if (v) return v;
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn);
    const C = mx - mn;
    const d = 1 - (.299 * rn + .587 * gn + .114 * bn);
    let h = 32;
    if (C >= .05) {
      if (mx === rn) h = ((gn - bn) / C) % 6;
      else if (mx === gn) h = (bn - rn) / C + 2;
      else h = (rn - gn) / C + 4;
      h *= 60; if (h < 0) h += 360;
    }
    const s = clamp(Math.min(1, C * 4) * .55 + d * .4, .12, .95);
    const l = clamp(.60 - .40 * d, .20, .56);
    v = `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
    inkCache.set(key, v);
    return v;
  }
  const directCache = new Map();
  function directInk(r, g, b) {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let v = directCache.get(key);
    if (!v) { v = `rgb(${r},${g},${b})`; directCache.set(key, v); }
    return v;
  }

  // average colour + coverage of one character cell (2 x 4 little pixels)
  let sCov = 0, sR = 0, sG = 0, sB = 0;
  function sample(data, wpx, x0, y0) {
    let sa = 0, r = 0, g = 0, b = 0;
    for (let yy = 0; yy < 4; yy++) {
      let i = ((y0 + yy) * wpx + x0) * 4;
      for (let xx = 0; xx < 2; xx++, i += 4) {
        const a = data[i + 3];
        if (a) { sa += a; r += data[i] * a; g += data[i + 1] * a; b += data[i + 2] * a; }
      }
    }
    sCov = sa / 2040;
    if (sa) { sR = Math.round(r / sa); sG = Math.round(g / sa); sB = Math.round(b / sa); }
  }

  const FLAME_CHARS = ['.', ':', '+', '*', '%', '@'];
  const FLAME_CUTS  = [.07, .15, .25, .45, .7, .88];

  function render(t) {
    const K = MOTION;
    loc.setTransform(1, 0, 0, 1, 0, 0); loc.clearRect(0, 0, lo.width, lo.height);
    loc.setTransform(sx, 0, 0, sy, 0, 0);
    drawBouquet(loc, t, K);
    drawCake(loc);

    flc.setTransform(1, 0, 0, 1, 0, 0); flc.clearRect(0, 0, fl.width, fl.height);
    flc.setTransform(sx, 0, 0, sy, 0, 0);
    drawFlames(flc, t, K);

    const A = loc.getImageData(0, 0, lo.width, lo.height).data;
    const B = flc.getImageData(0, 0, fl.width, fl.height).data;
    const wpx = lo.width;

    oc.clearRect(0, 0, cols * cellW, rows * cellH);
    const buckets = new Map();
    const put = (ink, x, y, ch) => {
      let arr = buckets.get(ink);
      if (!arr) { arr = []; buckets.set(ink, arr); }
      arr.push(x, y, ch);
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = c * 2, y0 = r * 4;
        sample(B, wpx, x0, y0);
        const fCov = sCov, fR = sR, fG = sG, fB = sB;
        sample(A, wpx, x0, y0);
        const mCov = sCov;
        const px = (c + .5) * cellW, py = (r + .5) * cellH;

        if (fCov >= .25 || (fCov >= .07 && mCov < .28)) {
          let k = 0; while (k < 5 && fCov >= FLAME_CUTS[k + 1]) k++;
          put(directInk(fR, fG, fB), px, py, FLAME_CHARS[k]);
        } else if (mCov >= .28) {
          const d = 1 - (.299 * sR + .587 * sG + .114 * sB) / 255;
          const edge = 1 - clamp((mCov - .28) / .5, 0, 1);
          let idx = Math.round(1.6 + d * 7.8 - edge * 2.2 + noise[r * cols + c]);
          idx = clamp(idx, 0, RAMP.length - 1);
          put(inkFor(sR, sG, sB), px, py, RAMP[idx]);
        }
      }
    }
    buckets.forEach((arr, ink) => {
      oc.fillStyle = ink;
      for (let i = 0; i < arr.length; i += 3) oc.fillText(arr[i + 2], arr[i], arr[i + 1]);
    });
  }

  /* ---------- run ---------- */
  layout();
  render(0);
  let last = 0;
  function loop(now) {
    if (now - last >= 33) { last = now; render(now / 1000); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 150); });

  /* =========================================================
     THE LETTER — click / tap to read it bigger
     ========================================================= */
  const letter = $('letter');
  const backdrop = $('backdrop');
  function setOpen(open) {
    letter.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
    letter.setAttribute('aria-expanded', String(open));
  }
  letter.addEventListener('click', () => setOpen(!letter.classList.contains('open')));
  letter.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!letter.classList.contains('open')); }
  });
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
})();