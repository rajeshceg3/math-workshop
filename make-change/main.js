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
setTheme(false); // light is the default theme on every learning app
tbtn.addEventListener('click', () => setTheme(root.dataset.theme !== 'dark'));

/* the machine: a drawn Array Maker on a bench. A stamper drops a row of tiles into a tray, row after row */
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
const defs = el('defs'), peg = el('pattern', { id: 'pegs', width: 24, height: 24, patternUnits: 'userSpaceOnUse' });
peg.append(el('circle', { cx: 12, cy: 12, r: 2.2, class: 'm-peg' })); defs.append(peg);
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }), el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, fill: 'url(#pegs)' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
wall.append(
  tool('M0 0 H64 V16 H0 Z M10 0 V8 M20 0 V6 M30 0 V8 M40 0 V6 M50 0 V8', 18, -86),
  tool('M0 18 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M36 18 H68 V26 H36', 232, -104),
  tool('M0 0 H20 V10 H12 V50 H8 V10 H0 Z', 150, -120),
  tool('M0 0 L30 0 L30 14 L16 14 L16 44 L8 44 L8 14 L0 14 Z', 96, -70)
);
const ledge = el('g'); ledge.append(el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }), el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }));
/* the till: price tag on the left, pay note on the right, coins drop from the drawer into the counter tray */
const tray = el('rect', { x: 36, y: 130, width: 248, height: 56, rx: 12, class: 'm-tray' });
const till = el('g', { class: 'm-till' });
till.append(el('rect', { x: 118, y: 46, width: 84, height: 58, rx: 10, class: 'm-body' }), el('rect', { x: 128, y: 54, width: 64, height: 22, rx: 5, class: 'm-win' }), el('rect', { x: 128, y: 88, width: 64, height: 10, rx: 4, class: 'm-slot' }));
const tag = el('g', { class: 'm-tag' }); tag.append(el('path', { d: 'M30 62 H84 L96 76 L84 90 H30 Z', class: 'm-paper' }), el('circle', { cx: 38, cy: 76, r: 3, class: 'm-hole' }));
const note = el('g', { class: 'm-note' }); note.append(el('rect', { x: 224, y: 58, width: 70, height: 36, rx: 5, class: 'm-paper m-bill' }));
const plaque = el('rect', { x: 78, y: 2, width: 164, height: 34, rx: 8, class: 'm-win' });
const readout = el('text', { x: 160, y: 26, 'text-anchor': 'middle', class: 'm-read' });
const tagT = el('text', { x: 58, y: 82, 'text-anchor': 'middle', class: 'm-pay' }), noteT = el('text', { x: 259, y: 82, 'text-anchor': 'middle', class: 'm-pay' });
const coinG = el('g'); const coins = [], coinT = [];
svg.append(defs, wall, ledge, tray, till, tag, note, coinG, plaque, readout, tagT, noteT);
for (let i = 0; i < 7; i++) { const c = el('circle', { r: 19, cx: 0, cy: 0, class: 'm-coin' }); const t = el('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'm-ct' }); coins.push(c); coinT.push(t); coinG.append(c, t); }
let prevF = null, timers = [];
const COLOR = { 1: 'c1', 2: 'c2', 5: 'c5' };
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  svg.classList.toggle('instant', !!instant);
  readout.textContent = f.read || '';
  const cs = f.coins || [], n = cs.length, cell = Math.min(46, 232 / Math.max(n, 1));
  tag.style.opacity = tagT.style.opacity = f.p !== undefined ? 1 : 0.25; note.style.opacity = noteT.style.opacity = f.q !== undefined ? 1 : 0.25;
  tagT.textContent = f.p !== undefined ? '\u20b9' + f.p : ''; noteT.textContent = f.q !== undefined ? '\u20b9' + f.q : '';
  note.classList.toggle('short', !!f.short);
  coins.forEach((c, i) => {
    const on = i < n, x = 160 + (i - (n - 1) / 2) * cell, y = 158;
    c.setAttribute('class', 'm-coin ' + (on ? COLOR[cs[i]] : '') + (f.hlC === i ? ' hl' : ''));
    const tr = `translate(${x}px, ${on ? y : 96}px)`;
    c.style.transform = tr; coinT[i].style.transform = tr;
    c.style.opacity = coinT[i].style.opacity = on ? 1 : 0;
    const d = instant ? '0ms' : (i * 70) + 'ms'; c.style.transitionDelay = coinT[i].style.transitionDelay = d;
    coinT[i].textContent = on ? cs[i] : '';
  });
  if (!instant && prevF && (prevF.coins || []).length !== n) { till.classList.remove('go'); void till.getBoundingClientRect(); till.classList.add('go'); }
  prevF = f;
}

const hideByStep = {}, RETRY_MARGIN = 80;
/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250);
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; });
  const tiny = sc < 0.5; [readout, tagT, noteT, ...coinT].forEach((t) => { t.style.display = tiny ? 'none' : ''; }); // a small preview carries no text under 13px
  const fs = Math.min(26, Math.max(20, 14 / sc)), pf = Math.min(24, Math.max(18, 14 / sc));
  readout.style.fontSize = fs + 'px'; readout.setAttribute('y', 19 + fs * 0.35);
  [tagT, noteT].forEach((t) => { t.style.fontSize = pf + 'px'; t.setAttribute('y', 76 + pf * 0.35); });
  coinT.forEach((t) => { t.style.fontSize = pf + 'px'; t.setAttribute('y', pf * 0.35); });
}
new ResizeObserver(sizeText).observe(svg); sizeText();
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
    draw({ p: 7, q: 10, coins: [] }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Make Change. A toy costs 7 and you pay with a 10 note. Ready to see how a till finds your change?';
    ui.act.textContent = 'Start counting'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const f = st.frames[Math.min(J.frame, st.frames.length - 1)];
    if (J.screen === 'ask') {
      draw(st.frames[0], true); ui.cap.textContent = '';
      ui.q.textContent = st.q;
      if (st.teach) { ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true); }
      else { chips(st, (i) => dispatch({ type: 'guess', choice: i })); show(ui.chips, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = 'Your turn at the till.';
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
    const r = svg.getBoundingClientRect(), mh = Math.min(r.height, r.width * 250 / 320);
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
ui.act.addEventListener('click', () => { const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => {
  if (ui.next.hidden) return; // the gate lives in the handler, not the styling
  dispatch({ type: 'next' });
});
ui.back.addEventListener('click', () => dispatch({ type: 'back' }));
render();
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.tagName === 'BUTTON' || t.isContentEditable)) return;
  if (e.key === 'ArrowRight') { if (!ui.next.hidden) { e.preventDefault(); ui.next.click(); } }
  else if (J.step > 0) { e.preventDefault(); ui.back.click(); }
});
addEventListener('resize', () => { for (const k in hideByStep) delete hideByStep[k]; if (J.screen === 'ask' || J.screen === 'retry') render(); });
export {};
