// Strip rack scene. 320 wide; strips at x 72..308, labels left of each strip, a readout plaque
// under the rack. The viewBox is 320 wide and the frame's own height, so the rack fills the card
// and a strip keeps exactly the same size from the question into the cut.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'); /* a plain wall: no dot field */
  const bg = el('g'); bg.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' })); /* no dot field */
  const g = el('g'), strips = el('g'), guide = el('g');
  const plaque = el('rect', { class: 'm-win' });
  const readout = el('text', { x: 160, 'text-anchor': 'middle', class: 'm-read' });
  g.append(strips, guide, plaque, readout); svg.append(defs, bg, g);
  let sc = 1, vh = 300;
  const X0 = 72, W = 236;
  const sizeFor = (b) => Math.max(b, 14.5 / Math.max(0.001, sc));
  function layout(h, s) { vh = h; sc = s; }
  function draw(f) {
    strips.textContent = ''; guide.textContent = '';
    const rows = f.rows, n = rows.length;
    /* the plaque and its gap shrink with a short card, so a small phone keeps its rack */
    const PAD = Math.min(8, vh * 0.05), PLAQUE_H = Math.min(34, vh * 0.17), PGAP = Math.min(14, vh * 0.06);
    const avail = Math.max(20, vh - PAD * 2 - PGAP - PLAQUE_H);
    const H = Math.max(10, Math.min(140, avail / (n + 0.28 * (n - 1))));
    const GAP = H * 0.28, total = n * H + (n - 1) * GAP, y0 = PAD + (avail - total) / 2;
    const labF = sizeFor(Math.min(24, Math.max(12, H * 0.32)));
    rows.forEach((r, i) => {
      const y = y0 + i * (H + GAP), w = W / r.n;
      for (let j = 0; j < r.n; j++) strips.append(el('rect', { x: X0 + j * w, y, width: w, height: H, class: j < r.k ? 'fs-on' : 'fs-off' }));
      strips.append(el('rect', { x: X0, y, width: W, height: H, rx: Math.min(6, H * 0.1), class: 'fs-frame' }));
      const t = el('text', { x: 8, y: y + H / 2 + labF * 0.35, class: 'fs-lab' }); t.textContent = r.lab; t.style.fontSize = labF + 'px'; strips.append(t);
    });
    if (f.line != null) guide.append(el('line', { x1: X0 + f.line * W, x2: X0 + f.line * W, y1: y0 - 6, y2: y0 + total + 6, class: 'fs-guide' }));
    const pY = vh - PAD - PLAQUE_H;
    plaque.setAttribute('x', 70); plaque.setAttribute('y', pY); plaque.setAttribute('width', 180); plaque.setAttribute('height', PLAQUE_H); plaque.setAttribute('rx', 8);
    const rf = sizeFor(Math.min(26, PLAQUE_H * 0.62));
    readout.textContent = f.read || '';
    readout.style.fontSize = rf + 'px'; readout.setAttribute('y', pY + PLAQUE_H / 2 + rf * 0.35);
    const on = !!f.read;
    plaque.style.display = on ? '' : 'none'; readout.style.display = on ? '' : 'none';
  }
  return { layout, draw };
}
