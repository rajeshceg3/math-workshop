import { steps, createJourney, reduceJourney, STEP_COUNT } from './learning.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const root = document.documentElement;
let J = createJourney();

/* theme */
const tbtn = $('theme-toggle');
function setTheme(d) { root.dataset.theme = d ? 'dark' : 'light'; tbtn.setAttribute('aria-pressed', String(d)); const l = d ? 'Switch to light' : 'Switch to dark'; tbtn.setAttribute('aria-label', l); tbtn.title = l; tbtn.textContent = d ? '☀' : '☾'; }
let saved = null; try { saved = localStorage.getItem('array-maker-theme'); } catch (e) {}
setTheme(saved === 'dark');
tbtn.addEventListener('click', () => { const d = root.dataset.theme !== 'dark'; setTheme(d); try { localStorage.setItem('array-maker-theme', d ? 'dark' : 'light'); } catch (e) {} });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (t && t.tagName === 'BUTTON' && !['next', 'back', 'act'].includes(t.id)) return;
  const vis = (b) => b && !b.hidden && b.offsetParent !== null;
  let b = null;
  if (e.key === 'ArrowRight') { if (vis(ui.next)) b = ui.next; else if (vis(ui.act) && ui.act.dataset.do && !['reset', 'replay'].includes(ui.act.dataset.do)) b = ui.act; }
  else if (e.key === 'ArrowLeft') { if (vis(ui.back)) b = ui.back; }
  if (b) { e.preventDefault(); b.click(); }
});

/* the machine: a drawn Array Maker on a bench. A stamper drops a row of tiles into a tray, row after row */
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
const TX = 160, TY = 122, MAXT = 30;
const defs = el('defs'); // plain wall: no dot pattern
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
const ledge = el('g'); ledge.append(el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }), el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }));
const tray = el('rect', { x: 36, y: 60, width: 248, height: 124, rx: 24, class: 'm-tray' });
const frame = el('g', { class: 'm-gate' });
frame.append(el('rect', { x: 28, y: 52, width: 8, height: 134, rx: 3, class: 'm-post' }), el('rect', { x: 284, y: 52, width: 8, height: 134, rx: 3, class: 'm-post' }));
const stamper = el('g', { class: 'm-stamper' });
stamper.append(el('rect', { x: 24, y: 40, width: 272, height: 14, rx: 12, class: 'm-rim' }), el('rect', { x: 150, y: 54, width: 20, height: 8, rx: 3, class: 'm-post' }));
const stampHit = el('rect', { x: 24, y: 29, width: 272, height: 44, rx: 16, fill: 'transparent', class: 'm-stamper-hit', 'pointer-events': 'none' });
const plaque = el('rect', { x: 78, y: 2, width: 164, height: 34, rx: 16, class: 'm-win' });
const readout = el('text', { x: 160, y: 26, 'text-anchor': 'middle', class: 'm-read' });
const tiles = [];
const tileG = el('g');
svg.append(defs, wall, ledge, tray, frame, tileG, stamper, stampHit, plaque, readout);
for (let i = 0; i < MAXT; i++) { const c = el('circle', { r: 10, cx: 0, cy: 0, class: 'm-tile' }); tiles.push(c); tileG.append(c); }
let prevF = null, timers = [];
/* tile i belongs to row floor(i / c), column i % c. A quarter turn sends (row, col) to (col, r - 1 - row) */
function tilePos(i, f) {
  const r = f.r, c = f.c, row = Math.floor(i / c), col = i % c;
  const rr = f.turn ? c : r, cc = f.turn ? r : c;
  const pr = f.turn ? col : row, pc = f.turn ? r - 1 - row : col;
  const cell = Math.min(34, 232 / Math.max(rr, cc), 108 / Math.max(rr, 1), 232 / Math.max(cc, 1));
  return { x: TX + (pc - (cc - 1) / 2) * cell, y: TY + (pr - (rr - 1) / 2) * cell, cell };
}
function rowY(zone, f) { const p = tilePos(zone * f.c, f); return p.y; }
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  svg.classList.toggle('instant', !!instant);
  const n = f.r * f.c, placed = f.placed === undefined ? f.r : f.placed;
  readout.textContent = f.read || '';
  tiles.forEach((t, i) => {
    const p = tilePos(i, f), row = Math.floor(i / f.c);
    const on = i < n && row < placed;
    t.setAttribute('r', (p.cell * 0.4).toFixed(1));
    t.style.transform = `translate(${p.x}px, ${on ? p.y : p.y - 22}px)`;
    t.style.opacity = on ? 1 : 0;
    t.style.pointerEvents = on ? '' : 'none';
    t.style.transitionDelay = instant ? '0ms' : ((i % f.c) * 40) + 'ms';
    t.classList.toggle('hl', !!(f.lit && f.lit[row] !== undefined && !f.turn));
  });
  if (!instant && prevF && (f.placed !== undefined && prevF.placed !== undefined && f.placed > prevF.placed)) { stamper.classList.remove('go'); void stamper.getBoundingClientRect(); stamper.classList.add('go'); }
  prevF = f;
}

/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250);
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; });
  const tiny = sc < 0.5; readout.style.display = tiny ? 'none' : ''; // a small preview carries no text under 13px
  const fs = Math.min(26, Math.max(20, 14 / sc));
  readout.style.fontSize = fs + 'px'; readout.setAttribute('y', 19 + fs * 0.35);
  /* the stamper tap target is always at least 44 screen px high, grown from the rim centre */
  const hh = Math.max(28, 44 / sc); stampHit.setAttribute('y', 51 - hh / 2); stampHit.setAttribute('height', hh);
}
new ResizeObserver(sizeText).observe(svg); sizeText();
/* short landscape: the trail and back button ride in the header so the question gets the panel */
const mq = matchMedia('(orientation: landscape) and (max-height: 520px)');
function placeTrail() { const t = $('trail'), b = $('back'), hd = document.querySelector('header'); if (mq.matches) { hd.insertBefore(t, tbtn); hd.insertBefore(b, hd.firstChild); } else { $('panel').insertBefore(t, $('words')); $('bar').insertBefore(b, $('bar').firstChild); } }
mq.addEventListener('change', placeTrail); placeTrail();
/* the panel: only the current screen is visible */
const ui = { q: $('q'), coach: $('coach'), act: $('act'), next: $('next'), back: $('back'), cap: $('cap'), trail: $('trail') };
function show(e, on) { e.hidden = !on; }
function renderTrail() {
  ui.trail.textContent = '';
  const ol = document.createElement('ol'); ol.className = 'trail';
  steps.forEach((s, i) => {
    const li = document.createElement('li'); li.className = i + 1 < J.step ? 'done' : i + 1 === J.step ? 'here' : '';
    { const sp = document.createElement('span'); if (i + 1 !== J.step) sp.className = 'sr'; sp.textContent = i + 1 === J.step && J.screen !== 'result' ? 'Step ' + (i + 1) : s.name; li.append(sp); } if (i + 1 === J.step) li.setAttribute('aria-current', 'step');
    ol.append(li);
  });
  ui.trail.append(ol);
}
function frameFor(st) {
  if (st.compare) { const t = st.trays[J.tray]; return { r: t.r, c: t.c, read: st.reads[J.tray] }; }
  const turn = (st.spin || st.teach) && J.screen === 'result';
  return { r: st.r, c: st.c, placed: st.stamp ? J.placed : st.r, lit: J.lit, turn, read: st.reads ? st.reads[Math.max(0, J.litN - 1)] : (turn ? '4 × 3 = 12' : '') };
}
let lastKey = '', lastCountN = 0;
/* kid pass: soft fade between steps and a settle-in pop on the result (opacity/transform only; off under reduced motion) */
function kidAnim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function kidFade() { kidAnim(ui.q, 'k-fade'); kidAnim(ui.coach, 'k-fade'); kidAnim(ui.cap, 'k-fade'); }
function render() {
  kidFade();
  const st = steps[J.step - 1];
  document.body.dataset.screen = J.step === 0 ? 'cover' : J.screen;
  show(ui.trail, J.step > 0); renderTrail();
  show(ui.back, J.step > 0);
  show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true);
  ui.act.classList.remove('secondary');
  svg.classList.remove('picking');
  tray.classList.remove('m-pick'); tray.removeAttribute('tabindex'); tray.removeAttribute('role');
  let focus = ui.q;
  if (J.step === 0) {
    draw({ r: 3, c: 4, placed: 0 }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Array Maker. Counting a big grid of tiles one by one is slow. Ready to build a faster way?';
    ui.act.textContent = 'Start stamping'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else if (J.screen === 'ask') {
    ui.q.textContent = st.q;
    draw({ ...frameFor(st), turn: false, read: st.compare ? st.reads[J.tray] : (st.count && J.litN ? st.reads[J.litN - 1] : (st.stamp && J.placed ? st.reads[J.placed - 1] : '')) }, true);
    if (st.teach) {
      ui.cap.textContent = '';
      ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true);
    } else if (st.stamp) {
      const over = J.placed > st.need;
      ui.cap.textContent = J.note != null ? J.note : (J.placed ? st.lines[J.placed - 1] : '');
      if (J.placed === 0 && J.note == null) { ui.coach.textContent = st.hint; show(ui.coach, true); }
      ui.act.textContent = over ? st.fix : st.act; ui.act.dataset.do = over ? 'tipOff' : 'press'; show(ui.act, true);
      focus = ui.act;
      tray.classList.add('m-pick');
      tray.setAttribute('tabindex', '0'); tray.setAttribute('role', 'button');
      tray.setAttribute('aria-label', st.checkLabel);
      svg.classList.add('picking');
    } else if (st.count) {
      ui.cap.textContent = J.note != null ? J.note : (J.litN ? st.lines[J.litN - 1] : '');
      if (J.litN === 0 && J.note == null) { ui.coach.textContent = st.hint; show(ui.coach, true); }
      ui.act.textContent = st.act; ui.act.dataset.do = 'countAuto'; ui.act.classList.add('secondary'); show(ui.act, true);
      svg.classList.add('picking');
    } else if (st.spin) {
      ui.cap.textContent = '';
      ui.coach.textContent = st.hint; show(ui.coach, true);
      ui.act.textContent = st.act; ui.act.dataset.do = 'spin'; show(ui.act, true);
      svg.classList.add('picking');
    } else if (st.compare) {
      ui.cap.textContent = J.note != null ? J.note : st.lines2[J.tray];
      ui.coach.textContent = st.hint; show(ui.coach, true);
      ui.act.textContent = J.tray === 'A' ? st.act : st.actBack; ui.act.dataset.do = 'swap'; show(ui.act, true);
      tray.classList.add('m-pick');
      tray.setAttribute('tabindex', '0'); tray.setAttribute('role', 'button');
      tray.setAttribute('aria-label', J.tray === 'A' ? 'Pick tray A' : 'Pick tray B');
      svg.classList.add('picking');
    }
  } else {
    const lf = frameFor(st);
    if (st.spin) lf.read = '4 × 3 = 12';
    draw(lf, true);
    ui.cap.textContent = st.resultCap;
    if (st.teach) { ui.q.textContent = 'Why it works.'; ui.coach.textContent = st.reveal; }
    else { ui.q.textContent = 'Now you have seen it.'; ui.coach.textContent = st.say; }
    show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1; kidAnim(ui.coach, 'k-pop');
    if (J.step < STEP_COUNT - 1) { show(ui.next, true); }
    else { ui.act.textContent = 'Start over'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true); }
    if (!st.teach && J.step < STEP_COUNT - 1) { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
  }
  sizeText();
  const key = J.step + J.screen + J.placed + J.litN + J.tray + (J.note != null ? 'n' : '');
  if (key !== lastKey && started) focus.focus({ preventScroll: true });
  lastKey = key;
}
let started = false, spinTimer = null;
function dispatch(a) {
  J = reduceJourney(J, a);
  started = true;
  clearTimeout(spinTimer);
  if (a.type === 'spin' && J.screen === 'result') {
    // the tray turns first; the result words land a beat later
    const st = steps[J.step - 1];
    draw({ r: st.r, c: st.c, placed: st.r, turn: true, read: '4 × 3 = 12' }, false);
    ui.cap.textContent = st.turnCap;
    spinTimer = setTimeout(render, 750);
  } else render();
}
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => { if (ui.next.hidden) return; dispatch({ type: 'next' }); });
ui.back.addEventListener('click', () => { if (ui.back.hidden) return; dispatch({ type: 'back' }); });
tray.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const st = steps[J.step - 1]; if (!st || J.screen !== 'ask') return;
  if (st.compare) { e.preventDefault(); dispatch({ type: 'pick' }); }
  else if (st.stamp) { e.preventDefault(); dispatch({ type: 'check' }); }
});
/* scene taps: the stamper strip (a 44px-high target) and the tray press rows; any tap in the tray or on a tile resolves to the nearest row */
function toUnits(ev) { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); return { x: p.x, y: p.y }; }
svg.addEventListener('click', (ev) => {
  if (ev.target.closest && ev.target.closest('button')) return;
  const st = steps[J.step - 1]; if (!st || J.screen !== 'ask') return;
  const tile = ev.target.closest && ev.target.closest('.m-tile');
  const inTray = ev.target.closest && ev.target.closest('.m-tray');
  const u = toUnits(ev), sh = stampHit.getBBox();
  const onStamper = u.x >= sh.x && u.x <= sh.x + sh.width && u.y >= sh.y && u.y <= sh.y + sh.height;
  if (st.stamp) {
    if (onStamper || (ev.target.closest && ev.target.closest('.m-stamper'))) dispatch({ type: J.placed > st.need ? 'tipOff' : 'press' });
    else if (inTray || tile) dispatch({ type: 'check' });
  } else if (st.count) {
    let zone = null;
    if (tile || inTray) {
      let best = 1e9;
      for (let i = 0; i < st.r; i++) { const d = Math.abs(rowY(i, { r: st.r, c: st.c }) - u.y); if (d < best) { best = d; zone = i; } }
    }
    if (zone != null && zone >= 0 && zone < st.r) dispatch({ type: 'count', zone });
  } else if (st.spin) {
    if (inTray || tile || onStamper || (ev.target.closest && ev.target.closest('.m-stamper'))) dispatch({ type: 'spin' });
  } else if (st.compare) {
    if (inTray || tile) dispatch({ type: 'pick' });
  }
});
render();
export {};
