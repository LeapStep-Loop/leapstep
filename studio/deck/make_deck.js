// Builds LeapStep.pptx, the full 12-slide deck.
// Numbers: LeapStep manuscript (PDF of 2026-12-28) and looped-alista/exp_full32 (slide 9).
// Usage: node make_deck.js <out.pptx> <apply_theme.js>; then run fix_charts.py on the output.
const path = require('path');
const [, , OUT, THEME_JS] = process.argv;
const { applyTheme } = require(THEME_JS);

const { THEME, H, pres, S, C, INK, MUTED, BLUE, ORANGE, GRAY, LBLUE, LORANGE, LINE, PANEL, WHITE, MATH, LOGO, nm, math, text, eq, line, arrow, poly, dot, rect, native, leap, leapF, start, nat, lp, ref, place, slide, axis, hbar, boxes, passRow } = require('./common.js');

['Opening', 'Observations', 'Method', 'Results', 'Closing'].forEach((title) => pres.addSection({ title }));

// 1 ---------------------------------------------------------------- title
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
  // One held-out Huginn token, 2-D projection: coordinates of Figure 1a in the manuscript.
  const P = (v) => [6.9 + v[0] * 0.0345, 6.0 - v[1] * 0.0345];
  arrow(s, P(start), P(nat[0]), INK, 3);
  for (let k = 1; k < nat.length; k++) line(s, P(nat[k - 1]), P(nat[k]), { color: GRAY, width: 2.25 });
  for (let k = 1; k < lp.length; k++) line(s, P(lp[k - 1]), P(lp[k]), { color: ORANGE, width: 4 });
  nat.slice(1, -1).forEach((v) => dot(s, P(v), 0.055, GRAY)); lp.slice(1, -1).forEach((v) => dot(s, P(v), 0.065, ORANGE));
  dot(s, P(start), 0.085, INK, { fill: WHITE, width: 2 }); dot(s, P(nat[0]), 0.085, INK);
  const e1 = P(nat[nat.length - 1]), e2 = P(lp[lp.length - 1]);
  dot(s, e1, 0.12, GRAY, { fill: WHITE, width: 3 }); dot(s, e2, 0.12, ORANGE, { fill: WHITE, width: 3 });
  text(s, 'pass 1', P(start)[0] - 0.5, P(start)[1] + 0.13, 1.0, 0.3, { fontSize: 16, align: 'center' });
  text(s, 'uncorrected, exits at pass 11', e1[0] - 3.2, e1[1] + 0.2, 3.1, 0.3, { fontSize: 16, color: MUTED, align: 'right' });
  text(s, 'LeapStep, exits at pass 7', e2[0] - 3.15, e2[1] + 0.12, 3.0, 0.3, { fontSize: 16, color: ORANGE, bold: true, align: 'right' });
  s.addNotes('A looped Transformer runs the same block again and again for every token. How much of that computation can we predict, and skip? Here is one real token on Huginn. With LeapStep it stops at pass 7 instead of 11.');
}

// 2 ---------------------------------------------------------------- loop
{
  const s = slide('Opening', 'A looped Transformer runs one block many times per token',
    'Huginn-0125, 3.5B parameters. Average passes on 5,078 math problems.',
    'Huginn has 3.5 billion parameters and one shared block of four layers. By default it runs that block 32 times per token. The change made by one pass is called the residual. Early exit stops when the residual is small, and still needs about eleven passes, one after another.');
  const y = 2.35;
  eq(s, 'h_{k−1}', 1.0, y - 0.3, 0.9, 0.6, { fontSize: 24 });
  arrow(s, [1.95, y], [2.9, y], INK, 2);
  s.addText('Shared block (4 layers)', { shape: S.rect, x: 2.9, y: y - 0.5, w: 2.7, h: 1.0, fill: { color: LBLUE }, line: { color: BLUE, width: 1.25 }, fontSize: 17, color: INK, align: 'center', valign: 'middle', objectName: 'Shared block' });
  arrow(s, [5.6, y], [6.55, y], INK, 2);
  eq(s, 'f_k', 6.6, y - 0.3, 0.6, 0.6, { fontSize: 24 });
  line(s, [6.9, y + 0.35], [6.9, y + 0.95]); line(s, [6.9, y + 0.95], [1.45, y + 0.95]); arrow(s, [1.45, y + 0.95], [1.45, y + 0.35], INK, 1.5);
  text(s, 'run it again', 3.3, y + 1.02, 1.9, 0.3, { fontSize: 16, color: MUTED, align: 'center' });
  text(s, [{ text: 'Residual of pass ', options: {} }, ...math('k', {})], 8.2, 1.65, 4.4, 0.35, { fontSize: 16, color: MUTED });
  eq(s, 'r_k = f_k − h_{k−1}', 8.2, 2.0, 4.4, 0.5, { fontSize: 24, align: 'left', color: BLUE });
  text(s, 'Stop when', 8.2, 2.75, 4.4, 0.35, { fontSize: 16, color: MUTED });
  eq(s, '‖r_k‖ ≤ ε ‖f_k‖', 8.2, 3.1, 4.4, 0.5, { fontSize: 24, align: 'left' });
  passRow(s, 4.65, 'All passes', 32, GRAY, '32'); passRow(s, 5.45, 'Early exit', 10.9, GRAY, '10.9');
  text(s, 'passes per token', 10.13, 4.17, 2.5, 0.35, { fontSize: 16, color: MUTED, align: 'right' });
}

// 3 ---------------------------------------------------------------- Q1
{
  const s = slide('Observations', 'After one pass, we can guess where the next one goes',
    'Left: Huginn with a warm start, median lengths and angles over 5,881 held-out positions. Right: held-out centered R² for six of the eight models tested; the full range is 23–83%.',
    'Say the model has taken its first step. Where will the second one go? We could take the first step and only make it longer or shorter. That guess points 74 degrees away from what really happens. A linear map, shared by all tokens, misses by only 34 degrees. Across eight looped models, such a map explains between 23 and 83 percent of the variance in the next update.');
  // To scale: |r1| 41.3, |r2| 42.0; rescaled r1: norm 12.4, cosine 0.280; linear map: norm 35.0, cosine 0.831 (exp_fig2_prediction/REPORT.md).
  const u = 0.062, deg = Math.PI / 180;
  [[0.8, 'Rescale the first step', GRAY, MUTED, 12.4, 180, 74], [3.75, 'Use a linear map', ORANGE, ORANGE, 35.0, 72.5, 34]].forEach(([x, head, col, tcol, len, ang, miss]) => {
    const a = [x, 5.15], o = [x + 41.3 * u, 5.15], tip = (l, g) => [o[0] + l * u * Math.cos(g * deg), o[1] - l * u * Math.sin(g * deg)];
    const wedge = [o]; for (let i = 0; i <= 24; i++) wedge.push(tip(29, 106.3 + (ang - 106.3) * i / 24));
    poly(s, wedge, { fill: col, transparency: 72, name: 'Missed angle' });
    text(s, head, x - 0.1, 1.45, 3.0, 0.35, { fontSize: 18, bold: true, color: tcol });
    arrow(s, a, o, BLUE, 3); arrow(s, o, tip(42, 106.3), INK, 4); arrow(s, o, tip(len, ang), col, 5);
    dot(s, a, 0.065, INK); dot(s, o, 0.085, INK);
    const mid = tip(ang > 106.3 ? 20 : 23.5, (106.3 + ang) / 2);
    text(s, miss + '°', mid[0] - 0.45, mid[1] - 0.22, 0.9, 0.44, { fontSize: 22, bold: true, color: tcol, align: 'center', valign: 'middle' });
    text(s, 'actual', tip(42, 106.3)[0] - 0.95, tip(42, 106.3)[1] - 0.05, 0.85, 0.32, { fontSize: 16, bold: true, align: 'right' });
    if (ang > 106.3) text(s, 'guess', tip(len, ang)[0] - 0.35, o[1] + 0.13, 0.8, 0.32, { fontSize: 16, bold: true, color: tcol, align: 'center' });
    else text(s, 'guess', tip(len, ang)[0] - 0.4, tip(len, ang)[1] - 0.36, 0.8, 0.32, { fontSize: 16, bold: true, color: tcol, align: 'center' });
    text(s, 'first step', x, 5.28, 1.2, 0.32, { fontSize: 16, color: BLUE });
  });
  text(s, 'Variance in the next update explained', 7.75, 1.45, 4.9, 0.35, { fontSize: 16, bold: true });
  hbar(s, ['LoopUS-1.7B', 'LoopUS-4B', 'Huginn', 'Recurrent OLMo', 'Recurrent Llama', 'Recurrent TinyLlama'], [0.83, 0.66, 0.64, 0.48, 0.44, 0.36],
    { x: 7.6, y: 1.8, w: 5.1, h: 4.55 }, { name: 'R²', alt: 'Bar chart of R² for the next update on six looped models, from 0.83 on LoopUS-1.7B to 0.36 on Recurrent TinyLlama', opt: { chartColors: [ORANGE], dataLabelFormatCode: '0%', valAxisMaxVal: 0.98 } });
}

// 4 ---------------------------------------------------------------- direction
{
  const s = slide('Observations', 'A single update can predict how the trajectory will turn',
    'Left: one held-out Huginn token in two dimensions; dots are passes. Right: predicting pass 32 from pass 2, all held-out tokens.',
    'Think of the hidden state as a car on a bend. Changing the step size is like using only the accelerator. The car goes further or less far, but always straight ahead. A linear map can also turn the wheel. Predicting the final state from pass two, the best step size removes 10 percent of the squared error. The linear map removes 45 percent, and most of that comes from the turn.');
  const P = (v) => [1.0 + (v[0] - 16) * 0.0425, 6.0 - (v[1] - 22) * 0.0425];
  // Road: a Catmull-Rom curve through the uncorrected passes.
  const ctl = [start, ...nat].map(P), road = [];
  for (let i = 0; i < ctl.length - 1; i++) {
    const [p0, p1, p2, p3] = [ctl[Math.max(0, i - 1)], ctl[i], ctl[i + 1], ctl[Math.min(ctl.length - 1, i + 2)]];
    for (let k = 0; k < 10; k++) { const q = k / 10; road.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * q + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * q * q + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * q ** 3))); }
  }
  road.push(ctl[ctl.length - 1]);
  poly(s, road, { line: LINE, width: 24, name: 'Path the model takes' });
  nat.slice(1, -1).forEach((v) => dot(s, P(v), 0.045, GRAY));
  const now = P(nat[0]);
  line(s, now, [now[0], 1.55], { color: BLUE, width: 2.5, dash: 'dash' });
  for (let k = 2; k < lp.length; k++) line(s, P(lp[k - 1]), P(lp[k]), { color: ORANGE, width: 2, dash: 'sysDash' });
  arrow(s, P(start), now, BLUE, 5); arrow(s, now, P(lp[1]), ORANGE, 6);
  dot(s, P(start), 0.075, INK, { fill: WHITE, width: 2 }); dot(s, now, 0.1, INK);
  dot(s, P(nat[nat.length - 1]), 0.1, GRAY, { fill: WHITE, width: 3 }); dot(s, P(lp[lp.length - 1]), 0.1, ORANGE, { fill: WHITE, width: 3 });
  dot(s, P(ref), 0.12, INK);
  text(s, 'pass 32', P(ref)[0] - 0.5, P(ref)[1] - 0.45, 1.0, 0.32, { fontSize: 16, bold: true, align: 'center' });
  text(s, 'step size: straight only', now[0] + 0.15, 1.5, 3.0, 0.32, { fontSize: 16, bold: true, color: BLUE });
  text(s, 'linear map: turns', now[0] + 0.35, now[1] + 0.2, 2.2, 0.35, { fontSize: 16, bold: true, color: ORANGE });
  text(s, 'path of the model', P(nat[3])[0] - 1.9, P(nat[3])[1] + 0.32, 1.9, 0.32, { fontSize: 16, color: MUTED, align: 'right' });
  text(s, 'pass 1', P(start)[0] + 0.2, P(start)[1] - 0.1, 0.8, 0.32, { fontSize: 16 });
  text(s, 'Squared error removed', 7.5, 1.45, 5.1, 0.35, { fontSize: 16, bold: true });
  const cats = ['Best step size', 'Linear map'];
  s.addChart(pres.charts.BAR, [{ name: 'Along the line', labels: cats, values: [0.10, 0.09] }, { name: 'From the turn', labels: cats, values: [0, 0.36] }],
    { x: 7.4, y: 1.85, w: 5.2, h: 4.55, ...axis(), barDir: 'col', barGrouping: 'stacked', barGapWidthPct: 70, chartColors: [GRAY, ORANGE], valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.5,
      showValue: true, dataLabelPosition: 'ctr', dataLabelColor: WHITE, dataLabelFormatCode: '0%;;', showLegend: true, legendPos: 'b', legendFontSize: 16, legendColor: INK, altText: 'Squared error removed: best step size 10%; linear map 45% = 9% along the line + 36% from the turn', objectName: nm('Chart') });
}

// 5 ---------------------------------------------------------------- Q2
{
  const s = slide('Observations', 'More accurate predictions do not always mean earlier exits',
    'Huginn, 400 GSM8K development questions, same warm start and exit threshold. Passes are averages from layers per token: 40.09, 47.17 and 31.97.',
    'Does a better guess mean an earlier exit? Not always. We fit two linear maps to the same target. One reads the block output, and one reads the residual. After a single correction, both are closer to the final state than no correction. Then we use them at every early pass. The state map now needs almost two passes more than no correction. The residual map needs two fewer.');
  text(s, 'After one correction', 2.75, 1.5, 4.0, 0.35, { fontSize: 18, bold: true }); text(s, 'distance left to the final state', 2.75, 1.87, 4.0, 0.32, { fontSize: 16, color: MUTED });
  text(s, 'Corrected at every pass from 2 to 14', 7.6, 1.5, 5.0, 0.35, { fontSize: 18, bold: true }); text(s, 'passes before the model exits', 7.6, 1.87, 5.0, 0.32, { fontSize: 16, color: MUTED });
  const x0 = 2.85, x1 = 6.3, rows = [['No correction', '', 1.0, 9.02, GRAY, ''], ['State map', 'reads the output', 0.892, 10.79, BLUE, '1.8 more'], ['Residual map', 'reads the residual', 0.854, 6.99, ORANGE, '2.0 fewer']];
  line(s, [x0, 2.55], [x0, 5.75], { color: LINE, width: 1, dash: 'dash' });
  line(s, [7.6 + 9.02 * 0.31, 2.55], [7.6 + 9.02 * 0.31, 5.75], { color: GRAY, width: 1, dash: 'dash' });
  rows.forEach(([name, sub, d, n, color, diff], i) => {
    const y = 3.0 + i * 1.15, at = x1 - d * (x1 - x0);
    text(s, name, 0.7, y - (sub ? 0.32 : 0.17), 2.0, 0.35, { fontSize: 17, bold: true }); if (sub) text(s, sub, 0.7, y + 0.03, 2.05, 0.32, { fontSize: 16, color: MUTED });
    line(s, [at, y], [x1, y], { color, width: 2, dash: 'sysDash' });
    if (d < 1) line(s, [x0, y], [at, y], { color, width: 6 });
    dot(s, [at, y], 0.1, color); dot(s, [x1, y], 0.11, INK, { fill: WHITE, width: 2.5 });
    text(s, `${(100 * d).toFixed(0)}%`, (at + x1) / 2 - 0.4, y - 0.42, 0.8, 0.32, { fontSize: 17, color, align: 'center' });
    for (let k = 0; k < 11; k++) { const part = Math.max(0, Math.min(1, n - k)); if (part > 0) rect(s, 7.6 + k * 0.31, y - 0.18, 0.26 * part, 0.36, color, { name: 'Pass' }); }
    text(s, n.toFixed(1), 11.1, y - 0.19, 0.6, 0.38, { fontSize: 20, bold: true, color, valign: 'middle', align: 'right' });
    if (diff) text(s, diff, 11.78, y - 0.19, 0.95, 0.38, { fontSize: 16, color, valign: 'middle' });
  });
  text(s, 'final state', x1 - 0.6, 5.6, 1.2, 0.32, { fontSize: 16, align: 'center' });
  text(s, 'Both guesses land closer.', 2.75, 6.02, 4.0, 0.38, { fontSize: 17 });
  text(s, 'Only one gets the model to stop sooner.', 7.6, 6.02, 5.0, 0.38, { fontSize: 17 });
}

// 6 ---------------------------------------------------------------- affine
{
  const s = slide('Observations', 'Equal errors can change the next update very differently',
    'Two-dimensional affine block with J = diag(0.9, −0.9), starting one unit from the target along each axis. Shading shows the size of the error, which is the same in both.',
    'The direction of the error matters too. In this small example, two predictions miss the target by the same distance, and both errors shrink at the same rate. But the first one creeps toward the target, moving by only 0.1 in the next pass. The second swings to the other side and moves by 1.9. Early exit looks at how much the state moves, so it sees two very different things.');
  const R = 1.55, y0 = 4.05, dx = 0.62;
  [[1.0, 'Creeps', 0.9, BLUE, 'moves by 0.1'], [4.35, 'Swings', -0.9, ORANGE, 'moves by 1.9']].forEach(([x, head, j, col, move]) => {
    const at = (k) => [x + 0.15 + k * dx, y0 - R * j ** k];
    text(s, head, x, 1.5, 2.9, 0.35, { fontSize: 18, bold: true, color: col });
    const up = [], dn = []; for (let k = 0; k <= 16; k++) { const q = k / 4, h = R * 0.9 ** q; up.push([x + 0.15 + q * dx, y0 - h]); dn.unshift([x + 0.15 + q * dx, y0 + h]); }
    poly(s, up.concat(dn), { fill: PANEL, name: 'Size of the error' });
    line(s, [x, y0], [x + 2.85, y0], { color: GRAY, width: 1.25, dash: 'dash' });
    for (let k = 1; k <= 4; k++) line(s, at(k - 1), at(k), { color: col, width: k === 1 ? 5 : 2 });
    for (let k = 0; k <= 4; k++) dot(s, at(k), k < 2 ? 0.1 : 0.065, col, k ? { fill: WHITE, width: 2.25 } : {});
    text(s, move, at(1)[0] + (j > 0 ? -0.35 : 0.0), j > 0 ? at(0)[1] - 0.42 : at(1)[1] + 0.17, 1.6, 0.35, { fontSize: 17, bold: true, color: col });
    if (j > 0) text(s, 'target', x + 2.1, y0 + 0.06, 0.75, 0.3, { fontSize: 16, color: MUTED, align: 'right' });
    text(s, 'passes →', x, 6.0, 2.85, 0.3, { fontSize: 16, color: MUTED });
  });
  text(s, 'For any affine block', 7.9, 1.75, 4.7, 0.35, { fontSize: 18, bold: true });
  eq(s, 'r_{k+1} = J^{m+1}r_k − (I − J)e_k', 7.9, 2.3, 4.7, 0.6, { fontSize: 26, align: 'left' });
  text(s, [{ text: 'The first term is what an exact prediction would leave. The second is the effect of the prediction error ' }, ...math('e_k', {}), { text: '.' }], 7.9, 3.1, 4.7, 1.0, { fontSize: 17 });
  text(s, 'The same error size can keep the next update below the exit threshold, or push it above.', 7.9, 4.4, 4.7, 0.9, { fontSize: 17 });
}

// 7 ---------------------------------------------------------------- calibration
{
  const s = slide('Method', 'LeapStep learns from the frozen model’s own trajectories',
    'Closed-form ridge regression. No labels and no backpropagation. The warm start is also refitted once.',
    'LeapStep learns its corrections from the frozen model. We record its trajectories, and for each token we write down two things: the step just taken, and what is left to pass 32. Ridge regression then gives one matrix per pass that turns the first into the second. Corrections change what later passes see, so we decode with them on, add the new trajectories, and refit. Twice. No labels, and no backpropagation.');
  const heads = [['1. Record a trajectory', 0.7], ['2. Stack, one row per token', 4.75], ['3. Solve for the map', 9.6]];
  heads.forEach(([t, x]) => text(s, t, x, 1.55, 4.0, 0.35, { fontSize: 18, bold: true }));
  // (1) trajectory
  const a = [1.0, 4.05], f = [1.45, 2.55], pts = [f, [2.0, 3.85], [2.5, 2.8], [2.95, 3.8], [3.3, 3.2], [3.75, 3.6]];
  for (let i = 1; i < pts.length; i++) line(s, pts[i - 1], pts[i], { color: GRAY, width: 1.5 });
  pts.slice(1, 5).forEach((p) => dot(s, p, 0.045, GRAY));
  arrow(s, a, f, BLUE, 3.5); arrow(s, f, pts[5], ORANGE, 3.5);
  dot(s, a, 0.07, INK); dot(s, f, 0.07, INK); dot(s, pts[5], 0.09, INK, { fill: WHITE, width: 2 });
  eq(s, 'h_{k−1}', 0.5, 4.08, 0.7, 0.4, { fontSize: 18 }); eq(s, 'f_k', 1.0, 2.2, 0.5, 0.4, { fontSize: 18 }); eq(s, 'h_{32}', 3.75, 3.7, 0.6, 0.4, { fontSize: 18 });
  eq(s, 'r_k', 0.68, 3.05, 0.5, 0.4, { fontSize: 20, color: BLUE }); eq(s, 'h_{32} − f_k', 2.65, 2.36, 1.5, 0.4, { fontSize: 20, color: ORANGE });
  // (2) matrices, one row per token
  const shades = [15, 60, 35, 80, 50, 25, 70, 40, 65, 20, 55, 85, 30, 75, 45];
  const grid = (x, y, nr, nc, color, seed) => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) s.addShape(S.rect, { x: x + j * 0.24, y: y + i * 0.24, w: 0.24, h: 0.24, fill: { color, transparency: shades[(i * 7 + j * 4 + seed) % 15] }, line: { color: WHITE, width: 0.75 }, objectName: nm('Cell') }); };
  grid(5.0, 2.6, 7, 5, BLUE, 0); grid(7.2, 2.6, 7, 5, ORANGE, 3);
  // The same token fills the same row of both matrices.
  const ry = 2.6 + 3 * 0.24, mid = ry + 0.12;
  [5.0, 7.2].forEach((x) => s.addShape(S.rect, { x, y: ry, w: 1.2, h: 0.24, line: { color: INK, width: 2.25 }, objectName: nm('One token') }));
  line(s, [1.3, 3.05], [1.3, 4.5], { color: BLUE, width: 1.75, dash: 'sysDash' }); line(s, [1.3, 4.5], [4.65, 4.5], { color: BLUE, width: 1.75, dash: 'sysDash' });
  line(s, [4.65, mid], [4.65, 4.5], { color: BLUE, width: 1.75, dash: 'sysDash' }); arrow(s, [4.65, mid], [4.98, mid], BLUE, 1.75);
  line(s, [2.05, 2.15], [2.05, 2.82], { color: ORANGE, width: 1.75, dash: 'sysDash' }); line(s, [2.05, 2.15], [6.7, 2.15], { color: ORANGE, width: 1.75, dash: 'sysDash' });
  line(s, [6.7, 2.15], [6.7, mid], { color: ORANGE, width: 1.75, dash: 'sysDash' }); arrow(s, [6.7, mid], [7.18, mid], ORANGE, 1.75);
  text(s, 'step just taken', 4.8, 4.36, 1.6, 0.32, { fontSize: 16, bold: true, color: BLUE, align: 'center' }); eq(s, 'R_k', 5.0, 4.68, 1.2, 0.4, { fontSize: 20, color: BLUE });
  text(s, 'what is left to pass 32', 6.55, 4.36, 2.5, 0.32, { fontSize: 16, bold: true, color: ORANGE, align: 'center' }); eq(s, 'Γ_k', 7.2, 4.68, 1.2, 0.4, { fontSize: 20, color: ORANGE });
  arrow(s, [8.65, mid], [9.45, mid], INK, 2);
  // (3) maps
  [0.24, 0.12, 0].forEach((d) => rect(s, 9.75 + d, 2.95 - d, 1.2, 1.2, WHITE, { line: ORANGE, name: 'Map' }));
  grid(9.75, 2.95, 5, 5, ORANGE, 6);
  text(s, 'learned map', 11.3, 2.75, 1.4, 0.32, { fontSize: 16, bold: true, color: ORANGE });
  eq(s, 'C_k', 11.3, 3.1, 0.6, 0.45, { fontSize: 22, color: ORANGE, align: 'left' });
  text(s, 'passes 2–14', 11.3, 3.55, 1.4, 0.32, { fontSize: 16, color: MUTED });
  eq(s, 'Γ_k ≈ R_k C_k^{⊤}', 9.6, 4.4, 2.6, 0.45, { fontSize: 20, align: 'left' });
  // refit loop
  line(s, [10.35, 4.95], [10.35, 5.65]); line(s, [10.35, 5.65], [9.1, 5.65]); 
  s.addText('Decode with the current maps, add the new trajectories, refit. Two rounds.', { shape: S.rect, x: 3.9, y: 5.3, w: 5.2, h: 0.75, fill: { color: PANEL }, line: { color: LINE, width: 1 }, fontSize: 16, color: INK, align: 'center', valign: 'middle', objectName: 'Refit loop' });
  line(s, [3.9, 5.65], [2.3, 5.65]); arrow(s, [2.3, 5.65], [2.3, 4.7], INK, 1.5);
}

// 8 ---------------------------------------------------------------- decoding
{
  const s = slide('Method', 'At decoding time: correct, then run the block again',
    'Huginn, corrections at passes 2–14, one matrix–vector product each. The exit test uses the residual before correction.',
    'At decoding time, each pass gives a residual. The matrix turns it into a correction, and we add that to the block output. The next pass starts from the corrected state and gives a fresh residual, so a prediction does not have to be perfect.');
  const y = 2.45, bx = (t, x, yy, w, h, fill, ln, o = {}) => s.addText(t, { shape: S.rect, x, y: yy - h / 2, w, h, fill: { color: fill }, line: { color: ln, width: 1.25 }, fontSize: 16, color: INK, align: 'center', valign: 'middle', margin: 0.05, objectName: nm('Step'), ...o });
  eq(s, 'h_{k−1}', 0.7, y - 0.25, 0.85, 0.5, { fontSize: 22 });
  arrow(s, [1.6, y], [2.25, y], INK, 2);
  bx('Frozen block', 2.25, y, 1.7, 0.8, LBLUE, BLUE);
  arrow(s, [3.95, y], [5.85, y], INK, 2);
  eq(s, 'f_k', 4.5, y - 0.52, 0.6, 0.45, { fontSize: 22 });
  bx('+', 5.85, y, 0.5, 0.5, WHITE, INK, { shape: S.ellipse, fontSize: 20, margin: 0 });
  arrow(s, [6.35, y], [7.0, y], INK, 2); eq(s, 'h_k', 7.0, y - 0.25, 0.55, 0.5, { fontSize: 22 }); arrow(s, [7.6, y], [8.25, y], INK, 2);
  bx(math('‖r_k‖ ≤ ε ‖f_k‖ ?', { fontSize: 18 }), 8.25, y, 2.3, 0.8, WHITE, INK);
  arrow(s, [10.55, y], [11.3, y], INK, 2); text(s, 'yes', 10.6, y - 0.35, 0.6, 0.3, { fontSize: 16, color: MUTED, align: 'center' });
  bx('Read out', 11.3, y, 1.33, 0.8, PANEL, INK);
  line(s, [9.4, y - 0.4], [9.4, 1.6]); line(s, [9.4, 1.6], [1.12, 1.6]); arrow(s, [1.12, 1.6], [1.12, y - 0.3], INK, 1.5);
  text(s, 'no: next pass', 9.5, 1.55, 1.6, 0.3, { fontSize: 16, color: MUTED });
  line(s, [4.8, y + 0.02], [4.8, 3.6], { color: BLUE, width: 2 }); arrow(s, [4.8, 3.6], [5.45, 3.6], BLUE, 2);
  eq(s, 'r_k = f_k − h_{k−1}', 2.35, 3.35, 2.35, 0.5, { fontSize: 20, color: BLUE, align: 'right' });
  bx(math('C_k', { fontSize: 20 }), 5.45, 3.6, 1.3, 0.65, LORANGE, ORANGE);
  arrow(s, [6.1, 3.27], [6.1, y + 0.25], ORANGE, 2);
  eq(s, 'h_k = f_k + C_k r_k', 8.25, 3.3, 4.3, 0.6, { fontSize: 26, align: 'left' });
  const P = place(6.95, 5.35, 0.0235), up = 0;
  for (let k = 2; k <= 5; k++) {
    arrow(s, P(leap[k - 1]), P(leapF[k]), BLUE, 3); arrow(s, P(leapF[k]), P(leap[k]), ORANGE, 3);
  }
  for (let k = 1; k <= 4; k++) dot(s, P(leap[k]), 0.06, INK);
  dot(s, P([0, 0]), 0.1, INK, { fill: WHITE, width: 2 }); eq(s, 'h_{32}', 7.1, 5.13, 0.7, 0.45, { fontSize: 18, align: 'left' });
  line(s, [8.25, 4.75], [8.75, 4.75], { color: BLUE, width: 3 }); text(s, 'one pass of the block', 8.95, 4.58, 3.6, 0.35, { fontSize: 16 });
  line(s, [8.25, 5.25], [8.75, 5.25], { color: ORANGE, width: 3 }); text(s, 'learned correction', 8.95, 5.08, 3.6, 0.35, { fontSize: 16 });
  text(s, 'Zero residual, zero correction.', 8.25, 5.6, 4.3, 0.4, { fontSize: 16 });
}

// 9 ---------------------------------------------------------------- vs 32 passes
{
  const s = slide('Results', '4.2× fewer layers than running all 32 passes',
    'Huginn, 5,078 math problems. LeapStep minus all passes: −0.37 points, 95% interval [−1.12, +0.41]. End-to-end times on a shared A100, 40 single requests and 8 batches of 16. The 1.51× and 1.95× come from a separate timing run.',
    'On about five thousand math problems, running all 32 passes takes 132 layers per token. LeapStep takes 31, at comparable accuracy. That is 4.2 times fewer layers, and single requests finish 3.5 times faster. Even against early exit, it uses a third fewer layers.');
  const X = [0.7, 2.55, 7.75, 9.05, 10.35, 11.55], W = [1.8, 5, 1.1, 1.1, 1.0, 1.08];
  [['', 0], ['Passes per token', 1], ['Layers per token', 2], ['Accuracy', 3], ['Speedup, batch 1', 4], ['Speedup, batch 16', 5]].forEach(([t, i]) => t && text(s, t, X[i], 1.6, W[i], 0.6, { fontSize: 16, color: MUTED, valign: 'bottom', align: i > 1 ? 'right' : 'left' }));
  line(s, [0.7, 2.35], [12.63, 2.35], { color: INK, width: 1 });
  const rows = [['All 32 passes', 32, GRAY, '132.00', '56.38%', '1.00×', '1.00×'], ['Early exit', 10.9, GRAY, '47.49', '55.83%', '2.34×', '1.80×'], ['LeapStep', 6.8, ORANGE, '31.37', '56.01%', '3.51×', '3.17×']];
  rows.forEach((r, i) => {
    const y = 2.6 + i * 1.05, me = i === 2;
    text(s, r[0], X[0], y, W[0], 0.7, { fontSize: 16, bold: me, valign: 'middle' });
    boxes(s, X[1], y + 0.02, r[1], r[2], 0.27, 0.05);
    r.slice(3).forEach((v, j) => text(s, v, X[j + 2], y, W[j + 2], 0.7, { fontSize: 19, bold: me, valign: 'middle', align: 'right', color: me ? ORANGE : INK }));
  });
  line(s, [0.7, 5.75], [12.63, 5.75], { color: INK, width: 1 });
  text(s, 'Against early exit: 33.9% fewer layers.', 0.7, 5.92, 11.9, 0.4, { fontSize: 17 });
}

// 10 --------------------------------------------------------------- matched depth
{
  const s = slide('Results', 'At the same depth, LeapStep keeps more accuracy',
    'Huginn, 5,078 math problems. Paired 95% intervals: [1.89, 3.78] against TAPS and [0.79, 2.48] against Broyden. Both start from FlyingStart.',
    'Could we just stop earlier? At about 32 layers per token, LeapStep is 2.8 points more accurate than the step-size controller TAPS, and 1.7 points above Broyden.');
  const box = { x: 0.7, y: 1.5, w: 7.7, h: 4.85 }, lay = { x: 0.1, y: 0.04, w: 0.87, h: 0.8 }, xr = [30, 50], yr = [52, 57];
  const pts = [['Early exit', [[47.49, 55.83]], H.accent3], ['FlyingStart', [[40.48, 56.03], [32.23, 53.86]], H.dk2], ['TAPS', [[36.95, 56.36], [31.14, 53.17]], H.accent1], ['Broyden', [[36.42, 56.16], [32.37, 54.35]], '6FA0DC'], ['LeapStep', [[33.55, 56.54], [31.37, 56.01]], H.accent2]];
  const xs = pts.flatMap((p) => p[1].map((q) => q[0])); let at = 0;
  const data = [{ name: 'Layers per token', values: xs }];
  pts.forEach((p) => { const v = xs.map(() => null); p[1].forEach((q) => { v[at++] = q[1]; }); data.push({ name: p[0], values: v }); });
  s.addChart(pres.charts.SCATTER, data, { ...box, ...axis(), layout: lay, chartColors: pts.map((p) => p[2]), lineSize: 2.25, lineDataSymbol: 'circle', lineDataSymbolSize: 10, showLegend: false, showValue: false,
    valGridLine: { color: 'E3E6EA', size: 0.75 }, valAxisMinVal: yr[0], valAxisMaxVal: yr[1], valAxisMajorUnit: 1, catAxisMinVal: xr[0], catAxisMaxVal: xr[1], catAxisMajorUnit: 5, catAxisLabelFontSize: 16, catAxisLabelColor: MUTED,
    showValAxisTitle: true, valAxisTitle: 'Accuracy (%)', valAxisTitleFontSize: 16, valAxisTitleColor: MUTED, valAxisTitleFontFace: '+mn-lt', showCatAxisTitle: true, catAxisTitle: 'Layers per token', catAxisTitleFontSize: 16, catAxisTitleColor: MUTED, catAxisTitleFontFace: '+mn-lt',
    altText: 'Accuracy against layers per token for native exit, FlyingStart, TAPS, Broyden and LeapStep', objectName: nm('Chart') });
  const at2 = (q) => [box.x + box.w * (lay.x + lay.w * (q[0] - xr[0]) / (xr[1] - xr[0])), box.y + box.h * (lay.y + lay.h * (1 - (q[1] - yr[0]) / (yr[1] - yr[0])))];
  const lab = (t, q, dx, dy, color, o = {}) => { const p = at2(q); text(s, t, p[0] + dx, p[1] + dy, 1.9, 0.3, { fontSize: 16, color, valign: 'middle', ...o }); };
  lab('Early exit', [47.49, 55.83], -1.0, 0.13, MUTED); lab('FlyingStart', [32.23, 53.86], 0.17, -0.1, C.text2); lab('Broyden', [32.37, 54.35], -2.0, -0.2, INK, { color: '4F86C9', align: 'right' }); lab('TAPS', [31.14, 53.17], 0.17, -0.12, BLUE);
  lab('LeapStep', [33.55, 56.54], -0.45, -0.4, ORANGE, { bold: true });
  text(s, 'At about 32 layers per token', 9.0, 1.6, 3.7, 0.35, { fontSize: 16, bold: true });
  const cell = (t, o = {}) => ({ text: t, options: { fontSize: 16, color: INK, border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: H.accent6 }, { type: 'none' }], margin: [0.06, 0.02, 0.06, 0.02], ...o } });
  const row = (a, b, c, o = {}) => [cell(a, o), cell(b, { align: 'right', ...o }), cell(c, { align: 'right', ...o })];
  s.addTable([row('', 'Layers', 'Accuracy', { fontSize: 16, color: MUTED }), row('FlyingStart', '32.23', '53.86%'), row('+ TAPS', '31.14', '53.17%'), row('+ Broyden', '32.37', '54.35%'), row('LeapStep', '31.37', '56.01%', { bold: true, color: ORANGE })],
    { x: 9.0, y: 2.05, w: 3.63, colW: [1.53, 0.95, 1.15], rowH: 0.45, objectName: 'Matched depth table' });
  text(s, [{ text: '+2.84 points over TAPS', options: { breakLine: true } }, { text: '+1.65 points over Broyden' }], 9.0, 4.75, 3.63, 0.8, { fontSize: 18, paraSpaceAfter: 6 });
}

// 11 --------------------------------------------------------------- other models
{
  const s = slide('Results', 'On LoopUS, one correction replaces the second pass',
    'Same 5,078 math problems, against each model’s native decoding. LoopUS-1.7B meets the preset one-point accuracy margin; LoopUS-4B does not.',
    'LoopUS always runs two passes. There, a single correction replaces the whole second pass and saves almost half of the layers. The smaller model stays within our preset accuracy margin. The larger one falls slightly outside it.');
  const m = ['Huginn', 'LoopUS-1.7B', 'LoopUS-4B'], nat = [47.49, 53, 69], lp = [31.37, 28, 36], da = ['+0.18', '−0.12', '−0.61'], sp = ['1.95×', '1.69×', '1.79×'];
  text(s, 'Layers per token', 0.7, 1.45, 5, 0.35, { fontSize: 16, bold: true });
  s.addChart(pres.charts.BAR, [{ name: 'Native decoding', labels: m, values: nat }, { name: 'LeapStep', labels: m, values: lp }], { x: 0.55, y: 1.8, w: 6.6, h: 4.0, ...axis(), barDir: 'bar', barGapWidthPct: 45, chartColors: [GRAY, ORANGE], catAxisOrientation: 'maxMin', valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 78,
    showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0', showLegend: true, legendPos: 'b', legendFontSize: 16, legendColor: INK, altText: 'Layers per token with native decoding and LeapStep on Huginn and two LoopUS models', objectName: nm('Chart') });
  const cell = (t, o = {}) => ({ text: t, options: { fontSize: 16, color: INK, border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: H.accent6 }, { type: 'none' }], margin: [0.06, 0.02, 0.06, 0.02], ...o } });
  const rows = [[cell('', { fontSize: 16 }), cell('Layers saved', { fontSize: 16, color: MUTED, align: 'right' }), cell('Accuracy (points)', { fontSize: 16, color: MUTED, align: 'right' }), cell('Speedup, batch 16', { fontSize: 16, color: MUTED, align: 'right' })]];
  m.forEach((x, i) => rows.push([cell(x), cell(`${(100 * (1 - lp[i] / nat[i])).toFixed(1)}%`, { align: 'right' }), cell(da[i], { align: 'right' }), cell(sp[i], { align: 'right' })]));
  s.addTable(rows, { x: 7.5, y: 1.75, w: 5.13, colW: [1.68, 1.1, 1.15, 1.2], rowH: 0.6, objectName: 'Savings table' });
  text(s, 'Beyond math on Huginn: 40.1 → 36.9 layers per token against FlyingStart over five task suites, with a 0.55-point lower mean score.', 7.5, 4.6, 5.13, 1.1, { fontSize: 16 });
}

// 12 --------------------------------------------------------------- summary
{
  const s = slide('Closing', 'Summary',
    'Code and an interactive figure: leapstep-loop.github.io/leapstep',
    'So: a single update can predict how the trajectory will turn. The direction of the prediction error decides how soon the model can stop. And LeapStep learns its corrections from the model itself. Code is on the project page.');
  const rows = [['A single update can predict how the trajectory will turn', 'One linear map explains 23–83% of the variance in the next update across eight looped models. On Huginn it removes 45% of the squared error to pass 32; the best step size removes 10%.'],
    ['The direction of prediction error affects early exit', 'Two maps that both reduce one-step error end up 15.2 layers per token apart.'],
    ['Corrections can be learned from the model’s own trajectories', 'Huginn drops from 132 layers per token at full depth to 31.4 at comparable accuracy, and single requests finish 3.5× faster.']];
  text(s, 'leapstep-loop.github.io/leapstep', 0.7, 6.2, 8, 0.4, { fontSize: 18, color: BLUE });
  rows.forEach(([q, a], i) => { const y = 1.7 + i * 1.55;
    text(s, q, 0.7, y, 4.2, 1.1, { fontSize: 19, bold: true }); text(s, a, 5.4, y, 7.23, 1.2, { fontSize: 18 });
    if (i < 2) line(s, [0.7, y + 1.32], [12.63, y + 1.32], { color: LINE, width: 0.75 }); });
}

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log('wrote', OUT));
