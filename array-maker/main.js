import { steps, dealChoices, createJourney, reduceJourney, STEP_COUNT } from './learning.js';

dealChoices();
const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const root = document.documentElement;
let J = createJourney();

/* theme */
const tbtn = $('theme-toggle');
function setTheme(d) { root.dataset.theme = d ? 'dark' : 'light'; tbtn.setAttribute('aria-pressed', String(d)); const l = d ? 'Switch to light' : 'Switch to dark'; tbtn.setAttribute('aria-label', l); tbtn.title = l; tbtn.textContent = d ? '☀' : '☾'; }
setTheme(false);
tbtn.addEventListener('click', () => setTheme(root.dataset.theme !== 'dark'));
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
svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
/* The scene box takes the card's aspect, and the tile size comes from the largest grid the
   lesson ever shows, not from the current row count: one tile size for the whole lesson, so
   the grid never shrinks as rows are added. The tray hugs the grid it holds and grows with it. */
const BOXW = 320; let BOXH = 250; const TRAY_PAD = 14, STACK = 62, TRAY_GAP = 6;
/* the margins the parent asked for, in screen pixels, converted to user units at the
   scale the scene is actually drawn at: 24px to the tray's sides, 45px of floor under it */
const svgSc = () => { const r = svg.getBoundingClientRect(); return r.width ? r.width / BOXW : 1; };
const SIDE_PX = 24, FLOOR_PX = 45;
const sideU = () => SIDE_PX / svgSc();
const floorU = () => FLOOR_PX / svgSc();
const postX = () => sideU();
const trayX = () => sideU() + 8;
const trayW = () => BOXW - 2 * sideU() - 16;
/* the box takes the card's aspect, so a taller card is a taller scene and not more wall */
function fitBox() {
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const h = Math.max(250, Math.min(380, BOXW * r.height / r.width));
  if (Math.abs(h - BOXH) < 0.5) return false;
  BOXH = h; return true;
}
const MAXR = Math.max(...steps.flatMap((s) => s.frames.map((f) => (f.turn ? f.c : f.r))));
const MAXC = Math.max(...steps.flatMap((s) => s.frames.map((f) => (f.turn ? f.r : f.c))));
const TX = 160, MAXT = 30;
const defs = el('defs'); /* a plain wall: no dot field */
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
wall.append(
  tool('M0 0 H64 V16 H0 Z M10 0 V8 M20 0 V6 M30 0 V8 M40 0 V6 M50 0 V8', 18, -86),
  tool('M0 18 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M36 18 H68 V26 H36', 232, -104),
  tool('M0 0 H20 V10 H12 V50 H8 V10 H0 Z', 150, -120),
  tool('M0 0 L30 0 L30 14 L16 14 L16 44 L8 44 L8 14 L0 14 Z', 96, -70)
);
const ledge = el('g'); const ledgeTop = el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }); const ledgeEdge = el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }); ledge.append(ledgeTop, ledgeEdge);
const tray = el('rect', { x: 36, y: 60, width: 248, height: 124, rx: 12, class: 'm-tray' });
const frame = el('g', { class: 'm-gate' });
const postL = el('rect', { x: 28, y: 52, width: 8, height: 134, rx: 3, class: 'm-post' }), postR = el('rect', { x: 284, y: 52, width: 8, height: 134, rx: 3, class: 'm-post' });
frame.append(postL, postR);
const stamper = el('g', { class: 'm-stamper' });
const rim = el('rect', { x: 24, y: 40, width: 272, height: 14, rx: 6, class: 'm-rim' }), stem = el('rect', { x: 150, y: 54, width: 20, height: 8, rx: 3, class: 'm-post' });
const rimW = () => trayW() + 24;
stamper.append(rim, stem);
const plaque = el('rect', { x: 78, y: 2, width: 164, height: 34, rx: 8, class: 'm-win' });
const readout = el('text', { x: 160, y: 26, 'text-anchor': 'middle', class: 'm-read' });
const tiles = [];
const tileG = el('g');
svg.append(defs, wall, ledge, tray, frame, tileG, stamper, plaque, readout);
for (let i = 0; i < MAXT; i++) { const c = el('circle', { r: 10, cx: 0, cy: 0, class: 'm-tile' }); tiles.push(c); tileG.append(c); }
let prevF = null, timers = [];
const gy = () => BOXH - floorU();
/* one tile size for every row count: the largest grid in the lesson has to fit the tray
   with the stamp and the readout above it, so that is what sets the cell */
const CELL = () => Math.min(58, (trayW() - 2 * TRAY_PAD) / MAXC, (gy() - TRAY_GAP - STACK - 2 * TRAY_PAD) / MAXR);
const trayHFor = (r) => Math.max(56, r * CELL() + 2 * TRAY_PAD);
const trayBottom = () => gy() - TRAY_GAP;
function layout(r) {
  const th = trayHFor(r), top = trayBottom() - th;
  ledgeTop.setAttribute('y', gy()); ledgeEdge.setAttribute('y', gy());
  tray.setAttribute('x', trayX()); tray.setAttribute('width', trayW());
  tray.setAttribute('height', th); tray.setAttribute('y', top);
  postL.setAttribute('x', postX()); postR.setAttribute('x', BOXW - postX() - 8);
  rim.setAttribute('x', trayX() - 12); rim.setAttribute('width', trayW() + 24);
  postL.setAttribute('y', top - 8); postL.setAttribute('height', trayBottom() + 2 - (top - 8));
  postR.setAttribute('y', top - 8); postR.setAttribute('height', trayBottom() + 2 - (top - 8));
  rim.setAttribute('y', top - 26); stem.setAttribute('y', top - 12);
  plaque.setAttribute('y', top - STACK); readout.setAttribute('y', top - STACK + 24);
  svg.setAttribute('viewBox', `0 0 ${BOXW} ${BOXH.toFixed(1)}`);
  return { top, th };
}
/* tile i belongs to row floor(i / c), column i % c. A quarter turn sends (row, col) to (col, r - 1 - row) */
function tilePos(i, f) {
  const r = f.r, c = f.c, row = Math.floor(i / c), col = i % c;
  const rr = f.turn ? c : r, cc = f.turn ? r : c;
  const pr = f.turn ? col : row, pc = f.turn ? r - 1 - row : col;
  const cell = CELL(), th = trayHFor(rr), top = trayBottom() - th;
  return { x: TX + (pc - (cc - 1) / 2) * cell, y: top + th / 2 + (pr - (rr - 1) / 2) * cell, cell };
}
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  svg.classList.toggle('instant', !!instant);
  const n = f.r * f.c, placed = f.placed === undefined ? f.r : f.placed;
  layout(f.turn ? f.c : f.r);
  readout.textContent = f.read || '';
  
  tiles.forEach((t, i) => {
    const p = tilePos(i, f), row = Math.floor(i / f.c), col = i % f.c;
    const on = i < n && row < placed;
    t.setAttribute('r', (p.cell * 0.4).toFixed(1));
    t.style.transform = `translate(${p.x}px, ${on ? p.y : p.y - 22}px)`;
    t.style.opacity = on ? 1 : 0;
    t.style.transitionDelay = instant ? '0ms' : ((i % f.c) * 40) + 'ms';
    const hlr = f.hlRow !== undefined && (f.turn ? false : row <= f.hlRow);
    t.classList.toggle('hl', !!(f.hlRow !== undefined && row === f.hlRow && !f.turn));
    t.classList.toggle('dim', !!(on && f.hlRow !== undefined && row > f.hlRow && !f.turn));
    void hlr;
  });
  if (!instant && prevF && (f.placed !== prevF.placed)) { stamper.classList.remove('go'); void stamper.getBoundingClientRect(); stamper.classList.add('go'); }
  prevF = f;
}

const hideByStep = {}, RETRY_MARGIN = 80;
/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / BOXW, r.height / BOXH);
  const topY = BOXH - r.height / sc; /* the wall tools hang off the top edge of the landscape box; in a taller box they float in
   open wall, so they stay with the landscape shape only */
  const keepTools = BOXH <= 262;
  tools.forEach((t) => { t.style.display = (!keepTools || Number(t.dataset.y) - 8 < topY) ? 'none' : ''; });
  const tiny = sc < 0.5; readout.style.display = tiny ? 'none' : ''; // a small preview carries no text under 13px
  const fs = Math.min(26, Math.max(20, 14 / sc));
  readout.style.fontSize = fs + 'px'; readout.setAttribute('y', Number(plaque.getAttribute('y')) + 19 + fs * 0.35);
}
new ResizeObserver(() => { if (fitBox()) { if (prevF) draw(prevF, true); else layout(0); } sizeText(); }).observe(svg); fitBox(); sizeText();
/* short landscape: the trail and back button ride in the header so the question and chips get the panel */
const mq = matchMedia('(orientation: landscape) and (max-height: 520px)');
function placeTrail() { const t = $('trail'), b = $('back'), hd = document.querySelector('header'); if (mq.matches) { hd.insertBefore(t, tbtn); hd.insertBefore(b, hd.firstChild); } else { $('panel').insertBefore(t, $('words')); $('bar').insertBefore(b, $('bar').firstChild); } }
mq.addEventListener('change', placeTrail); placeTrail();
/* the panel: only the current screen is visible */
const ui = { q: $('q'), coach: $('coach'), chips: $('chips'), act: $('act'), next: $('next'), back: $('back'), cap: $('cap'), trail: $('trail') };
function show(e, on) { e.hidden = !on; }
function renderTrail() {
  ui.trail.textContent = '';
  const ol = document.createElement('ol'); ol.className = 'trail';
  steps.forEach((s, i) => {
    const li = document.createElement('li'); li.className = i + 1 < J.step ? 'done' : i + 1 === J.step ? 'here' : '';
    li.textContent = s.name; if (i + 1 === J.step) li.setAttribute('aria-current', 'step');
    ol.append(li);
  });
  ui.trail.append(ol);
}
function chips(st, onPick) {
  ui.chips.textContent = '';
  st.choices.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c;
    b.addEventListener('click', () => onPick(i)); ui.chips.append(b);
  });
}
const RETRY = ['Not quite. Here is a hint.', 'Close. Read this clue.', 'Good try. Here is a clue.', 'A fair guess. Look at this.', 'Almost. One more clue.', 'Fair guess. A nudge first.'];
let lastKey = '';
function render() {
  const st = steps[J.step - 1];
  document.body.dataset.screen = J.step === 0 ? 'cover' : J.screen;
  show(ui.trail, J.step > 0); renderTrail();
  show(ui.back, J.step > 0);
  show(ui.chips, false); show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true);
  ui.act.classList.remove('secondary');
  let focus = ui.q;
  if (J.step === 0) {
    draw({ r: 3, c: 4, placed: 0 }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Array Maker. Counting a big grid of tiles one by one is slow. Ready to see a faster way?';
    ui.act.textContent = 'Start stamping'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const f = st.frames[Math.min(J.frame, st.frames.length - 1)];
    if (J.screen === 'ask') {
      draw(st.frames[0], true); ui.cap.textContent = '';
      ui.q.textContent = st.q;
      if (st.teach) { ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true); }
      else { chips(st, (i) => dispatch({ type: 'guess', choice: i })); show(ui.chips, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = 'Your turn at the stamper.';
      const last = J.frame === st.frames.length - 1;
      ui.act.textContent = last ? st.done : st.act; ui.act.dataset.do = last ? 'seen' : 'advance'; show(ui.act, true);
      focus = ui.act;
    } else if (J.screen === 'retry') {
      draw(st.frames[st.frames.length - 1], true); ui.cap.textContent = st.frames[st.frames.length - 1].cap;
      ui.q.textContent = RETRY[J.step - 1] || 'Here is a hint.';
      ui.coach.textContent = st.why[J.guess]; show(ui.coach, true);
      chips(st, (i) => dispatch({ type: 'pick', choice: i })); show(ui.chips, true);
    } else {
      const lf = st.frames[st.frames.length - 1];
      draw(lf, true); ui.cap.textContent = lf.cap;
      if (st.teach) { ui.q.textContent = 'Why it works.'; ui.coach.textContent = st.reveal; }
      else {
        ui.q.textContent = J.settled ? 'Here is the one that fits.' : (J.guess === st.answer && !J.replayed ? 'Yes, you got it.' : 'Now you have seen it.');
        ui.coach.textContent = st.why[st.answer];
      }
      show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1;
      if (J.step < STEP_COUNT - 1) { show(ui.next, true); }
      else { ui.act.textContent = 'Start over'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true); }
      if (!st.teach) { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
    }
  }
  const stg = $('stage'); stg.hidden = false;
  if (J.screen === 'ask' || J.screen === 'retry') {
    // the machine itself (not the stage with its caption) must be at least 125px tall (scale 0.5, so the readout renders 13px or more) or the stage hides
    const r = svg.getBoundingClientRect(), mh = Math.min(r.height, r.width * BOXH / BOXW);
    // one decision per step: the retry panel is taller than the ask panel, so an ask that is only just big enough
    // would lose its stage on retry (a flicker). Ask hides with a margin, retry follows the ask.
    if (J.step > 0) {
      const key2 = 'h' + J.step;
      if (J.screen === 'ask') hideByStep[key2] = mh < 125 + (getComputedStyle($('bench')).display === 'grid' ? 0 : RETRY_MARGIN); // the side-by-side layouts have no taller retry panel to guard against
      if (hideByStep[key2] || mh < 125) stg.hidden = true;
    }
  }
  sizeText();
  const key = J.step + J.screen + J.frame;
  if (key !== lastKey && started) focus.focus({ preventScroll: true });
  lastKey = key;
}
let started = false;
function dispatch(a) { J = reduceJourney(J, a); started = true; render(); }
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => { if (ui.next.hidden) return; dispatch({ type: 'next' }); });
ui.back.addEventListener('click', () => { if (ui.back.hidden) return; dispatch({ type: 'back' }); });
render();
addEventListener('resize', () => { for (const k in hideByStep) delete hideByStep[k]; if (J.screen === 'ask' || J.screen === 'retry') render(); });
export {};
