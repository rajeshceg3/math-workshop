import { steps, dealChoices, createJourney, reduceJourney, STEP_COUNT } from './learning.js';
import { seedPos, makeScatter, MAX_SEEDS } from './model.js';

dealChoices();
const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const root = document.documentElement;
let J = createJourney();
const scatter = makeScatter();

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

/* the machine: a drawn Bundling Press on a bench. Seeds are built once, then only moved */
import { cat } from './model.js';
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
const ledge = el('g'); ledge.append(el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }), el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }));
const cubT = el('rect', { x: 8, y: 54, width: 104, height: 136, rx: 12, class: 'm-cubby', id: 'shelf-tens' });
const cubO = el('rect', { x: 208, y: 54, width: 104, height: 136, rx: 12, class: 'm-cubby', id: 'shelf-ones' });
const seedG = el('g');
const mach = el('g', { class: 'm-mach' });
const hopper = el('path', { d: 'M116 16 H204 L180 52 H140 Z', class: 'm-hop' });
const rim = el('rect', { x: 110, y: 9, width: 100, height: 10, rx: 5, class: 'm-rim' });
const body = el('rect', { x: 122, y: 52, width: 76, height: 100, rx: 9, class: 'm-body' });
const win = el('rect', { x: 130, y: 60, width: 60, height: 46, rx: 6, class: 'm-win' });
const readout = el('text', { x: 160, y: 88, 'text-anchor': 'middle', class: 'm-read' });
const plate = el('rect', { x: 130, y: 112, width: 60, height: 13, rx: 4, class: 'm-plate', id: 'plate' });
const dial = el('circle', { cx: 160, cy: 138, r: 7, class: 'm-dial' });
const chute = el('path', { d: 'M146 152 H174 L182 176 H138 Z', class: 'm-chute' });
const knob = el('rect', { x: 156, y: 1, width: 8, height: 10, rx: 3, class: 'm-rim' });
mach.append(knob, hopper, rim, body, win, readout, plate, dial, chute);
const tLab = el('text', { x: 60, y: 224, class: 'm-label', 'text-anchor': 'middle' }); tLab.textContent = 'Tens';
const oLab = el('text', { x: 260, y: 224, class: 'm-label', 'text-anchor': 'middle' }); oLab.textContent = 'Ones';
const tNum = el('text', { x: 60, y: 46, class: 'm-num', 'text-anchor': 'middle' });
const oNum = el('text', { x: 260, y: 46, class: 'm-num', 'text-anchor': 'middle' });
const bands = [0, 1, 2].map((k) => { const g = el('g', { class: 'm-band' }); g.append(el('rect', { x: 26 + k * 30 - 12, y: 66, width: 24, height: 130, rx: 12, class: 'm-cap' }), el('rect', { x: 26 + k * 30 - 13, y: 128, width: 26, height: 9, rx: 3, class: 'm-tie' })); return g; });
/* pegboard wall behind the bench: fills the space above the machine on tall screens, with hung tools */
const defs = el('defs'), peg = el('pattern', { id: 'pegs', width: 24, height: 24, patternUnits: 'userSpaceOnUse' });
peg.append(el('circle', { cx: 12, cy: 12, r: 2.2, class: 'm-peg' })); defs.append(peg);
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }), el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, fill: 'url(#pegs)' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
wall.append(
  tool('M0 0 H64 V16 H0 Z M10 0 V8 M20 0 V6 M30 0 V8 M40 0 V6 M50 0 V8', 18, -86),          // ruler
  tool('M0 18 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M36 18 H68 V26 H36', 232, -104),          // scoop
  tool('M0 0 H20 V10 H12 V50 H8 V10 H0 Z', 150, -120),                                         // hung sieve handle
  tool('M0 0 L30 0 L30 14 L16 14 L16 44 L8 44 L8 14 L0 14 Z', 96, -70)                          // wrench-like
);
const seeds = [];
svg.append(defs, wall, ledge, cubT, cubO, ...bands, seedG, mach, tLab, oLab, tNum, oNum);
for (let i = 0; i < MAX_SEEDS; i++) { const c = el('circle', { r: 7.4, class: 'm-seed', cx: 0, cy: 0 }); seeds.push(c); seedG.append(c); }
let prevF = null, timers = [];
const put = (c, p, d, o) => { c.style.transform = `translate(${p.x}px, ${p.y}px)`; c.style.transitionDelay = d + 'ms'; if (o !== undefined) c.style.opacity = o; };
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  const heap = f.mode === 'heap', n = f.t * 10 + f.o;
  svg.classList.toggle('instant', !!instant);
  cubT.style.opacity = cubO.style.opacity = heap ? 0.45 : 1;
  tLab.style.opacity = oLab.style.opacity = tNum.style.opacity = oNum.style.opacity = heap ? 0 : 1;
  tNum.textContent = f.t; oNum.textContent = f.o; readout.textContent = n;
  cubT.classList.toggle('hl', f.hl === 'tens' || f.hl === 'both');
  cubO.classList.toggle('hl', f.hl === 'ones' || f.hl === 'both');
  bands.forEach((b, k) => { b.style.opacity = !heap && k < f.t ? 1 : 0; });
  const travel = !instant && f.press && prevF;
  seeds.forEach((c, i) => {
    const p = seedPos(i, f, scatter);
    const moves = travel && i < n && i < prevF.t * 10 + prevF.o && cat(i, prevF) !== cat(i, f);
    c.style.opacity = i < n ? 1 : 0;
    if (moves) {
      // up into the hopper, down behind the body, out of the chute to the new spot
      put(c, { x: 160, y: 24 }, (i % 12) * 14);
      timers.push(setTimeout(() => put(c, { x: 160, y: 118 }, (i % 12) * 8), 450));
      timers.push(setTimeout(() => put(c, p, (i % 12) * 16), 800));
    } else put(c, p, instant ? 0 : (i % 12) * 22);
  });
  if (f.press && !instant) { setTimeout(() => { plate.classList.remove('go'); void plate.getBoundingClientRect(); plate.classList.add('go'); }, 450); }
  prevF = f;
}

const hideByStep = {}, RETRY_MARGIN = 20;
/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250);
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; }); // a tool is drawn only when all of it fits
  const tiny = sc < 0.5; [tLab, oLab, tNum, oNum, readout].forEach((t) => { t.style.display = tiny ? 'none' : ''; }); // a small preview carries no text under 13px
  const lab = Math.max(16, 14 / sc), num = Math.max(26, 18 / sc), rd = Math.min(30, Math.max(22, 14 / sc));
  readout.style.fontSize = rd + 'px'; readout.setAttribute('y', 60 + 23 + rd * 0.35);
  [tLab, oLab].forEach((t) => { t.style.fontSize = lab + 'px'; }); [tNum, oNum].forEach((t) => { t.style.fontSize = num + 'px'; });
  tNum.setAttribute('y', 50); oNum.setAttribute('y', 50);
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
    draw({ mode: 'heap', t: 0, o: 23 }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to the Bundle Shop. Counting a big heap one by one is slow. Ready to see a faster way?';
    ui.act.textContent = 'Start bundling'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const f = st.frames[Math.min(J.frame, st.frames.length - 1)];
    if (J.screen === 'ask') {
      draw(st.frames[0], true); ui.cap.textContent = '';
      ui.q.textContent = st.q;
      if (st.teach) { ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true); }
      else { chips(st, (i) => dispatch({ type: 'guess', choice: i })); show(ui.chips, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = 'Your turn at the press.';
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
    // the machine itself (not the stage with its caption) must be at least 125px tall (scale 0.5, so the press number renders 13px or more) or the stage hides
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
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => { if (ui.next.hidden) return; dispatch({ type: 'next' }); });
ui.back.addEventListener('click', () => { if (ui.back.hidden) return; dispatch({ type: 'back' }); });
render();
addEventListener('resize', () => { for (const k in hideByStep) delete hideByStep[k]; if (J.screen === 'ask' || J.screen === 'retry') render(); });
export {};
