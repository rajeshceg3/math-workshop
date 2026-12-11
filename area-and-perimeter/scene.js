// Garden scene: unit tiles on grass-free card ground, brass fence outline.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function createScene(svg) {
  svg.textContent = '';
  const defs = el('defs'); /* a plain wall: no dot field */
  const bg = el('g'); bg.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 6320, class: 'm-wall' })); /* no dot field */
  const g = el('g'), board = el('g');
  const plaque = el('rect', { x: 70, y: 244, width: 180, height: 34, rx: 8, class: 'm-win' });
  const readout = el('text', { x: 160, y: 267, 'text-anchor': 'middle', class: 'm-read' });
  g.append(board, plaque, readout); svg.append(defs, bg, g);
  let scale = 1, sc = 1;
  const sizeFor = (b) => Math.max(b, 14.5 / Math.max(0.001, sc * scale));
  /* the stage is a fixed frame; the garden fits itself into that frame every state */
  let vh = 300;
  function layout(h, s) { vh = h; sc = s; }
  function fitTo(bb) {
    const PAD = 10;
    scale = Math.max(0.2, Math.min((320 - PAD * 2) / bb.width, (vh - PAD * 2) / bb.height));
    g.setAttribute('transform', `translate(${160 - (bb.x + bb.width / 2) * scale} ${vh / 2 - (bb.y + bb.height / 2) * scale}) scale(${scale})`);
  }
  function draw(f) {
    board.textContent = '';
    const rs = f.rects, gap = 22, cols = rs.reduce((a, r) => a + r.w, 0), mh = Math.max(...rs.map((r) => r.h));
    const t = Math.min(34, (296 - gap * (rs.length - 1)) / cols, 130 / mh);
    const totalW = cols * t + gap * (rs.length - 1); let x = 160 - totalW / 2;
    rs.forEach((r) => {
      const y = 150 - (r.h * t) / 2 - 8;
      for (let j = 0; j < r.w * r.h; j++) { const cx = j % r.w, cy = Math.floor(j / r.w); board.append(el('rect', { x: x + cx * t, y: y + cy * t, width: t, height: t, class: j < r.fill ? 'ap-on' : 'ap-off' })); }
      if (r.fence) board.append(el('rect', { x: x - 4, y: y - 4, width: r.w * t + 8, height: r.h * t + 8, class: 'ap-fence' }));
      if (r.lab) { const tx = el('text', { x: x + (r.w * t) / 2, y: y + r.h * t + 26, 'text-anchor': 'middle', class: 'ap-lab' }); tx.textContent = r.lab; tx.style.fontSize = sizeFor(16) + 'px'; board.append(tx); }
      x += r.w * t + gap;
    });
    readout.textContent = f.read || ''; const on = !!f.read;
    plaque.style.display = on ? '' : 'none'; readout.style.display = on ? '' : 'none'; readout.style.fontSize = '22px';
    try { fitTo(g.getBBox()); } catch (e) {}
    [...g.querySelectorAll('text')].forEach((n) => { n.style.fontSize = sizeFor(n === readout ? 22 : 16) + 'px'; });
  }
  return { layout, draw };
}
