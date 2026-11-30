// Strip rack scene. 320 wide; strips at x 64..308, labels left of each strip.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'), peg = el('pattern', { id: 'pegs', width: 24, height: 24, patternUnits: 'userSpaceOnUse' });
  peg.append(el('circle', { cx: 12, cy: 12, r: 2.2, class: 'm-peg' })); defs.append(peg);
  const bg = el('g'); bg.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' }), el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, fill: 'url(#pegs)' }));
  const g = el('g'), strips = el('g'), guide = el('g');
  const plaque = el('rect', { x: 70, y: 244, width: 180, height: 34, rx: 8, class: 'm-win' });
  const readout = el('text', { x: 160, y: 267, 'text-anchor': 'middle', class: 'm-read' });
  g.append(strips, guide, plaque, readout); svg.append(defs, bg, g);
  let scale = 1, sc = 1;
  const sizeFor = (b) => Math.max(b, 14.5 / (sc * scale));
  function layout(vh, s) { sc = s; scale = Math.min(1.0, vh / 205); g.setAttribute('transform', `translate(${160 - 160 * scale} ${vh / 2 - 150 * scale}) scale(${scale})`); }
  function draw(f) {
    strips.textContent = ''; guide.textContent = '';
    const rows = f.rows, H = 38, GAP = 14, total = rows.length * H + (rows.length - 1) * GAP, y0 = 150 - total / 2, X0 = 70, W = 238;
    rows.forEach((r, i) => {
      const y = y0 + i * (H + GAP), w = W / r.n;
      for (let j = 0; j < r.n; j++) strips.append(el('rect', { x: X0 + j * w, y, width: w, height: H, class: j < r.k ? 'fs-on' : 'fs-off' }));
      strips.append(el('rect', { x: X0, y, width: W, height: H, rx: 3, class: 'fs-frame' }));
      const t = el('text', { x: 8, y: y + H / 2 + 5, class: 'fs-lab' }); t.textContent = r.lab; t.style.fontSize = sizeFor(16) + 'px'; strips.append(t);
    });
    if (f.line != null) guide.append(el('line', { x1: X0 + f.line * W, x2: X0 + f.line * W, y1: y0 - 10, y2: y0 + total + 10, class: 'fs-guide' }));
    readout.textContent = f.read || ''; const on = !!f.read;
    plaque.style.display = on ? '' : 'none'; readout.style.display = on ? '' : 'none'; readout.style.fontSize = sizeFor(22) + 'px';
  }
  return { layout, draw };
}
