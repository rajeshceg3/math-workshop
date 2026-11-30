// Number line scene: a wooden ruler on a ledge, a brass marker, hop arcs. 320 wide, at least 280 tall.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'), peg = el('pattern', { id: 'pegs', width: 24, height: 24, patternUnits: 'userSpaceOnUse' });
  peg.append(el('circle', { cx: 12, cy: 12, r: 2.2, class: 'm-peg' })); defs.append(peg);
  const bg = el('g'), wall = el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' }), pegs = el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, fill: 'url(#pegs)' });
  bg.append(wall, pegs);
  const ledge = el('g'), ledgeR = el('rect', { x: -3000, y: 232, width: 6320, height: 3000, class: 'm-ledge' }), ledgeT = el('rect', { x: -3000, y: 232, width: 6320, height: 7, class: 'm-ledge-top' });
  ledge.append(ledgeR, ledgeT);
  const g = el('g'), ruler = el('rect', { x: 10, y: 178, width: 300, height: 54, rx: 8, class: 'nl-ruler' });
  const ticks = el('g'), labels = el('g'), marks = el('g'), arcs = el('g'), marker = el('g', { class: 'nl-marker' });
  marker.append(el('path', { d: 'M-9 -2 L9 -2 L0 10 Z', class: 'nl-pin' }), el('circle', { cx: 0, cy: -14, r: 13, class: 'm-hop' }));
  const plaque = el('rect', { x: 70, y: 244, width: 180, height: 34, rx: 8, class: 'm-win' });
  const readout = el('text', { x: 160, y: 267, 'text-anchor': 'middle', class: 'm-read' });
  g.append(ruler, ticks, labels, marks, arcs, marker, plaque, readout);
  svg.append(defs, bg, ledge, g);
  let scale = 1, sc = 1, vh = 280, f = null;
  const X = (v) => 24 + (v - f.lo) / (f.hi - f.lo) * 272;
  const texts = [];
  function sizeFor(base) { return Math.max(base, 14.5 / (sc * scale)); }
  function layout(h, screenScale) {
    vh = h; sc = screenScale; scale = Math.min(1.06, vh / 205);
    const ty = vh / 2 - 190 * scale, tx = 160 - 160 * scale;
    g.setAttribute('transform', `translate(${tx} ${ty}) scale(${scale})`);
    const ly = ty + 232 * scale; ledgeR.setAttribute('y', ly); ledgeT.setAttribute('y', ly);
  }
  function draw(fr) {
    f = fr; ticks.textContent = ''; labels.textContent = ''; marks.textContent = ''; arcs.textContent = '';
    const span = f.hi - f.lo, step = span <= 30 ? 1 : 5;
    for (let v = f.lo; v <= f.hi; v += step) {
      const major = v % f.label === 0;
      ticks.append(el('line', { x1: X(v), x2: X(v), y1: 178, y2: major ? 196 : 188, class: major ? 'nl-tick big' : 'nl-tick' }));
      if (major) { const t = el('text', { x: X(v), y: 220, 'text-anchor': 'middle', class: 'nl-num' }); t.textContent = v; t.style.fontSize = sizeFor(18) + 'px'; labels.append(t); }
    }
    (f.mark || []).forEach((v) => marks.append(el('circle', { cx: X(v), cy: 178, r: 6, class: 'nl-mark' })));
    const ax = X(f.at);
    marker.style.transform = `translate(${ax}px, 168px)`;
    (f.hops || []).forEach(([a, b, txt], i) => {
      const x1 = X(a), x2 = X(b), mid = (x1 + x2) / 2, peak = 120 - Math.min(40, Math.abs(x2 - x1) * 0.35) - (i % 2) * 0;
      arcs.append(el('path', { d: `M${x1} 158 Q${mid} ${peak - 12} ${x2} 158`, class: 'nl-arc' }));
      if (txt) { const t = el('text', { x: mid, y: peak - 8 - (i % 2) * 14, 'text-anchor': 'middle', class: 'nl-hop' }); t.textContent = txt; t.style.fontSize = sizeFor(16) + 'px'; arcs.append(t); }
    });
    readout.textContent = fr.read || '';
    plaque.style.display = fr.read ? '' : 'none'; readout.style.display = fr.read ? '' : 'none';
    readout.style.fontSize = sizeFor(22) + 'px';
  }
  return { layout, draw };
}
