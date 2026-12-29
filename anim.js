// Schematic animation of native recurrence vs. LeapStep on a 2-D toy system.
// Native:   h_k = f_k = J h_{k-1}            (target h_32 at the origin)
// LeapStep: h_k = f_k + C_k r_k  for k >= 2, chosen so that the error
//           contracts by Q and turns by PHI each corrected pass.
// Exit test (both): ||r_k|| <= EPS * ||f_k||, with a hidden offset so ||f_k|| is a state norm.

(function () {
  const J = [0.85, -0.82];          // diagonal of J: slow progress, persistent sideways oscillation
  const START = [-300, 50];
  const OFFSET = [0, 1000];
  const Q = 0.48, PHI = 0.2, EPS = 0.016, MAX_PASSES = 12;

  const BLUE = '#2b63b0', ORANGE = '#c8561e', GRAY = '#8a919d', INK = '#1d2430';
  const MATH = 'italic 15px "Times New Roman", STIXGeneral, serif';

  const norm = v => Math.hypot(v[0], v[1]);
  const applyJ = v => [J[0] * v[0], J[1] * v[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function simulate(leap) {
    const h = [START], f = [null], ratio = [null];
    let exit = MAX_PASSES;
    for (let k = 1; k <= MAX_PASSES; k++) {
      const prev = h[k - 1];
      const fk = applyJ(prev);
      const rk = sub(fk, prev);
      f.push(fk);
      ratio.push(norm(rk) / norm([fk[0] + OFFSET[0], fk[1] + OFFSET[1]]));
      if (leap && k >= 2) {
        const c = Math.cos(PHI), s = Math.sin(PHI);
        h.push([Q * (c * prev[0] - s * prev[1]), Q * (s * prev[0] + c * prev[1])]);
      } else {
        h.push(fk);
      }
      if (ratio[k] <= EPS) { exit = k; break; }
    }
    return { h, f, ratio, exit };
  }

  const native = simulate(false);
  const leap = simulate(true);
  const LAST = native.exit;               // 11
  const PASS_MS = 1250, HOLD_MS = 3800;
  const TOTAL_MS = LAST * PASS_MS + HOLD_MS;

  // ---------- canvases ----------
  const traj = document.getElementById('traj');
  const chart = document.getElementById('exitchart');
  if (!traj || !chart) return;
  const TW = 620, TH = 360, CW = 340, CH = 360;

  function fit(canvas, w) {
    const dpr = window.devicePixelRatio || 1;
    const css = canvas.clientWidth || w;
    canvas.width = Math.round(css * dpr);
    canvas.height = Math.round(css * (canvas === traj ? TH / TW : CH / CW) * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);
    return ctx;
  }
  let tctx, cctx;
  function resize() { tctx = fit(traj, TW); cctx = fit(chart, CW); draw(); }

  // toy coordinates -> trajectory canvas
  const S = 1.62, OX = 548, OY = 190;
  const P = v => [OX + v[0] * S, OY - v[1] * S];

  // ---------- drawing helpers ----------
  function arrow(ctx, a, b, color, t, width = 2.4, halo = null) {
    if (t <= 0) return;
    const A = P(a), B = P(lerp(a, b, t));
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (len < 2) return;
    const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const head = Math.min(9, len * 0.45);
    const tail = [B[0] - Math.cos(ang) * head * 0.8, B[1] - Math.sin(ang) * head * 0.8];
    ctx.lineCap = 'round';
    if (halo) {
      ctx.strokeStyle = halo; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke();
    }
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...tail); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...B);
    ctx.lineTo(B[0] - head * Math.cos(ang - 0.42), B[1] - head * Math.sin(ang - 0.42));
    ctx.lineTo(B[0] - head * Math.cos(ang + 0.42), B[1] - head * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
  }

  function dot(ctx, v, r, fill, stroke) {
    const p = P(v);
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 2 * Math.PI);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function label(ctx, text, v, dx, dy, color, font = MATH) {
    const p = P(v);
    ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.fillText(text, p[0] + dx, p[1] + dy);
  }

  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub_ = n => String(n).split('').map(d => SUB[+d]).join('');

  // ---------- trajectory panel ----------
  const SANS = '12.5px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';

  function drawBackground(ctx) {
    ctx.fillStyle = '#f4f7fb'; ctx.fillRect(0, 0, TW, TH);
    const c = P([0, 0]);
    for (let i = 8; i >= 1; i--) {
      ctx.beginPath();
      ctx.ellipse(c[0], c[1], i * 58, i * 36, 0, 0, 2 * Math.PI);
      ctx.fillStyle = `rgba(60, 110, 175, ${0.03 + (8 - i) * 0.006})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 110, 175, 0.12)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.font = SANS; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let lx = 16;
    [[GRAY, 'uncorrected pass'], [BLUE, 'residual rₖ'], [ORANGE, 'correction Cₖrₖ']].forEach(([col, text]) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(lx, 18); ctx.lineTo(lx + 18, 18); ctx.stroke();
      lx += 24;
      ctx.fillStyle = '#444'; ctx.fillText(text, lx, 18);
      lx += ctx.measureText(text).width + 22;
    });
  }

  function drawTrajectory(K, u, done) {
    const ctx = tctx;
    ctx.clearRect(0, 0, TW, TH);
    drawBackground(ctx);
    const PAST = 0.32;   // opacity of finished passes

    // native path (gray), one segment per pass
    const nPasses = done ? LAST : K;
    for (let j = 1; j <= nPasses; j++) {
      const current = j === K && !done;
      const t = current ? ease(u / 0.85) : 1;
      const a = native.h[j - 1], b = native.h[j];
      ctx.globalAlpha = current ? 1 : 0.7;
      ctx.strokeStyle = GRAY; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(lerp(a, b, t))); ctx.stroke();
      if (t === 1) dot(ctx, b, 3.4, GRAY);
    }
    ctx.globalAlpha = 1;

    // LeapStep: path through the corrected states, drawn as a soft band
    const lPasses = Math.min(done ? leap.exit : K, leap.exit);
    const reached = [];
    for (let j = 0; j <= lPasses; j++) {
      const current = j === K && !done;
      if (!current || u > 0.95) reached.push(leap.h[j]);
    }
    if (reached.length > 1) {
      ctx.strokeStyle = 'rgba(200, 86, 30, 0.16)'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...P(reached[0]));
      reached.slice(1).forEach(v => ctx.lineTo(...P(v)));
      ctx.stroke();
    }

    for (let j = 1; j <= lPasses; j++) {
      const current = j === K && !done;
      const tr = current ? ease(u / 0.42) : 1;
      const tc = current ? ease((u - 0.5) / 0.42) : 1;
      const prev = leap.h[j - 1], fj = leap.f[j], hj = leap.h[j];

      if (current && j >= 2 && u > 0.45) {
        // a step size can only move along r_j
        const dir = sub(fj, prev), L = norm(dir);
        const far = [prev[0] + dir[0] / L * 150, prev[1] + dir[1] / L * 150];
        const back = [prev[0] - dir[0] / L * 30, prev[1] - dir[1] / L * 30];
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 32, TW, TH - 32); ctx.clip();
        ctx.globalAlpha = 0.8 * clamp01((u - 0.45) / 0.15);
        ctx.setLineDash([5, 5]); ctx.strokeStyle = BLUE; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(...P(back)); ctx.lineTo(...P(far)); ctx.stroke();
        if (j === 2) {
          ctx.setLineDash([]);
          ctx.globalAlpha = clamp01((u - 0.5) / 0.15);
          const q = P(far);
          ctx.font = SANS; ctx.fillStyle = BLUE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('any step size stays on this line', Math.min(q[0] + 8, TW - 200), Math.max(q[1], 44));
        }
        ctx.restore();
      }

      ctx.globalAlpha = current ? 1 : PAST;
      arrow(ctx, prev, fj, BLUE, tr, current ? 2.4 : 1.8);
      if (j >= 2) arrow(ctx, fj, hj, ORANGE, tc, current ? 2.6 : 2);
      if (tr === 1 && j >= 2) dot(ctx, fj, 2.6, BLUE);
      ctx.globalAlpha = 1;
      if (tr === 1 && j === 1) dot(ctx, fj, 4.2, INK);
      if (j >= 2 && tc === 1) dot(ctx, hj, 4.2, INK);

      if (current) {
        if (tr > 0.5) {
          label(ctx, j === 1 ? 'h' + sub_(1) : 'f' + sub_(j), fj, 8, j === 1 ? 14 : -12, INK);
          const mr = lerp(prev, fj, 0.5);
          label(ctx, 'r' + sub_(j), mr, 8, 0, BLUE);
        }
        if (j >= 2 && tc > 0.5) {
          label(ctx, 'C' + sub_(j) + 'r' + sub_(j), lerp(fj, hj, 0.5), 4, -14, ORANGE);
          label(ctx, 'h' + sub_(j), hj, 8, 14, INK);
        }
      }
    }

    // start and target
    dot(ctx, START, 4.2, INK);
    label(ctx, 'h₀', START, -22, -12, INK);
    dot(ctx, [0, 0], 6, '#fff', INK);
    label(ctx, 'h₃₂', [0, 0], 12, 0, INK);

    // exit markers, with their labels in the lower-right corner
    ctx.font = '600 13px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    const leapExited = done || K > leap.exit || (K === leap.exit && u > 0.95);
    if (leapExited) {
      dot(ctx, leap.h[leap.exit], 9, 'rgba(0,0,0,0)', ORANGE);
      ctx.fillStyle = ORANGE;
      ctx.fillText(`LeapStep exits after ${leap.exit} passes`, TW - 16, TH - 40);
    }
    const nativeExited = done || (K === LAST && u > 0.9);
    if (nativeExited) {
      dot(ctx, native.h[LAST], 8, 'rgba(0,0,0,0)', GRAY);
      ctx.fillStyle = '#5f6672';
      ctx.fillText(`uncorrected: exits after ${LAST} passes`, TW - 16, TH - 18);
    }
    ctx.textAlign = 'left';
  }

  // ---------- exit-test panel ----------
  const M = { l: 50, r: 14, t: 30, b: 42 };
  const YMIN = Math.log10(0.006), YMAX = Math.log10(0.16);
  const cx = k => M.l + (k - 1) / (MAX_PASSES - 1) * (CW - M.l - M.r);
  const cy = v => M.t + (YMAX - Math.log10(v)) / (YMAX - YMIN) * (CH - M.t - M.b);

  function drawChart(K, u, done) {
    const ctx = cctx;
    ctx.clearRect(0, 0, CW, CH);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, CW, CH);
    const sans = '12px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
    ctx.font = '600 13px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
    ctx.fillStyle = '#333'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText('Exit test', M.l, 12);

    // axes and grid
    ctx.font = sans; ctx.strokeStyle = '#e3e6ea'; ctx.lineWidth = 1; ctx.fillStyle = '#666';
    [0.01, 0.03, 0.1].forEach(v => {
      ctx.beginPath(); ctx.moveTo(M.l, cy(v)); ctx.lineTo(CW - M.r, cy(v)); ctx.stroke();
      ctx.textAlign = 'right'; ctx.fillText(String(v), M.l - 6, cy(v));
    });
    ctx.textAlign = 'center';
    for (let k = 1; k <= MAX_PASSES; k += (k < 3 ? 1 : 2)) {
      ctx.fillText(String(k), cx(k), CH - M.b + 14);
    }
    ctx.fillText('pass k', (M.l + CW - M.r) / 2, CH - 10);
    ctx.save();
    ctx.translate(13, (M.t + CH - M.b) / 2); ctx.rotate(-Math.PI / 2);
    ctx.font = sans; ctx.fillStyle = '#444';
    ctx.fillText('‖rₖ‖ / ‖fₖ‖ (log scale)', 0, 0);
    ctx.restore();

    // threshold
    ctx.save();
    ctx.setLineDash([6, 4]); ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(M.l, cy(EPS)); ctx.lineTo(CW - M.r, cy(EPS)); ctx.stroke();
    ctx.restore();
    ctx.font = MATH; ctx.fillStyle = INK; ctx.textAlign = 'right';
    ctx.fillText('ε', CW - M.r - 2, cy(EPS) - 10);

    function series(run, color, last) {
      const shown = done ? last : Math.min(K, last);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
      for (let k = 1; k <= shown; k++) {
        const t = (k < K || done) ? 1 : ease((u - 0.25) / 0.3);
        if (t <= 0) continue;
        if (k >= 2) {
          const a = [cx(k - 1), cy(run.ratio[k - 1])], b = [cx(k), cy(run.ratio[k])];
          ctx.beginPath(); ctx.moveTo(...a);
          ctx.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); ctx.stroke();
        }
        if (t === 1) {
          ctx.beginPath(); ctx.arc(cx(k), cy(run.ratio[k]), 3.4, 0, 2 * Math.PI); ctx.fill();
        }
      }
    }
    series(native, GRAY, LAST);
    series(leap, ORANGE, leap.exit);

    ctx.textAlign = 'left'; ctx.font = sans;
    if (done || K > leap.exit || (K === leap.exit && u > 0.6)) {
      ctx.fillStyle = ORANGE;
      ctx.fillText('LeapStep', cx(leap.exit) - 40, cy(leap.ratio[leap.exit]) + 18);
    }
    if (done || (K === LAST && u > 0.6)) {
      ctx.fillStyle = '#5f6672';
      ctx.fillText('uncorrected', cx(LAST) - 46, cy(native.ratio[LAST]) + 18);
    }
  }

  // ---------- pass counters and narration ----------
  function makeBoxes(id, n) {
    const el = document.getElementById(id);
    el.innerHTML = '';
    for (let i = 0; i < n; i++) el.appendChild(document.createElement('i'));
    return el.children;
  }
  const nBoxes = makeBoxes('boxes-native', LAST);
  const lBoxes = makeBoxes('boxes-leap', LAST);
  const nCount = document.getElementById('count-native');
  const lCount = document.getElementById('count-leap');
  const narration = document.getElementById('narration');

  function setCounters(K, u, done) {
    const ran = done ? LAST : (u > 0.05 ? K : K - 1);
    const nRun = Math.min(ran, LAST), lRun = Math.min(ran, leap.exit);
    for (let i = 0; i < LAST; i++) {
      nBoxes[i].className = i < nRun ? 'on native' : '';
      lBoxes[i].className = i < lRun ? 'on leap' : (i >= leap.exit ? 'off' : '');
    }
    nCount.textContent = nRun + (nRun === 1 ? ' pass' : ' passes');
    lCount.textContent = lRun + (lRun === 1 ? ' pass' : ' passes');
  }

  function story(K, u, done) {
    if (done) return `Both decoders use the same exit test. LeapStep reaches it after <b>${leap.exit}</b> passes, the uncorrected model after <b>${LAST}</b>. On Huginn, the averages are 6.8 and 10.9 passes per token, against 32 when every pass runs.`;
    if (K === 1) return '<b>Pass 1.</b> The frozen block runs once. Its change to the hidden state is the residual <i>r</i><sub>1</sub>.';
    if (K === 2) return u < 0.48
      ? '<b>Pass 2.</b> A new residual <i>r</i><sub>2</sub>. A step-size rule could only stretch or shrink it.'
      : '<b>Pass 2.</b> LeapStep adds a learned correction <i>C</i><sub>2</sub><i>r</i><sub>2</sub>, which leaves the line of <i>r</i><sub>2</sub> and points toward later passes.';
    if (K < leap.exit) return `<b>Pass ${K}.</b> The next pass starts from the corrected state and supplies a fresh residual, which the next map corrects again.`;
    if (K === leap.exit) return `<b>Pass ${K}.</b> The exit test uses the uncorrected residual: ‖<i>r</i><sub>${K}</sub>‖ ≤ ε‖<i>f</i><sub>${K}</sub>‖. LeapStep stops here.`;
    return `<b>Pass ${K}.</b> The uncorrected model keeps oscillating toward <i>h</i><sub>32</sub> until its residual passes the same test.`;
  }

  // ---------- timeline ----------
  let elapsed = 0, last = null, playing = true, raf = null, visible = true, lastStory = '';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function state() {
    const t = elapsed % TOTAL_MS;
    if (t >= LAST * PASS_MS) return { K: LAST, u: 1, done: true };
    return { K: Math.floor(t / PASS_MS) + 1, u: (t % PASS_MS) / PASS_MS, done: false };
  }

  function draw() {
    if (!tctx) return;
    const { K, u, done } = state();
    drawTrajectory(K, u, done);
    drawChart(K, u, done);
    setCounters(K, u, done);
    const s = story(K, u, done);
    if (s !== lastStory) { narration.innerHTML = s; lastStory = s; }
  }

  function frame(now) {
    if (last !== null) elapsed += now - last;
    last = now;
    draw();
    raf = (playing && visible) ? requestAnimationFrame(frame) : null;
  }

  function start() {
    if (!raf && playing && visible) { last = null; raf = requestAnimationFrame(frame); }
  }

  const playBtn = document.getElementById('anim-play');
  const replayBtn = document.getElementById('anim-replay');
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) { if (state().done) elapsed = 0; start(); }
  });
  replayBtn.addEventListener('click', () => {
    elapsed = 0; playing = true; playBtn.textContent = 'Pause'; draw(); start();
  });

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) start();
  }).observe(traj);

  if (window.ResizeObserver) new ResizeObserver(resize).observe(traj);
  window.addEventListener('resize', resize);

  if (reduce) {
    playing = false; playBtn.textContent = 'Play';
    elapsed = LAST * PASS_MS;   // show the finished picture
  }
  // ?t=<ms> freezes the animation at that moment (for checking frames)
  const frozen = new URLSearchParams(location.search).get('t');
  if (frozen !== null) { playing = false; playBtn.textContent = 'Play'; elapsed = +frozen; }
  resize();
  start();
})();
