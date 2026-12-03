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
let saved = null; try { saved = localStorage.getItem('fair-shares-theme'); } catch (e) {}
setTheme(saved === 'dark');
tbtn.addEventListener('click', () => { const d = root.dataset.theme !== 'dark'; setTheme(d); try { localStorage.setItem('fair-shares-theme', d ? 'dark' : 'light'); } catch (e) {} });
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

/* the machine: a drawn Fair Cutter on a bench. A flat bread rides a belt under a gate of blades; a fair-check scale sits on top */
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
const SX = 60, SW = 200, SY = 128, SH = 44;
/* pegboard wall behind the bench: fills the space above the machine on tall screens, with hung tools */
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
const belt = el('rect', { x: 22, y: 172, width: 276, height: 14, rx: 6, class: 'm-belt' });
const gate = el('g', { class: 'm-gate' });
gate.append(el('rect', { x: 30, y: 62, width: 260, height: 10, rx: 5, class: 'm-rim' }), el('rect', { x: 32, y: 62, width: 8, height: 124, rx: 3, class: 'm-post' }), el('rect', { x: 280, y: 62, width: 8, height: 124, rx: 3, class: 'm-post' }));
/* fair-check scale */
const beam = el('g', { class: 'm-beam' }); beam.style.transformOrigin = '160px 30px';
const lBlock = el('rect', { x: 92, y: 40, width: 20, height: 12, rx: 3, class: 'm-weight' }), rBlock = el('rect', { x: 208, y: 40, width: 20, height: 12, rx: 3, class: 'm-weight' });
beam.append(el('rect', { x: 96, y: 27, width: 128, height: 6, rx: 3, class: 'm-rim' }), el('path', { d: 'M102 33 L98 40 M102 33 L116 40 M218 33 L204 40 M218 33 L222 40', class: 'm-string' }), lBlock, rBlock);
const fulcrum = el('path', { d: 'M160 30 L146 58 H174 Z', class: 'm-hop' });
const pieces = [0, 1, 2, 3].map(() => { const r = el('rect', { x: SX, y: SY, width: SW, height: SH, rx: 9, class: 'm-piece' }); return r; });
const blades = [0, 1, 2].map(() => { const g = el('g', { class: 'm-blade' }); g.append(el('rect', { x: -2.5, y: 72, width: 5, height: 100, rx: 2, class: 'm-bl' })); return g; });
const labs = [0, 1, 2, 3].map(() => el('text', { class: 'm-lab', 'text-anchor': 'middle' }));
svg.append(defs, wall, ledge, belt, ...pieces, ...blades, gate, fulcrum, beam, ...labs);
let prevF = null, timers = [];
const lab = (n, i) => (n === 2 ? '1/2' : n === 3 ? '1/3' : n === 4 ? '1/4' : '');
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  svg.classList.toggle('instant', !!instant);
  const cuts = f.cuts || [], n = cuts.length + 1, edges = [0, ...cuts, 1];
  const split = !!f.split, even = f.even !== false;
  /* blades: down at the cut lines until the pieces slide apart */
  blades.forEach((g, k) => { const on = k < cuts.length && !split; g.style.transform = `translate(${SX + SW * (cuts[k] || 0.5)}px, ${on ? 0 : -90}px)`; g.style.opacity = on ? 1 : 0; });
  const place = () => pieces.forEach((r, i) => {
    const on = i < n; const x0 = SX + SW * edges[i], w = SW * ((edges[i + 1] || 1) - edges[i]);
    r.style.opacity = on ? 1 : 0; r.setAttribute('x', on ? x0 : SX); r.setAttribute('width', on ? Math.max(2, w - (split ? 4 : 0)) : SW);
    r.style.transform = `translate(${split ? (i - (n - 1) / 2) * 10 : 0}px, 0)`;
    r.classList.toggle('sh', !!(f.shade && f.shade.includes(i))); r.classList.toggle('hl', !!(f.hl && f.hl.includes(i)));
  });
  if (instant || !prevF || (prevF.cuts || []).length === cuts.length) place(); else { timers.push(setTimeout(place, 380)); }
  labs.forEach((t, i) => {
    const show = i < n && even && split && f.labs; const e0 = i < n ? edges[i] : 0, x0 = SX + SW * e0, w = SW * ((i < n ? edges[i + 1] : 1) - e0);
    t.textContent = show ? lab(n, i) : ''; t.setAttribute('x', x0 + w / 2 - (split ? 2 : 0)); t.style.transform = `translate(${split ? (i - (n - 1) / 2) * 10 : 0}px, 0)`;
    t.style.opacity = show && (f.labs === 'all' || (f.shade && f.shade.includes(i))) ? 1 : 0;
  });
  /* scale: level when pieces match, tips toward the bigger piece when they do not */
  const tip = f.tip === undefined ? 0 : f.tip;
  beam.style.transform = `rotate(${tip * 11}deg)`;
  lBlock.setAttribute('width', tip ? 10 : 20); lBlock.setAttribute('x', tip ? 102 : 92); rBlock.setAttribute('width', tip ? 30 : 20); rBlock.setAttribute('x', tip ? 198 : 208);
  beam.style.opacity = f.tip === undefined ? 0.4 : 1;
  prevF = f;
}

/* SVG text is kept at a real 15px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250);
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; });
  const tiny = sc < 0.5; labs.forEach((t) => { t.style.display = tiny ? 'none' : ''; }); // a small preview carries no text under 13px
  const fs = Math.min(30, Math.max(20, 15 / sc));
  labs.forEach((t) => { t.style.fontSize = fs + 'px'; t.setAttribute('y', SY + SH / 2 + fs * 0.35); });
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
    { const sp = document.createElement('span'); if (i + 1 !== J.step) sp.className = 'sr'; sp.textContent = i + 1 === J.step && J.screen !== 'result' ? 'Step ' + (i + 1) : s.name; li.append(sp); } if (i + 1 === J.step) li.setAttribute('aria-current', 'step');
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
const RETRY = ['Not quite.', 'Close.', 'Good try.', 'A fair guess.', 'Almost.', 'Fair guess.'];
let lastKey = '';
function render() {
  const st = steps[J.step - 1];
  document.body.dataset.screen = J.step === 0 ? 'cover' : J.screen;
  show(ui.trail, J.step > 0); renderTrail();
  show(ui.back, J.step > 0);
  show(ui.chips, false); show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true);
  ui.coach.classList.remove('nudge');
  ui.act.classList.remove('secondary');
  let focus = ui.q;
  if (J.step === 0) {
    draw({ cuts: [] }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Fair Shares. Sharing a treat so nobody feels cheated is a real skill. Ready to start?';
    ui.act.textContent = 'Start cutting'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const f = st.frames[Math.min(J.frame, st.frames.length - 1)];
    if (J.screen === 'ask') {
      draw({ ...st.frames[0], labs: undefined }, true); ui.cap.textContent = '';
      ui.q.textContent = st.q;
      if (st.teach) { ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true); }
      else { chips(st, (i) => dispatch({ type: 'guess', choice: i })); show(ui.chips, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = 'What does the cutter do?';
      const last = J.frame === st.frames.length - 1;
      ui.act.textContent = last ? st.done : st.act; ui.act.dataset.do = last ? 'seen' : 'advance'; show(ui.act, true);
      focus = ui.act;
    } else if (J.screen === 'retry') {
      draw(st.frames[st.frames.length - 1], true); ui.cap.textContent = st.frames[st.frames.length - 1].cap;
      ui.q.textContent = RETRY[J.step - 1] || 'Not quite.';
      ui.coach.textContent = st.why[J.guess]; show(ui.coach, true); void ui.coach.offsetWidth; ui.coach.classList.add('nudge');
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
export {};
