// Runs a deck script (default deck/make_video_deck.js) with a recording stand-in for pptxgenjs and writes every slide object to JSON,
// so that the video draws exactly what the deck contains.
// Usage: NODE_PATH=<node_modules with pptxgenjs> node studio/dump_deck.js <deck.json> [deck script]
const Module = require('module');
const fs = require('fs');
const path = require('path');
const Real = require('pptxgenjs');
const out = process.argv[2], script = process.argv[3] || 'make_video_deck.js', layouts = {}, slides = [];

class Recorder {
  constructor() { const r = new Real(); this.ShapeType = r.ShapeType; this.SchemeColor = r.SchemeColor; this.charts = r.charts; }
  defineSlideMaster(m) { layouts[m.title] = {}; m.objects.forEach((o) => { if (o.placeholder) layouts[m.title][o.placeholder.options.name] = o.placeholder.options; }); }
  addSection() {}
  addSlide({ masterName }) {
    const items = [], slide = { items, notes: '' }, copy = (v) => JSON.parse(JSON.stringify(v));
    slides.push(slide);
    const add = (type) => (a, b, c) => {
      const o = type === 'image' ? a : type === 'chart' ? c : b;
      const opts = o.placeholder ? { ...layouts[masterName][o.placeholder], ...o } : o;
      items.push(copy({ type, tag: rec.tag, body: type === 'image' ? path.basename(a.path) : a, data: type === 'chart' ? b : undefined, o: opts }));
    };
    const rec = { addText: add('text'), addShape: add('shape'), addChart: add('chart'), addTable: add('table'), addImage: add('image'), addNotes: (t) => { slide.notes = t; } };
    return rec;
  }
  writeFile() { return Promise.resolve(); }
}
const load = Module._load;
Module._load = function (name, ...rest) {
  if (name === 'pptxgenjs') return Recorder;
  if (name === 'record-theme') return { applyTheme: (_, theme) => { fs.writeFileSync(out, JSON.stringify({ theme: theme.colors, slides })); return Promise.resolve(); } };
  return load.call(this, name, ...rest);
};
process.argv = [process.argv[0], 'deck', out, 'record-theme'];
require(path.resolve(__dirname, 'deck', script));
