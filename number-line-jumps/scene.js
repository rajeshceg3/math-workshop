// Number line scene: a wooden ruler with a numeral band, a brass marker, hop arcs, and a readout sign
// above the line. The viewBox is 320 wide and the frame's own height, so the drawing fills the card:
// the sign sits at the top, the ruler runs along the bottom, and the arcs have the band between them.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'); /* a plain wall: no dot field */
  const bg = el('g'), wall = el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' });
  bg.append(wall);
  const g = el('g');
  const ruler = el('rect', { class: 'nl-ruler' });
  const ticks = el('g'), labels = el('g'), marks = el('g'), arcs = el('g');
  const marker = el('g', { class: 'nl-marker' });
  const pin = el('path', { d: 'M-9 -2 L9 -2 L0 10 Z', class: 'nl-pin' });
  const hop = el('circle', { cx: 0, cy: -14, r: 13, class: 'm-hop' });
  marker.append(pin, hop);
  const sign = el('g'), signR = el('rect', { class: 'm-win' });
  const readout = el('text', { 'text-anchor': 'middle', class: 'm-read' });
  sign.append(signR, readout);
  g.append(ruler, ticks, labels, marks, arcs, marker, sign);
  svg.append(defs, bg, g);
  let vh = 280, sc = 1, f = null, geo = null;
  function layout(h, s) { vh = h; sc = s; }
  /* one composition for every state: the sign at the top, the ruler at the bottom, the arc band
     between. It is sized from the frame, so the drawing fills the card and never jumps size
     between the question and the jumps. */
  function geometry() {
    const PAD = 8;
    const signH = Math.max(30, Math.min(70, vh * 0.23));
    const signW = Math.min(216, 320 - 60);
    const signY = PAD;
    const signBottom = signY + signH;
    const rulerH = Math.max(36, Math.min(84, vh * 0.34));
    const lineY = vh - PAD - rulerH;
    const band = Math.max(20, lineY - signBottom);
    return { PAD, signH, signW, signY, signBottom, rulerH, lineY, band, apex: signBottom + Math.max(6, band * 0.18) };
  }
  const sizeFor = (base) => Math.max(base, 14.5 / Math.max(0.001, sc));
  const X = (v) => 36 + (v - f.lo) / (f.hi - f.lo) * 248; /* the first and last digits stay inside the band */
  function draw(fr) {
    f = fr; geo = geometry();
    ticks.textContent = ''; labels.textContent = ''; marks.textContent = ''; arcs.textContent = '';
    const { signH, signW, signY, signBottom, rulerH, lineY } = geo;
    ruler.setAttribute('x', 10); ruler.setAttribute('y', lineY);
    ruler.setAttribute('width', 300); ruler.setAttribute('height', rulerH); ruler.setAttribute('rx', Math.min(12, rulerH * 0.18));
    const span = f.hi - f.lo, step = span <= 30 ? 1 : 5;
    const big = rulerH * 0.36, small = rulerH * 0.22;
    const numFont = rulerH * 0.38, numY = lineY + rulerH * 0.84; /* digits sit clear of the band's lower edge */
    for (let v = f.lo; v <= f.hi; v += step) {
      const major = v % f.label === 0;
      ticks.append(el('line', { x1: X(v), x2: X(v), y1: lineY, y2: lineY + (major ? big : small), class: major ? 'nl-tick big' : 'nl-tick' }));
      if (major) { const t = el('text', { x: X(v), y: numY, 'text-anchor': 'middle', class: 'nl-num' }); t.textContent = v; t.style.fontSize = sizeFor(numFont) + 'px'; labels.append(t); }
    }
    const mr = Math.max(8, rulerH * 0.16);
    hop.setAttribute('r', mr); hop.setAttribute('cy', -10 - mr * 1.6);
    pin.setAttribute('d', `M${(-mr * 0.8).toFixed(1)} -2 L${(mr * 0.8).toFixed(1)} -2 L0 ${(mr * 0.9).toFixed(1)} Z`);
    (f.mark || []).forEach((v) => marks.append(el('circle', { cx: X(v), cy: lineY, r: mr * 0.55, class: 'nl-mark' })));
    marker.style.transform = `translate(${X(f.at)}px, ${lineY - 10}px)`;
    const y0 = lineY - Math.max(4, vh * 0.03); /* the arcs leave the line itself */
    const apex = geo.apex;                        /* and rise into the band under the sign */
    const hopFont = sizeFor(rulerH * 0.26);
    (f.hops || []).forEach(([a, b, txt]) => {
      const x1 = X(a), x2 = X(b), mid = (x1 + x2) / 2;
      const ctrl = 2 * apex - y0;
      arcs.append(el('path', { d: `M${x1} ${y0} Q${mid} ${ctrl} ${x2} ${y0}`, class: 'nl-arc' }));
      if (txt) { const t = el('text', { x: mid, y: apex + hopFont * 1.25, 'text-anchor': 'middle', class: 'nl-hop' }); t.textContent = txt; t.style.fontSize = hopFont + 'px'; arcs.append(t); }
    });
    const read = f.read || ('On ' + f.at);
    readout.textContent = read;
    const rf = Math.min(signH * 0.58, signW / Math.max(4, read.length) * 1.65);
    readout.style.fontSize = sizeFor(rf) + 'px';
    readout.setAttribute('x', 160); readout.setAttribute('y', signY + signH / 2 + rf * 0.35);
    signR.setAttribute('x', 160 - signW / 2); signR.setAttribute('y', signY);
    signR.setAttribute('width', signW); signR.setAttribute('height', signH); signR.setAttribute('rx', Math.min(18, signH * 0.34));
  }
  return { layout, draw };
}
