// Garden scene: unit tiles on card ground, brass fence outline, a readout plaque under the plot.
// The viewBox is 320 wide and the frame's own height, so the garden fills the card and keeps its
// own size from the question into the animation: the tiles land on the plot the child was looking at.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'); /* a plain wall: no dot field */
  const bg = el('g'); bg.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' })); /* no dot field */
  const g = el('g'), board = el('g');
  const plaque = el('rect', { class: 'm-win' });
  const readout = el('text', { x: 160, 'text-anchor': 'middle', class: 'm-read' });
  g.append(board, plaque, readout); svg.append(defs, bg, g);
  let sc = 1, vh = 300;
  const GAPX = 22;
  const sizeFor = (b) => Math.max(b, 14.5 / Math.max(0.001, sc));
  function layout(h, s) { vh = h; sc = s; }
  function draw(f) {
    board.textContent = '';
    const rs = f.rects, cols = rs.reduce((a, r) => a + r.w, 0), mh = Math.max(...rs.map((r) => r.h));
    /* the label row and the plaque are part of every state's composition, so the plot never
       resizes when a label or the readout arrives */
    /* the label row and the plaque shrink with a short card, so a small phone keeps its plot */
    const PAD = Math.min(8, vh * 0.05), LAB = Math.min(30, vh * 0.12), PGAP = Math.min(12, vh * 0.05), PLAQUE_H = Math.min(34, vh * 0.17);
    const availH = Math.max(20, vh - PAD * 2 - LAB - PGAP - PLAQUE_H);
    const t = Math.max(6, Math.min((300 - GAPX * (rs.length - 1)) / cols, availH / mh));
    const totalW = cols * t + GAPX * (rs.length - 1), blockH = mh * t + LAB + PGAP + PLAQUE_H;
    const yTop = (vh - blockH) / 2;
    let x = 160 - totalW / 2;
    rs.forEach((r) => {
      const y = yTop + (mh * t - r.h * t) / 2;
      for (let j = 0; j < r.w * r.h; j++) { const cx = j % r.w, cy = Math.floor(j / r.w); board.append(el('rect', { x: x + cx * t, y: y + cy * t, width: t, height: t, class: j < r.fill ? 'ap-on' : 'ap-off' })); }
      if (r.fence) board.append(el('rect', { x: x - 4, y: y - 4, width: r.w * t + 8, height: r.h * t + 8, class: 'ap-fence' }));
      if (r.lab) { const lf = sizeFor(Math.min(26, Math.max(11, t * 0.5))); const tx = el('text', { x: x + (r.w * t) / 2, y: y + r.h * t + lf * 1.5, 'text-anchor': 'middle', class: 'ap-lab' }); tx.textContent = r.lab; tx.style.fontSize = lf + 'px'; board.append(tx); }
      x += r.w * t + GAPX;
    });
    const pY = yTop + mh * t + LAB + PGAP;
    plaque.setAttribute('x', 70); plaque.setAttribute('y', pY); plaque.setAttribute('width', 180); plaque.setAttribute('height', PLAQUE_H); plaque.setAttribute('rx', 8);
    const rf = sizeFor(Math.min(26, PLAQUE_H * 0.62));
    readout.textContent = f.read || '';
    readout.style.fontSize = rf + 'px'; readout.setAttribute('y', pY + PLAQUE_H / 2 + rf * 0.35);
    const on = !!f.read;
    plaque.style.display = on ? '' : 'none'; readout.style.display = on ? '' : 'none';
  }
  return { layout, draw };
}
