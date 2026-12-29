// Builds LeapStep-video.pptx: the six slides of the one-minute project video. Speaker notes are the narration.
// Numbers: LeapStep manuscript (PDF of 2026-12-28) and looped-alista/exp_full32 (slide 6).
// Slides 3, 4 and 5 answer the paper's RQ1, RQ2 and RQ3.
// `s.tag` names the group of the next objects; studio/film.js uses the names to time them.
// Usage: node make_video_deck.js <out.pptx> <apply_theme.js>; then run fix_charts.py on the output.
const path = require('path');
const [, , OUT, THEME_JS] = process.argv;
const { applyTheme } = require(THEME_JS);
const { THEME, H, pres, S, INK, MUTED, BLUE, ORANGE, GRAY, LBLUE, LORANGE, LINE, PANEL, WHITE, LOGO, nm, math, text, eq, line, arrow, poly, dot, rect, leap, leapF, start, nat, lp, ref, slide, axis, boxes, passRow } = require('./common.js');

['Opening', 'Idea', 'Result'].forEach((title) => pres.addSection({ title }));
const B = 18, box = (s, t, x, y, w, h, fill, ln, o = {}) => s.addText(t, { shape: S.rect, x, y: y - h / 2, w, h, fill: { color: fill }, line: { color: ln, width: 1.25 }, fontSize: B, color: INK, align: 'center', valign: 'middle', margin: 0.05, objectName: nm('Step'), ...o });

// 1 ---------------------------------------------------------------- one real token, both paths pass by pass (coordinates of Figure 1a)
{
  const s = pres.addSlide({ masterName: 'Title page', sectionTitle: 'Opening' });
  s.addText('LeapStep: Learning to Reduce Recurrent Computation in Looped Transformers', { placeholder: 'title' });
  s.addText([{ text: 'Xuanqi Zhang, Yushu Li, Jiaqi Liu, Xiaoxiao Li', options: { breakLine: true } },
    { text: 'University of British Columbia, Vector Institute', options: { fontSize: 16, color: MUTED } }], { placeholder: 'authors' });
  let lx = 0.7;
  [['ubc', 0.72, 'University of British Columbia'], ['vector', 0.62, 'Vector Institute'], ['tea', 0.55, 'TEA Lab']].forEach(([n, h, alt]) => {
    s.addImage({ path: path.join(__dirname, n + '.png'), x: lx, y: 0.95 - h / 2, w: LOGO[n] * h, h, altText: alt, objectName: alt + ' logo' });
    lx += LOGO[n] * h + 0.4;
  });
  const P = (v) => [6.9 + v[0] * 0.0345, 6.0 - v[1] * 0.0345];
  s.tag = 'first'; arrow(s, P(start), P(nat[0]), INK, 3);
  s.tag = 'gray'; for (let k = 1; k < nat.length; k++) line(s, P(nat[k - 1]), P(nat[k]), { color: GRAY, width: 2.5 });
  s.tag = 'orange'; for (let k = 1; k < lp.length; k++) line(s, P(lp[k - 1]), P(lp[k]), { color: ORANGE, width: 4.5 });
  s.tag = 'grayDots'; nat.slice(1, -1).forEach((v) => dot(s, P(v), 0.055, GRAY));
  s.tag = 'orangeDots'; lp.slice(1, -1).forEach((v) => dot(s, P(v), 0.065, ORANGE));
  s.tag = 'pass1'; dot(s, P(start), 0.085, INK, { fill: WHITE, width: 2 });
  text(s, 'pass 1', P(start)[0] - 0.5, P(start)[1] + 0.13, 1.0, 0.3, { fontSize: 17, align: 'center' });
  s.tag = 'pass2'; dot(s, P(nat[0]), 0.085, INK);
  const e1 = P(nat[nat.length - 1]), e2 = P(lp[lp.length - 1]);
  s.tag = 'grayEnd'; dot(s, e1, 0.12, GRAY, { fill: WHITE, width: 3 });
  text(s, 'uncorrected, exits at pass 11', e1[0] - 3.4, e1[1] + 0.2, 3.3, 0.3, { fontSize: 17, color: MUTED, align: 'right' });
  s.tag = 'orangeEnd'; dot(s, e2, 0.12, ORANGE, { fill: WHITE, width: 3 });
  text(s, 'LeapStep, exits at pass 7', e2[0] - 3.35, e2[1] + 0.12, 3.2, 0.3, { fontSize: 17, color: ORANGE, bold: true, align: 'right' });
  s.addNotes('LeapStep lets looped Transformers stop earlier. On this real token from Huginn, it exits at pass 7 instead of 11.');
}

// 2 ---------------------------------------------------------------- the loop
{
  const s = slide('Opening', 'A looped Transformer runs one block many times per token', '',
    'A looped Transformer runs the same block again and again for every token. Huginn does this 32 times by default, and about eleven times with early exit.');
  const y = 2.2;
  s.tag = 'loop';
  text(s, 'hidden state', 1.75, y - 0.25, 1.75, 0.5, { fontSize: 20, align: 'center', valign: 'middle' });
  arrow(s, [3.6, y], [4.95, y], INK, 2.25);
  box(s, 'Shared block (4 layers)', 4.95, y, 3.45, 1.15, LBLUE, BLUE, { fontSize: 20 });
  arrow(s, [8.4, y], [9.75, y], INK, 2.25);
  text(s, 'updated state', 9.85, y - 0.25, 1.75, 0.5, { fontSize: 20, align: 'center', valign: 'middle' });
  line(s, [10.72, y + 0.35], [10.72, y + 1.1], { width: 2 }); line(s, [10.72, y + 1.1], [2.62, y + 1.1], { width: 2 }); arrow(s, [2.62, y + 1.1], [2.62, y + 0.35], INK, 2);
  text(s, 'run it again', 5.65, y + 1.2, 2.05, 0.35, { fontSize: B, color: MUTED, align: 'center' });
  s.tag = 'unit'; text(s, 'passes per token', 9.93, 4.35, 2.7, 0.35, { fontSize: B, color: MUTED, align: 'right' });
  s.tag = 'all'; passRow(s, 4.85, 'All passes', 32, GRAY, '32');
  s.tag = 'exit'; passRow(s, 5.6, 'Early exit', 10.9, GRAY, '10.9');
}

// 3 ---------------------------------------------------------------- the car
{
  const s = slide('Idea', 'A single update can predict how the trajectory will turn', '',
    'After one pass, changing the step size can only go straight. A linear map can also turn. It removes 45 percent of the squared error to the final state, against 10 for the best step size.');
  const P = (v) => [1.0 + (v[0] - 16) * 0.0425, 6.0 - (v[1] - 22) * 0.0425], ctl = [start, ...nat].map(P), road = [];
  for (let i = 0; i < ctl.length - 1; i++) { // Catmull-Rom curve through the uncorrected passes
    const [p0, p1, p2, p3] = [ctl[Math.max(0, i - 1)], ctl[i], ctl[i + 1], ctl[Math.min(ctl.length - 1, i + 2)]];
    for (let k = 0; k < 10; k++) { const q = k / 10; road.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * q + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * q * q + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * q ** 3))); }
  }
  road.push(ctl[ctl.length - 1]);
  const now = P(nat[0]);
  s.tag = 'road'; poly(s, road, { line: LINE, width: 24, name: 'Path the model takes' });
  s.tag = 'straight'; line(s, now, [now[0], 1.55], { color: BLUE, width: 2.5, dash: 'dash' });
  s.tag = 'ahead'; for (let k = 2; k < lp.length; k++) line(s, P(lp[k - 1]), P(lp[k]), { color: ORANGE, width: 2, dash: 'sysDash' });
  s.tag = 'step'; arrow(s, P(start), now, BLUE, 5);
  s.tag = 'turn'; arrow(s, now, P(lp[1]), ORANGE, 6);
  s.tag = 'pass1'; dot(s, P(start), 0.075, INK, { fill: WHITE, width: 2 }); text(s, 'pass 1', P(start)[0] + 0.25, P(start)[1] - 0.15, 0.9, 0.32, { fontSize: 17 });
  s.tag = 'pass2'; dot(s, now, 0.1, INK);
  s.tag = 'goal'; dot(s, P(ref), 0.12, INK); text(s, 'pass 32', P(ref)[0] - 0.5, P(ref)[1] - 0.47, 1.0, 0.32, { fontSize: 17, bold: true, align: 'center' });
  s.tag = 'roadLabel'; text(s, 'path of the model', P(nat[3])[0] - 2.1, P(nat[3])[1] + 0.32, 2.1, 0.32, { fontSize: 17, color: MUTED, align: 'right' });
  s.tag = 'straightLabel'; text(s, 'step size: straight only', now[0] + 0.15, 1.47, 3.0, 0.32, { fontSize: 17, bold: true, color: BLUE });
  s.tag = 'turnLabel'; text(s, 'linear map: turns', now[0] + 0.35, now[1] + 0.2, 2.4, 0.35, { fontSize: 17, bold: true, color: ORANGE });
  s.tag = 'chart'; text(s, 'Squared error removed', 7.5, 1.45, 5.1, 0.35, { fontSize: B, bold: true });
  s.addChart(pres.charts.BAR, [{ name: 'Squared error removed', labels: ['Best step size', 'Linear map'], values: [0.10, 0.45] }],
    { x: 7.4, y: 1.95, w: 5.2, h: 4.4, ...axis(), barDir: 'col', barGapWidthPct: 70, chartColors: [H.accent3, H.accent2], valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.5, catAxisLabelFontSize: B, dataLabelFontSize: 22, dataLabelFontBold: true,
      showValue: true, dataLabelPosition: 'ctr', dataLabelColor: WHITE, dataLabelFormatCode: '0%', showLegend: false, altText: 'Squared error to pass 32 removed when predicting from pass 2: best step size 10%, linear map 45%', objectName: nm('Chart') });
}

// 4 ---------------------------------------------------------------- RQ2 (400 GSM8K development questions, same warm start and threshold)
{
  const s = slide('Idea', 'More accurate predictions do not always mean earlier exits', '',
    'But a closer guess is not always an earlier exit. Both maps land closer to the final state, yet one delays the exit, and the other stops two passes sooner. The direction of the error matters, not just its size.');
  const x0 = 2.85, x1 = 6.3, X = 7.6, u = 0.31;
  s.tag = 'left'; text(s, 'After one correction', 2.75, 1.4, 4.0, 0.35, { fontSize: B, bold: true }); text(s, 'distance left to the final state', 2.75, 1.78, 4.0, 0.35, { fontSize: 17, color: MUTED });
  s.tag = 'right'; text(s, 'Corrected at every early pass', X, 1.4, 5.0, 0.35, { fontSize: B, bold: true }); text(s, 'passes before the model exits', X, 1.78, 5.0, 0.35, { fontSize: 17, color: MUTED });
  s.tag = 'left'; line(s, [x0, 2.45], [x0, 5.45], { color: LINE, width: 1, dash: 'dash' });
  s.tag = 'right'; line(s, [X + 9.02 * u, 2.45], [X + 9.02 * u, 5.45], { color: GRAY, width: 1.25, dash: 'dash' });
  [['No correction', '', 1.0, 9.02, GRAY], ['State map', 'reads the state', 0.892, 10.79, BLUE], ['Residual map', 'reads the change', 0.854, 6.99, ORANGE]].forEach(([name, sub, d, n, color], i) => {
    const y = 2.85 + i * 1.1, at = x1 - d * (x1 - x0);
    s.tag = 'name' + i; text(s, name, 0.7, y - (sub ? 0.34 : 0.18), 2.0, 0.35, { fontSize: B, bold: true }); if (sub) text(s, sub, 0.7, y + 0.03, 2.05, 0.35, { fontSize: 17, color: MUTED });
    s.tag = 'dist' + i; if (d < 1) line(s, [x0, y], [at, y], { color, width: 6 });
    dot(s, [at, y], 0.1, color); line(s, [at + 0.1, y], [x1, y], { color, width: 2, dash: 'sysDash' }); dot(s, [x1, y], 0.11, INK, { fill: WHITE, width: 2.5 });
    text(s, `${(100 * d).toFixed(0)}%`, (at + x1) / 2 - 0.4, y - 0.45, 0.8, 0.35, { fontSize: B, color, align: 'center' });
    s.tag = 'bar' + i; for (let k = 0; k < 11; k++) { const part = Math.max(0, Math.min(1, n - k)); if (part > 0.05) rect(s, X + k * u, y - 0.18, 0.26 * part, 0.36, color, { name: 'Pass' }); }
    s.tag = 'num' + i; text(s, n.toFixed(1), 11.3, y - 0.22, 1.33, 0.44, { fontSize: i === 2 ? 26 : 20, bold: true, color, valign: 'middle', align: 'right' });
  });
  s.tag = 'left'; text(s, 'final state', x1 - 0.65, 5.35, 1.3, 0.35, { fontSize: 17, align: 'center' });
  s.tag = 'lesson'; text(s, 'What matters is the direction of the error, not only its size.', 2.75, 6.0, 9.8, 0.4, { fontSize: 20, bold: true });
}

// 5 ---------------------------------------------------------------- RQ3
{
  const s = slide('Idea', 'LeapStep learns from the model’s own trajectories', '',
    'LeapStep learns its maps from the frozen model’s own trajectories, without labels or backpropagation. After each early pass, a map turns the latest change into a correction toward the final state.');
  const a = [1.15, 4.35], f = [1.8, 2.45], pts = [f, [2.6, 4.1], [3.35, 2.8], [4.05, 4.0], [4.7, 3.15], [5.5, 3.6]];
  s.tag = 'learn'; text(s, '1. Learn from complete runs', 0.7, 1.45, 5.6, 0.4, { fontSize: 20, bold: true });
  s.tag = 'path'; for (let i = 1; i < pts.length; i++) line(s, pts[i - 1], pts[i], { color: GRAY, width: 2 });
  s.tag = 'taken'; dot(s, a, 0.08, INK); arrow(s, a, f, BLUE, 4); dot(s, f, 0.08, INK); text(s, 'latest change', 0.7, 4.5, 1.8, 0.4, { fontSize: B, bold: true, color: BLUE });
  s.tag = 'end'; dot(s, pts[5], 0.12, INK, { fill: WHITE, width: 2.5 }); text(s, 'final state', 4.85, 3.8, 1.4, 0.4, { fontSize: B, align: 'center' });
  s.tag = 'left'; arrow(s, f, [pts[5][0] - 0.11, pts[5][1] - 0.035], ORANGE, 4); text(s, 'what is left', 3.65, 2.4, 1.8, 0.4, { fontSize: B, bold: true, color: ORANGE });
  s.tag = 'fit'; arrow(s, [1.3, 5.5], [2.35, 5.5], BLUE, 4); box(s, 'Learned map', 2.35, 5.5, 1.9, 0.8, LORANGE, ORANGE); arrow(s, [4.25, 5.5], [5.3, 5.5], ORANGE, 4);
  s.tag = 'free'; text(s, 'no labels, no backpropagation', 0.7, 6.1, 5.2, 0.4, { fontSize: B, color: MUTED, align: 'center' });
  s.tag = 'use'; text(s, '2. Correct after each early pass', 7.2, 1.45, 5.4, 0.4, { fontSize: 20, bold: true });
  // Two-dimensional toy system, corrections from pass 2 on.
  const P = (v) => [11.65 + v[0] * 0.0173, 3.55 - v[1] * 0.031];
  for (let k = 2; k <= 5; k++) { s.tag = 'zig' + k; arrow(s, P(leap[k - 1]), P(leapF[k]), BLUE, 3.5); arrow(s, P(leapF[k]), P(leap[k]), ORANGE, 3.5); dot(s, P(leap[k - 1]), 0.07, INK); }
  s.tag = 'goal'; dot(s, P([0, 0]), 0.12, INK, { fill: WHITE, width: 2.5 }); text(s, [{ text: 'final', options: { breakLine: true } }, { text: 'state' }], 11.9, 3.2, 0.73, 0.7, { fontSize: B, valign: 'middle' });
  s.tag = 'legend'; line(s, [7.2, 5.5], [7.7, 5.5], { color: BLUE, width: 4 }); text(s, 'one pass', 7.85, 5.3, 1.4, 0.4, { fontSize: B, valign: 'middle' });
  line(s, [9.5, 5.5], [10.0, 5.5], { color: ORANGE, width: 4 }); text(s, 'learned correction', 10.15, 5.3, 2.4, 0.4, { fontSize: B, valign: 'middle' });
  s.tag = 'formula'; eq(s, 'h_k = f_k + C_k r_k', 7.2, 5.95, 5.0, 0.6, { fontSize: 28, align: 'left' });
}

// 6 ---------------------------------------------------------------- the result
{
  const s = slide('Result', '4.2× fewer layers than running all 32 passes', 'Huginn, 5,078 math problems; end-to-end time of single requests on an A100.',
    'On five thousand math problems, LeapStep uses 4.2 times fewer layers than all 32 passes, at comparable accuracy. Single requests finish 3.5 times faster.');
  const X = [0.7, 2.75, 8.0, 9.45, 11.05], W = [2.0, 5, 1.25, 1.4, 1.58];
  s.tag = 'head'; [['Passes per token', 1], ['Layers per token', 2], ['Accuracy', 3], ['Speedup, one request', 4]].forEach(([t, i]) => text(s, t, X[i], 1.5, W[i], 0.7, { fontSize: B, color: MUTED, valign: 'bottom', align: i > 1 ? 'right' : 'left' }));
  line(s, [0.7, 2.35], [12.63, 2.35], { color: INK, width: 1 });
  [['All 32 passes', 32, GRAY, '132', '56.4%', '1.0×'], ['Early exit', 10.9, GRAY, '47.5', '55.8%', '2.3×'], ['LeapStep', 6.8, ORANGE, '31.4', '56.0%', '3.5×']].forEach((r, i) => {
    const y = 2.6 + i * 1.05, me = i === 2;
    s.tag = 'head'; text(s, r[0], X[0], y, W[0], 0.7, { fontSize: B, bold: me, valign: 'middle' });
    s.tag = 'row' + i; boxes(s, X[1], y + 0.02, r[1], r[2], 0.26, 0.05);
    r.slice(3).forEach((v, j) => { s.tag = ['layers', 'acc', 'speed'][j] + i; text(s, v, X[j + 2], y, W[j + 2], 0.7, { fontSize: me ? 26 : 20, bold: me, valign: 'middle', align: 'right', color: me ? ORANGE : INK }); });
  });
  s.tag = 'head'; line(s, [0.7, 5.75], [12.63, 5.75], { color: INK, width: 1 });
  s.tag = 'url'; text(s, 'leapstep-loop.github.io/leapstep', 0.7, 6.0, 8, 0.45, { fontSize: 22, color: BLUE });
}

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log('wrote', OUT));
