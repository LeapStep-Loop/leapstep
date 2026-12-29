// Draws one frame of the project video from the recorded deck (dump_deck.js).
// Every object keeps its position from the slides; TIMELINE only says when and how it appears.
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const IN = 144, PT = 2;                       // 13.333 in = 1920 px, 72 pt = 1 in
const TAU = 2 * Math.PI, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
let deck, images = {};
const ALIAS = { tx1: 'dk1', tx2: 'dk2', bg1: 'lt1', bg2: 'lt2' };
const col = (c) => '#' + (deck.theme[ALIAS[c] || c] || c);

async function load(d) {
  deck = d;
  await Promise.all(d.slides.flatMap((s) => s.items).filter((i) => i.type === 'image').map((i) => new Promise((ok, no) => {
    const im = new Image(); im.onload = ok; im.onerror = no; im.src = 'deck/' + i.body; images[i.body] = im; })));
}

// ---------------------------------------------------------------- text
const font = (r) => `${r.italic ? 'italic ' : ''}${r.bold ? 'bold ' : ''}${r.size}px ${r.face === 'Cambria' ? 'Caladea, "Cambria Math", "DejaVu Serif", serif' : 'Arial, sans-serif'}`;
function layout(body, o, width) {
  const paras = [[]];
  for (const r of typeof body === 'string' ? [{ text: body, options: {} }] : body) {
    const q = { ...o, ...r.options }, small = q.subscript || q.superscript, full = (q.fontSize || 16) * PT;
    const run = { italic: q.italic, bold: q.bold, face: q.fontFace, color: col(q.color || 'tx1'), full, size: full * (small ? 0.62 : 1), dy: q.subscript ? full * 0.2 : q.superscript ? -full * 0.34 : 0 };
    for (const w of r.text.split(/(?<= )/)) paras[paras.length - 1].push({ ...run, text: w });
    if (r.options && r.options.breakLine) paras.push([]);
  }
  const lines = [];
  for (const p of paras) {
    let line = { runs: [], w: 0, h: 0 }, word = [], wordW = 0;
    const flush = () => { if (line.runs.length && line.w + wordW - space(word) > width + 1) { lines.push(line); line = { runs: [], w: 0, h: 0 }; } word.forEach((r) => { line.runs.push(r); line.w += r.w; line.h = Math.max(line.h, r.full * 1.17); }); word = []; wordW = 0; };
    for (const r of p) { g.font = font(r); r.w = g.measureText(r.text).width; word.push(r); wordW += r.w; if (r.text.endsWith(' ')) flush(); }
    flush(); line.last = true; line.after = (o.paraSpaceAfter || 0) * PT; lines.push(line);
  }
  return lines;
}
function space(word) { const r = word[word.length - 1]; if (!r || !r.text.endsWith(' ')) return 0; g.font = font(r); return g.measureText(' ').width; }
function drawText(body, o, box) {
  const [x, y, w, h] = box, lines = layout(body, o, w), H = lines.reduce((a, l, i) => a + l.h + (i < lines.length - 1 ? l.after || 0 : 0), 0);
  let cy = o.valign === 'middle' ? y + (h - H) / 2 : o.valign === 'bottom' ? y + h - H : y;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const l of lines) {
    const used = l.w - space(l.runs);
    let cx = o.align === 'center' ? x + (w - used) / 2 : o.align === 'right' ? x + w - used : x;
    const base = cy + l.h * 0.79;
    for (const r of l.runs) { g.font = font(r); g.fillStyle = r.color; g.fillText(r.text, cx, base + r.dy); cx += r.w; }
    cy += l.h + (l.after || 0);
  }
}
const label = (t, x, y, size, color, align = 'left', bold = false) => { g.font = `${bold ? 'bold ' : ''}${size * PT}px Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y); };

// ---------------------------------------------------------------- shapes
const DASH = { dash: [4, 3], sysDash: [3, 1], sysDot: [1, 1], solid: [] };
function stroke(l) { g.strokeStyle = col(l.color); g.lineWidth = l.width * PT; g.setLineDash((DASH[l.dashType] || []).map((v) => v * l.width * PT)); }
const ends = (o) => { const [x, y, w, h] = [o.x, o.y, o.w, o.h].map((v) => v * IN); return [[o.flipH ? x + w : x, o.flipV ? y + h : y], [o.flipH ? x : x + w, o.flipV ? y : y + h]]; };
function drawLine(o, p) {
  const [a, z] = ends(o), b = [lerp(a[0], z[0], p), lerp(a[1], z[1], p)], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 0.5) return;
  stroke(o.line); g.lineCap = o.line.endArrowType === 'none' && !o.line.dashType.match(/ash|Dot/) ? 'round' : 'butt';
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], arrow = o.line.endArrowType === 'triangle', head = Math.min(len, Math.max(12, 3.2 * o.line.width * PT)), half = head * 0.47;
  const stop = arrow ? [b[0] - u[0] * head * 0.8, b[1] - u[1] * head * 0.8] : b;
  g.beginPath(); g.moveTo(...a); g.lineTo(...stop); g.stroke(); g.setLineDash([]);
  if (arrow) { const c = [b[0] - u[0] * head, b[1] - u[1] * head]; g.fillStyle = col(o.line.color); g.beginPath(); g.moveTo(...b); g.lineTo(c[0] - u[1] * half, c[1] + u[0] * half); g.lineTo(c[0] + u[1] * half, c[1] - u[0] * half); g.fill(); }
}
function drawShape(kind, o, p) {
  const [x, y, w, h] = [o.x, o.y, o.w, o.h].map((v) => v * IN), hasLine = o.line && o.line.color;
  g.beginPath();
  if (kind === 'ellipse') { const s = lerp(0.4, 1, p); g.ellipse(x + w / 2, y + h / 2, w / 2 * s, h / 2 * s, 0, 0, TAU); }
  else if (kind === 'custGeom') {
    const pts = o.points.filter((q) => !q.close), closed = pts.length < o.points.length;
    const n = o.objectName.startsWith('Size') ? pts.length : Math.max(2, 1 + (pts.length - 1) * p), whole = Math.floor(n);
    pts.slice(0, whole).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](x + q.x * IN, y + q.y * IN));
    if (whole < pts.length) { const f = n - whole, a = pts[whole - 1], b = pts[whole]; g.lineTo(x + lerp(a.x, b.x, f) * IN, y + lerp(a.y, b.y, f) * IN); }
    if (closed) g.closePath();
  } else g.rect(x, y, w, h);
  if (o.fill && o.fill.color) { g.save(); g.globalAlpha *= 1 - (o.fill.transparency || 0) / 100; g.fillStyle = col(o.fill.color); g.fill(); g.restore(); }
  if (hasLine) { stroke({ dashType: 'solid', ...o.line }); g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke(); }
}

// ---------------------------------------------------------------- charts and tables; q(series, category) is the progress of one mark
function drawChart(it, q, alpha) {
  const o = it.o, [x, y, w, h] = [o.x, o.y, o.w, o.h].map((v) => v * IN), C = (o.chartColors || []).map(col), data = it.data;
  const INK = col('tx1'), AX = col('accent3');
  const show = (v, f) => f.startsWith('0%') ? Math.round(v * 100) + '%' : v.toFixed(1);
  if (it.body === 'scatter') {
    const L = o.layout, X = (v) => x + w * (L.x + L.w * (v - o.catAxisMinVal) / (o.catAxisMaxVal - o.catAxisMinVal)), Y = (v) => y + h * (L.y + L.h * (1 - (v - o.valAxisMinVal) / (o.valAxisMaxVal - o.valAxisMinVal)));
    g.globalAlpha = alpha; g.lineWidth = 1.5;
    for (let v = o.valAxisMinVal; v <= o.valAxisMaxVal; v++) { g.strokeStyle = v === o.valAxisMinVal ? AX : '#E3E6EA'; g.beginPath(); g.moveTo(X(o.catAxisMinVal), Y(v)); g.lineTo(X(o.catAxisMaxVal), Y(v)); g.stroke(); label(v, X(o.catAxisMinVal) - 14, Y(v), 16, col('tx2'), 'right'); }
    for (let v = o.catAxisMinVal; v <= o.catAxisMaxVal; v += o.catAxisMajorUnit) label(v, X(v), Y(o.valAxisMinVal) + 30, 16, col('tx2'), 'center');
    label(o.catAxisTitle, X((o.catAxisMinVal + o.catAxisMaxVal) / 2), Y(o.valAxisMinVal) + 78, 16, col('tx2'), 'center');
    g.save(); g.translate(x + 24, Y((o.valAxisMinVal + o.valAxisMaxVal) / 2)); g.rotate(-Math.PI / 2); label(o.valAxisTitle, 0, 0, 16, col('tx2'), 'center'); g.restore();
    data.slice(1).forEach((s, i) => {
      const p = q(i, 0); if (p <= 0) return;
      const pts = s.values.map((v, k) => [data[0].values[k], v]).filter((v) => v[1] !== null).map(([a, b]) => [X(a), Y(b)]);
      g.globalAlpha = 1; g.strokeStyle = g.fillStyle = C[i]; g.lineWidth = 4.5; g.beginPath(); g.moveTo(...pts[0]);
      const e = pts.length > 1 ? [lerp(pts[0][0], pts[1][0], ease(p)), lerp(pts[0][1], pts[1][1], ease(p))] : pts[0]; g.lineTo(...e); g.stroke();
      [pts[0], e].forEach((v) => { g.beginPath(); g.arc(...v, 10 * Math.min(1, p * 4), 0, TAU); g.fill(); });
    });
    return;
  }
  const cats = data[0].labels, n = cats.length, legend = o.showLegend ? 62 : 0;
  g.globalAlpha = alpha;
  if (o.barDir === 'bar') {
    g.font = `${o.catAxisLabelFontSize * PT}px Arial`; const lw = Math.max(...cats.map((c) => g.measureText(c).width)) + 18;
    const x0 = x + lw + 8, pw = w - lw - 14, slot = (h - legend) / n, S = data.length, bar = slot / (S + o.barGapWidthPct / 100) , top = (slot - bar * S) / 2;
    g.strokeStyle = AX; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0, y + slot * n); g.stroke();
    cats.forEach((c, i) => { label(c, x0 - 14, y + slot * (i + 0.5), o.catAxisLabelFontSize, INK, 'right');
      data.forEach((s, j) => { const p = q(j, i); if (p <= 0) return; const v = s.values[i], len = v / o.valAxisMaxVal * pw * ease(p); g.globalAlpha = 1; g.fillStyle = C[S === 1 ? (C.length > 1 ? i : 0) : j]; g.fillRect(x0 + 1, y + slot * i + top + j * bar, len, bar);
        g.globalAlpha = clamp(p * 3 - 1.6); label(show(v, o.dataLabelFormatCode), x0 + len + 10, y + slot * i + top + (j + 0.5) * bar, o.dataLabelFontSize, INK); g.globalAlpha = alpha; }); });
  } else {
    const base = y + h - legend - 62, ph = base - y, slot = w / n, bar = slot / (1 + o.barGapWidthPct / 100);
    g.strokeStyle = AX; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, base); g.lineTo(x + w, base); g.stroke();
    cats.forEach((c, i) => { label(c, x + slot * (i + 0.5), base + 32, o.catAxisLabelFontSize, INK, 'center'); let up = 0;
      data.forEach((s, j) => { const v = s.values[i], p = q(j, i); if (!v || p <= 0) return; const hh = v / o.valAxisMaxVal * ph * ease(p); g.globalAlpha = 1; g.fillStyle = C[data.length === 1 ? i : j]; g.fillRect(x + slot * (i + 0.5) - bar / 2, base - up - hh, bar, hh);
        g.globalAlpha = clamp(p * 3 - 1.6); label(show(v, o.dataLabelFormatCode), x + slot * (i + 0.5), base - up - hh / 2, o.dataLabelFontSize, '#fff', 'center', o.dataLabelFontBold); g.globalAlpha = alpha; up += hh; }); });
  }
  if (legend) {
    g.font = `${o.legendFontSize * PT}px Arial`; const ws = data.map((s) => g.measureText(s.name).width + 34), tot = ws.reduce((a, b) => a + b + 36, -36); let lx = x + (w - tot) / 2;
    data.forEach((s, j) => { g.fillStyle = C[j]; g.fillRect(lx, y + h - 27, 18, 18); label(s.name, lx + 28, y + h - 17, o.legendFontSize, INK); lx += ws[j] + 36; });
  }
}
function drawTable(it, p) {
  const o = it.o, n = it.body.length; let y = o.y * IN;
  it.body.forEach((row, i) => {
    let x = o.x * IN; const boxes = row.map((c, j) => [x, (x += o.colW[j] * IN, o.colW[j] * IN - 6)]);
    const hs = row.map((c, j) => layout(c.text, c.options, boxes[j][1]).reduce((a, l) => a + l.h, 0)), h = Math.max(o.rowH * IN, Math.max(...hs) + 14);
    g.globalAlpha = ease(p * n * 1.0 - i * 0.75);
    row.forEach((c, j) => drawText(c.text, { ...c.options, valign: i ? 'middle' : 'bottom' }, [boxes[j][0] + 3, y, boxes[j][1], h - (i ? 0 : 7)]));
    g.strokeStyle = '#D5D9DE'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(o.x * IN, y + h); g.lineTo(x, y + h); g.stroke();
    y += h;
  });
}
function drawItem(it, p, q) {
  const o = it.o; g.save();
  if (it.type === 'chart') { drawChart(it, q, ease(p)); g.restore(); return; }
  if (it.type === 'table') { drawTable(it, p); g.restore(); return; }
  if (it.type === 'shape' && it.body === 'line') { drawLine(o, ease(p)); g.restore(); return; }
  const sweep = it.body === 'custGeom' && !o.objectName.startsWith('Size');
  g.globalAlpha = sweep ? 1 : ease(p);
  if (it.type === 'image') g.drawImage(images[it.body], o.x * IN, o.y * IN, o.w * IN, o.h * IN);
  else if (it.type === 'shape') drawShape(it.body, o, sweep ? ease(p) : p);
  else { if (o.shape) drawShape(o.shape, o, 1); const m = (o.shape ? (o.margin === undefined ? 0.1 : o.margin) : 0) * IN; drawText(it.body, o, [o.x * IN + m, o.y * IN, o.w * IN - 2 * m, o.h * IN]); }
  g.restore();
}

// ---------------------------------------------------------------- timeline
// [group, start, duration, option]. A group is an object tag set in deck/make_video_deck.js.
// Start is 's<sentence>' of the narration, '@f' a fraction into it, '+t' or '-t' seconds later.
// Objects of a group follow one another; { all: true } brings them in together. { fill } keeps objects of one fill colour.
// For charts, { s, c } names the series or category to grow. Anything not listed is on screen from the start.
const TOG = { all: true }, BEAT = 0.55, slots = { all: true, fill: 'bg2' }, texts = { all: true, type: 'text' };
const TIMELINE = [
  // Both paths advance one pass per beat, starting with pass 2.
  [['pass1', 's0', 0.4, TOG], ['first', 's0+.2', 0.7], ['pass2', 's0+.8', 0.3], ['orange', 's0+1.1', 6 * BEAT], ['orangeDots', `s0+${1.1 + BEAT * 0.8}`, 5 * BEAT], ['gray', `s0+${1.1 + BEAT}`, 9 * BEAT], ['grayDots', `s0+${1.1 + BEAT * 1.8}`, 8 * BEAT],
    ['orangeEnd', `s0+${1.1 + 6 * BEAT}`, 0.4, TOG], ['grayEnd', `s0+${1.1 + 10 * BEAT}`, 0.4, TOG]],
  [['loop', 's0', 0.5, TOG], ['unit', 's1', 0.4], ['all', 's1', 0.4, slots], ['all', 's1', 0.4, { ...texts, not: '32' }], ['all', 's1+.1', 1.7, { fill: 'accent3' }], ['all', 's1+1.8', 0.4, { ...texts, only: '32' }],
    ['exit', 's1@.5', 0.4, slots], ['exit', 's1@.5', 0.4, { ...texts, not: '10.9' }], ['exit', 's1@.5+.5', 1.2, { fill: 'accent3' }], ['exit', 's1@.5+1.7', 0.4, { ...texts, only: '10.9' }]],
  [['road', 's0-.2', 1.2], ['roadLabel', 's0+.6', 0.5], ['goal', 's0+.8', 0.5, TOG], ['pass1', 's0-.2', 0.4, TOG], ['step', 's0+.2', 0.8], ['pass2', 's0+.9', 0.3], ['straight', 's0+1.2', 0.7], ['straightLabel', 's0+1.4', 0.5],
    ['turn', 's1', 0.6], ['turnLabel', 's1+.3', 0.5], ['ahead', 's1+.6', 1.5], ['chart', 's2', 0.5, TOG], ['chart', 's2+.4', 1.2, { c: 1 }], ['chart', 's2@.65', 0.9, { c: 0 }]],
  [['name0', 's0+.1', 0.4], ['left', 's0+.1', 0.5, TOG], ['dist0', 's0+.4', 0.9], ['name1', 's0@.6', 0.4, TOG], ['name2', 's0@.75', 0.4, TOG], ['dist1', 's1', 1.0], ['dist2', 's1+1.0', 1.0],
    ['right', 's1+2.1', 0.4, TOG], ['bar0', 's1+2.2', 0.7], ['num0', 's1+2.8', 0.3], ['bar1', 's1+3.0', 0.9], ['num1', 's1+3.9', 0.3], ['bar2', 's1@.72', 0.8], ['num2', 's1@.72+.8', 0.4], ['lesson', 's2', 0.6]],
  [['learn', 's0', 0.4], ['taken', 's0+.2', 1.2], ['path', 's0+1.4', 1.2], ['end', 's0+2.5', 0.4, TOG], ['left', 's0+2.9', 0.9], ['fit', 's0+3.8', 1.0], ['free', 's0@.75', 0.5],
    ['use', 's1', 0.4], [['goal', 'legend'], 's1+.1', 0.5, TOG], ['zig2', 's1+.3', 1.5], ['zig3', 's1+1.9', 1.2], ['zig4', 's1+3.2', 0.9], ['zig5', 's1+4.2', 0.7], ['formula', 's1@.6', 0.6]],
  [['head', 's0', 0.4, TOG], [['row0', 'row1', 'row2'], 's0', 0.4, slots], ['row0', 's0+.4', 1.6, { fill: 'accent3' }], ['layers0', 's0+1.9', 0.4], ['row1', 's0+2.2', 0.6, { fill: 'accent3' }], ['layers1', 's0+2.8', 0.4], ['row2', 's0+3.1', 0.7, { fill: 'accent2' }], ['layers2', 's0+3.8', 0.5],
    [['acc0', 'acc1', 'acc2'], 's0@.72', 0.9], [['speed0', 'speed1', 'speed2'], 's1', 1.2], ['url', 's1@.85', 0.6]],
];
function expand(spec, items, { fill, type, only, not }) {
  const tags = [].concat(spec), ids = items.map((it, i) => i).filter((i) => tags.includes(items[i].tag) && (!fill || (items[i].o.fill && items[i].type === 'shape' && items[i].o.fill.color === fill))
    && (!type || items[i].type === type) && (!only || items[i].body === only) && (!not || items[i].body !== not)).sort((a, b) => tags.indexOf(items[a].tag) - tags.indexOf(items[b].tag) || a - b);
  if (!ids.length) throw new Error('nothing tagged ' + tags);
  return ids;
}
const when = (s, sent) => { const m = /^s(\d+)(?:@([\d.]+))?(?:([+-][\d.]+))?$/.exec(s), [a, b] = sent[m[1]]; return a + (m[2] ? m[2] * (b - a) : 0) + Number(m[3] || 0); };
function schedule(n, sent) {
  const items = deck.slides[n].items, at = items.map(() => null), marks = {};
  for (const [spec, start, dur, opt = {}] of TIMELINE[n]) {
    const chart = opt.s !== undefined || opt.c !== undefined, ids = expand(spec, items, chart ? { type: 'chart' } : opt), t = when(start, sent);
    if (chart) { (marks[ids[0]] = marks[ids[0]] || []).push({ ...opt, t, dur }); continue; }
    ids.forEach((id, k) => { if (at[id]) throw new Error(`slide ${n + 1} item ${id} listed twice`); const step = opt.all ? 0 : dur / ids.length; at[id] = [t + k * step, opt.all ? dur : Math.max(step, items[id].type === 'shape' && ids.length > 1 ? step : 0.35)]; });
  }
  return { at, marks };
}

// ---------------------------------------------------------------- extra moving pieces
const along = (pts, p) => { const L = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1])); let d = clamp(p) * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, d / L[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= L[i]; } };
function token(x, y) { g.fillStyle = col('accent2'); g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
function car(x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  const box = (x0, y0, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.fill(); };
  [[-22, -19], [12, -19], [-22, 13], [12, 13]].forEach(([u, v]) => box(u, v, 13, 6, 2, '#1D2430'));
  box(-32, -16, 64, 32, 10, '#1D2430'); box(5, -11, 11, 22, 3, '#C9D9EE'); box(-20, -11, 8, 22, 3, '#C9D9EE'); g.restore();
}
const EXTRA = {
  1: (t, s) => { // a state going round the loop
    const t0 = s[0][0] + 0.6; if (t < t0) return; const y = 2.5, pts = [[2.62, y], [10.72, y], [10.72, 3.6], [2.62, 3.6], [2.62, y]].map((v) => v.map((q) => q * IN)); const v = along(pts, ((t - t0) / 1.6) % 1); if (v[1] > (y + 0.4) * IN || (v[0] > 3.6 * IN && v[0] < 9.75 * IN)) token(v[0], v[1]); },
  2: (t, s, it) => { // car: up to pass 2, back and forth on the straight line, then the turn
    const by = (n) => it.filter((v) => v.tag === n).map((v) => ends(v.o)), a = by('step')[0], now = a[1], up = by('straight')[0][1], turn = [now].concat(by('turn').concat(by('ahead')).map((e) => e[1]));
    const t0 = s[0][0] + 0.2, t2 = s[0][0] + 1.4, t3 = s[1][0]; let v;
    if (t < t2) v = [...along(a, ease((t - t0) / 1.1)).slice(0, 2), -Math.PI / 2];
    else if (t < t3) v = [now[0], lerp(now[1], up[1], 0.7 * Math.sin(Math.PI * clamp((t - t2) / (t3 - t2))) ** 2), -Math.PI / 2];
    else { const p = ease((t - t3) / 2.4), q = along(turn, p), k = clamp((t - t3) / 0.35); v = [q[0], q[1], lerp(-Math.PI / 2, q[2], k)]; }
    g.globalAlpha = ease((t - s[0][0] - 0.2) / 0.5); car(...v); g.globalAlpha = 1; },
};
const cache = {};
function draw(n, t, sent) {
  const items = deck.slides[n].items, { at, marks } = cache[n] = cache[n] || schedule(n, sent);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = '#fff'; g.fillRect(0, 0, 1920, 1080);
  if (EXTRA[n] && n !== 2) EXTRA[n](t, sent, items);
  items.forEach((it, i) => {
    const p = at[i] ? clamp((t - at[i][0]) / at[i][1]) : n ? clamp(t / 0.35) : 1;
    if (p <= 0) return;
    const m = marks[i], q = (s, c) => { if (!m) return p; const e = m.find((v) => (v.s === undefined || v.s === s) && (v.c === undefined || v.c === c)); if (!e) return 0;
      const nc = it.data[0].labels ? it.data[0].labels.length : 1; const lag = e.c === undefined && it.body !== 'scatter' ? 0.55 * c / nc : it.data.length > 1 && it.body !== 'scatter' ? 0.4 * s : 0; return clamp(((t - e.t) / e.dur - lag) / (1 - (e.c === undefined && it.body !== 'scatter' ? 0.55 : it.body !== 'scatter' ? 0.4 : 0))); };
    drawItem(it, p, q);
  });
  if (n === 2) EXTRA[n](t, sent, items);
}
