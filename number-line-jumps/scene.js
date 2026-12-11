// Number line scene: a wooden ruler on a ledge, a brass marker, hop arcs. 320 wide, at least 280 tall.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'); /* a plain wall: no dot field */
  const bg = el('g'), wall = el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' });
  bg.append(wall);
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
  const txt = (node, base) => { texts.push([node, base]); return node; };
  function sizeFor(base) { return Math.max(base, 14.5 / Math.max(0.001, sc * scale)); }
  /* the stage is a fixed frame; the drawing fits itself into that frame every state,
     so the art fills the card and never crosses its edge */
  const MINBOX = { x: 10, y: 100, width: 300, height: 190 }; /* tall enough for the arcs at their peak */
  function layout(h, screenScale) { vh = h; sc = screenScale; }
  function fitTo(bb) {
    const PAD = 10;
    const u = { x: Math.min(bb.x, MINBOX.x), y: Math.min(bb.y, MINBOX.y) };
    u.w = Math.max(bb.x + bb.width, MINBOX.x + MINBOX.width) - u.x;
    u.h = Math.max(bb.y + bb.height, MINBOX.y + MINBOX.height) - u.y;
    scale = Math.max(0.2, Math.min((320 - PAD * 2) / u.w, (vh - PAD * 2) / u.h));
    const tx = 160 - (u.x + u.w / 2) * scale, ty = vh / 2 - (u.y + u.h / 2) * scale;
    g.setAttribute('transform', `translate(${tx} ${ty}) scale(${scale})`);
    const ly = ty + 232 * scale; ledgeR.setAttribute('y', ly); ledgeT.setAttribute('y', ly);
  }
  function draw(fr) {
    f = fr; ticks.textContent = ''; labels.textContent = ''; marks.textContent = ''; arcs.textContent = '';
    const span = f.hi - f.lo, step = span <= 30 ? 1 : 5;
    for (let v = f.lo; v <= f.hi; v += step) {
      const major = v % f.label === 0;
      ticks.append(el('line', { x1: X(v), x2: X(v), y1: 178, y2: major ? 196 : 188, class: major ? 'nl-tick big' : 'nl-tick' }));
      if (major) { const t = el('text', { x: X(v), y: 220, 'text-anchor': 'middle', class: 'nl-num' }); t.textContent = v; t.style.fontSize = '18px'; txt(t, 18); labels.append(t); }
    }
    (f.mark || []).forEach((v) => marks.append(el('circle', { cx: X(v), cy: 178, r: 6, class: 'nl-mark' })));
    const ax = X(f.at);
    marker.style.transform = `translate(${ax}px, 168px)`;
    (f.hops || []).forEach(([a, b, txt], i) => {
      const x1 = X(a), x2 = X(b), mid = (x1 + x2) / 2, peak = 120 - Math.min(40, Math.abs(x2 - x1) * 0.35) - (i % 2) * 0;
      arcs.append(el('path', { d: `M${x1} 158 Q${mid} ${peak - 12} ${x2} 158`, class: 'nl-arc' }));
      if (txt) { const t = el('text', { x: mid, y: peak - 8 - (i % 2) * 14, 'text-anchor': 'middle', class: 'nl-hop' }); t.textContent = txt; t.style.fontSize = '16px'; txt(t, 16); arcs.append(t); }
    });
    readout.textContent = fr.read || '';
    plaque.style.display = fr.read ? '' : 'none'; readout.style.display = fr.read ? '' : 'none';
    readout.style.fontSize = '22px'; txt(readout, 22);
    try { fitTo(g.getBBox()); } catch (e) {}
    for (const [n, b] of texts) n.style.fontSize = sizeFor(b) + 'px';
    texts.length = 0;
  }
  return { layout, draw };
}
