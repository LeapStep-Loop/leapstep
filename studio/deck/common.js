// Theme, layouts and drawing helpers shared by the full deck (make_deck.js) and the video deck (make_video_deck.js).
const pptxgen = require('pptxgenjs');
const THEME = {
  name: 'LeapStep', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: '1D2430', lt1: 'FFFFFF', dk2: '5B6472', lt2: 'F3F5F8', accent1: '1A5FB4', accent2: 'C8561E',
    accent3: '8A919D', accent4: 'C9D9EE', accent5: 'F0CDB9', accent6: 'D5D9DE', hlink: '1A5FB4', folHlink: '5B6472' },
};
const H = THEME.colors;
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = 'LeapStep: Learning to Reduce Recurrent Computation in Looped Transformers';
pres.author = 'Xuanqi Zhang, Yushu Li, Jiaqi Liu, Xiaoxiao Li';
const S = pres.ShapeType, C = pres.SchemeColor;
const INK = C.text1, MUTED = C.text2, BLUE = C.accent1, ORANGE = C.accent2, GRAY = C.accent3,
  LBLUE = C.accent4, LORANGE = C.accent5, LINE = C.accent6, PANEL = C.background2, WHITE = C.background1;
const MATH = 'Cambria';
const LOGO = { ubc: 0.7347, vector: 1.2436, tea: 2.6572 }; // width / height, transparent margins cropped

pres.defineSlideMaster({ title: 'Title page', background: { color: WHITE }, objects: [
  { placeholder: { options: { name: 'title', type: 'title', x: 0.7, y: 1.95, w: 6.0, h: 2.25, fontSize: 34, bold: true, color: INK, align: 'left', valign: 'top', margin: 0 }, text: '' } },
  { placeholder: { options: { name: 'authors', type: 'body', x: 0.7, y: 4.6, w: 6.0, h: 1.1, fontSize: 18, color: INK, align: 'left', valign: 'top', margin: 0 }, text: '' } },
] });
pres.defineSlideMaster({ title: 'Figure', background: { color: WHITE }, objects: [
  { placeholder: { options: { name: 'title', type: 'title', x: 0.7, y: 0.5, w: 11.93, h: 0.7, fontSize: 30, bold: true, color: INK, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
] });

let uid = 0;
const nm = (n) => `${n} ${++uid}`;
// "h_k = f_k + C_k r_k" -> runs with real subscripts; {..} groups; ^ is superscript.
function math(str, o = {}) {
  const runs = [], re = /([_^])(\{[^}]*\}|.)|([^_^]+)/g; let m;
  while ((m = re.exec(str))) {
    const base = { fontFace: MATH, italic: true, ...o };
    if (m[3]) runs.push({ text: m[3], options: base });
    else runs.push({ text: m[2].replace(/[{}]/g, ''), options: { ...base, [m[1] === '_' ? 'subscript' : 'superscript']: true } });
  }
  return runs;
}
const text = (s, t, x, y, w, h, o = {}) => s.addText(t, { x, y, w, h, margin: 0, fontSize: 16, color: INK, valign: 'top', align: 'left', isTextBox: true, objectName: nm('Text'), ...o });
const eq = (s, str, x, y, w, h, o = {}) => { const { color = INK, fontSize = 18, ...r } = o; text(s, math(str, { color, fontSize }), x, y, w, h, { valign: 'middle', align: 'center', fontSize, ...r }); };
function line(s, a, b, o = {}) {
  s.addShape(S.line, { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: Math.abs(b[1] - a[1]),
    flipH: b[0] < a[0], flipV: b[1] < a[1], objectName: nm('Line'),
    line: { color: o.color || INK, width: o.width || 1.5, dashType: o.dash || 'solid', endArrowType: o.arrow ? 'triangle' : 'none' } });
}
const arrow = (s, a, b, color, width = 2.5, o = {}) => line(s, a, b, { color, width, arrow: true, ...o });
// Filled polygon or open polyline through slide points.
function poly(s, pts, o = {}) {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  s.addShape(S.custGeom, { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, objectName: nm(o.name || 'Shape'),
    points: pts.map((q, i) => ({ x: q[0] - x, y: q[1] - y, ...(i ? {} : { moveTo: true }) })).concat(o.fill ? [{ close: true }] : []),
    ...(o.fill ? { fill: { color: o.fill, transparency: o.transparency || 0 } } : {}), line: o.line ? { color: o.line, width: o.width || 1 } : { type: 'none' } });
}
const dot = (s, p, r, color, o = {}) => s.addShape(S.ellipse, { x: p[0] - r, y: p[1] - r, w: 2 * r, h: 2 * r, fill: { color: o.fill || color }, line: { color, width: o.width || 0.75 }, objectName: nm('Dot') });
const rect = (s, x, y, w, h, fill, o = {}) => s.addShape(S.rect, { x, y, w, h, fill: { color: fill }, line: o.line ? { color: o.line, width: o.width || 1 } : { type: 'none' }, objectName: nm(o.name || 'Box') });

// Toy system shared with the web animation (anim.js).
const J = [0.85, -0.82], Q = 0.48, PHI = 0.2;
const block = (v) => [v[0] * J[0], v[1] * J[1]];
const native = [[-300, 50]], leap = [[-300, 50]], leapF = [null];
for (let k = 1; k <= 11; k++) native.push(block(native[k - 1]));
for (let k = 1; k <= 7; k++) {
  const p = leap[k - 1], c = Math.cos(PHI), n = Math.sin(PHI);
  leapF.push(block(p));
  leap.push(k < 2 ? block(p) : [Q * (c * p[0] - n * p[1]), Q * (n * p[0] + c * p[1])]);
}
// One held-out Huginn token in the frame of Figure 1a: pass 1, shared raw output of pass 2, then each path to its exit;
// ref is its pass-32 state in the same projection.
const start = [16.0, 38.0], nat = [[16.0, 69.8], [27.4, 91.4], [64.9, 112.9], [117.2, 119.8], [150.8, 93.3], [155.8, 61.1], [152.7, 42.0], [135.2, 23.0], [123.8, 23.6], [116.7, 32.5]], lp = [[16.0, 69.8], [43.4, 73.3], [62.9, 79.2], [86.7, 86.9], [112.7, 87.7], [131.9, 79.2], [141.4, 64.2]];
const ref = [120.5, 45.6];
const place = (ox, oy, sc) => (v) => [ox + v[0] * sc, oy - v[1] * sc];

// `note` records the conditions behind each slide's numbers; it is not shown.
function slide(section, title, note, script) {
  const s = pres.addSlide({ masterName: 'Figure', sectionTitle: section });
  s.addText(title, { placeholder: 'title' });
  s.addNotes(script);
  // Body coordinates start under the title; shift them to centre the figure on the slide.
  for (const f of ['addText', 'addShape', 'addChart', 'addTable', 'addImage']) {
    const add = s[f].bind(s);
    s[f] = (...args) => { const o = args[args.length - 1]; if (!o.placeholder) o.y += 0.3; return add(...args); };
  }
  return s;
}
const axis = () => ({ catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt', legendFontFace: '+mn-lt',
  catAxisLabelFontSize: 16, valAxisLabelFontSize: 16, dataLabelFontSize: 16, catAxisLabelColor: INK, valAxisLabelColor: MUTED, dataLabelColor: INK,
  valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLineShow: true, valAxisLineShow: false });
const hbar = (s, labels, values, box, o) => s.addChart(pres.charts.BAR, [{ name: o.name, labels, values }], { ...box, ...axis(), barDir: 'bar', barGapWidthPct: 55,
  catAxisOrientation: 'maxMin', valAxisHidden: true, valAxisMinVal: 0, showValue: true, dataLabelPosition: 'outEnd', showLegend: false, altText: o.alt, objectName: nm('Chart'), ...o.opt });

function boxes(s, x, y, n, color, w = 0.27, gap = 0.05, h = 0.62) {
  // 32 slots over two rows of 16; filled slots are average passes, the last one drawn in proportion.
  const bh = (h - 0.08) / 2;
  for (let i = 0; i < 32; i++) {
    const bx = x + (i % 16) * (w + gap), by = y + Math.floor(i / 16) * (bh + 0.08), part = Math.max(0, Math.min(1, n - i));
    rect(s, bx, by, w, bh, PANEL, { name: 'Pass slot' });
    if (part > 0) rect(s, bx, by, w * part, bh, color, { name: 'Pass' });
  }
}
function passRow(s, y, label, n, color, value) {
  text(s, label, 0.7, y - 0.05, 1.8, 0.4, { fontSize: 16, valign: 'middle' });
  for (let i = 0; i < 32; i++) { const bx = 2.6 + i * 0.27, part = Math.max(0, Math.min(1, n - i)); rect(s, bx, y, 0.22, 0.3, PANEL, { name: 'Pass slot' }); if (part > 0) rect(s, bx, y, 0.22 * part, 0.3, color, { name: 'Pass' }); }
  text(s, value, 11.6, y - 0.05, 1.03, 0.4, { fontSize: 20, bold: true, align: 'right', valign: 'middle' });
}

module.exports = { THEME, H, pres, S, C, INK, MUTED, BLUE, ORANGE, GRAY, LBLUE, LORANGE, LINE, PANEL, WHITE, MATH, LOGO, nm, math, text, eq, line, arrow, poly, dot, rect, native, leap, leapF, start, nat, lp, ref, place, slide, axis, hbar, boxes, passRow };
