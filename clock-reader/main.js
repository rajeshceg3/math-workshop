import { steps, createJourney, reduceJourney, STEP_COUNT } from './learning.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const root = document.documentElement;
let J = createJourney();

/* theme */
const tbtn = $('theme-toggle');
function setTheme(d) { root.dataset.theme = d ? 'dark' : 'light'; try { localStorage.setItem('cr-theme', d ? 'dark' : 'light'); } catch (e) {} tbtn.setAttribute('aria-pressed', String(d)); const l = d ? 'Switch to light' : 'Switch to dark'; tbtn.setAttribute('aria-label', l); tbtn.title = l; tbtn.textContent = d ? '☀' : '☾'; }
setTheme((() => { try { return localStorage.getItem('cr-theme') === 'dark'; } catch (e) { return false; } })());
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

/* the machine: a drawn clock on a bench. A short hour hand and a long minute hand sweep round the face */
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); svg.style.overflow = 'visible';
const defs = el('defs'); // plain wall: no dot pattern
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
const ledge = el('g'); ledge.append(el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }), el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }));
/* the clock: gold rim, light face, 12 numerals, 60 ticks, two hands that turn with a CSS transition */
const CX = 160, CY = 138;
const rim = el('circle', { cx: CX, cy: CY, r: 90, class: 'm-rim' }), face = el('circle', { cx: CX, cy: CY, r: 82, class: 'm-face' });
const tickG = el('g');
for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 73 : 77, r2 = 80; tickG.append(el('line', { x1: CX + Math.sin(a) * r1, y1: CY - Math.cos(a) * r1, x2: CX + Math.sin(a) * r2, y2: CY - Math.cos(a) * r2, class: big ? 'm-tick big' : 'm-tick' })); }
const nums = []; for (let n = 1; n <= 12; n++) { const a = n * 30 * Math.PI / 180, t = el('text', { x: CX + Math.sin(a) * 63, y: CY - Math.cos(a) * 63, 'text-anchor': 'middle', class: 'm-num' }); t.textContent = n; t.dataset.cx = CX + Math.sin(a) * 63; t.dataset.cy = CY - Math.cos(a) * 63; nums.push(t); }
const hHand = el('g', { class: 'm-hand h' }), mHand = el('g', { class: 'm-hand m' });
hHand.append(el('line', { x1: CX, y1: CY + 8, x2: CX, y2: CY - 34, class: 'm-hl h' })); mHand.append(el('line', { x1: CX, y1: CY + 10, x2: CX, y2: CY - 48, class: 'm-hl m' }));
const pin = el('circle', { cx: CX, cy: CY, r: 6, class: 'm-pin' });
const plaque = el('rect', { x: 60, y: 2, width: 200, height: 34, rx: 16, class: 'm-win' });
const readout = el('text', { x: 160, y: 26, 'text-anchor': 'middle', class: 'm-read' });
svg.append(defs, wall, ledge, rim, face, tickG, ...nums, hHand, mHand, pin, plaque, readout);
let prevF = null, angH = 0, angM = 0;
function setHands(f, instant) {
  const th = ((f.h % 12) + f.m / 60) * 30, tm = f.m * 6;
  if (instant || !prevF) { angH = th; angM = tm; } else { angH += ((th - angH) % 360 + 360) % 360; angM += ((tm - angM) % 360 + 360) % 360; }
  hHand.style.transform = `rotate(${angH}deg)`; mHand.style.transform = `rotate(${angM}deg)`;
  hHand.style.transformOrigin = mHand.style.transformOrigin = `${CX}px ${CY}px`;
}
function timeStr(h, m) { return m === 0 ? h + ' o\u2019clock' : h + ':' + String(m).padStart(2, '0'); }
function draw(f, instant) {
  svg.classList.toggle('instant', !!instant);
  readout.textContent = f.read || '';
  hHand.classList.toggle('hl', f.hl === 'h'); mHand.classList.toggle('hl', f.hl === 'm');
  setHands(f, instant);
  prevF = f;
}

/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250);
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; });
  const tiny = sc < 0.5; [readout, ...nums].forEach((t) => { t.style.display = tiny ? 'none' : ''; }); // a small preview carries no text under 13px
  const fs = Math.min(28, Math.max(20, 14 / sc)), nf = Math.min(28, Math.max(15, 14 / sc)); // caps keep rendered >= 14px for any sc >= 0.5
  readout.style.fontSize = fs + 'px'; readout.setAttribute('y', 19 + fs * 0.35);
  nums.forEach((t) => { t.style.fontSize = nf + 'px'; t.setAttribute('y', Number(t.dataset.cy) + nf * 0.35); });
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
let lastKey = '';
/* kid pass: soft fade between steps and a settle-in pop on the result (opacity/transform only; off under reduced motion) */
function kidAnim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function kidFade() { kidAnim(ui.q, 'k-fade'); kidAnim(ui.coach, 'k-fade'); kidAnim(ui.cap, 'k-fade'); }
function render() {
  kidFade();
  const st = steps[J.step - 1];
  document.body.dataset.screen = J.step === 0 ? 'cover' : J.screen;
  show(ui.trail, J.step > 0); renderTrail();
  show(ui.back, J.step > 0);
  show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true); ui.coach.style.visibility = '';
  ui.act.classList.remove('secondary');
  svg.classList.remove('picking');
  let focus = ui.q;
  if (J.step === 0) {
    draw({ h: 3, m: 0, read: 'It is 3 o\u2019clock' }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Clock Reader. The short hand points at 3 and the long hand points up. Ready to learn what a clock is telling you?';
    ui.act.textContent = 'Start reading'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else if (J.screen === 'ask') {
    ui.q.textContent = st.q;
    let read = '';
    if (st.explore) read = Object.keys(J.taps).length ? st.read(J.h) : '';
    else if (st.lap) read = J.lap === 0 ? '' : timeStr(J.h, J.m);
    else if (st.setMin) read = timeStr(J.h, J.m); // the readout reads back whatever time the child has made
    draw({ h: J.h, m: J.m, hl: st.hl, read }, true);
    ui.cap.textContent = J.note != null ? J.note : '';
    ui.coach.textContent = st.hint; show(ui.coach, true); // the hint line keeps its space after the first tap, so the clock never moves under the finger
    if (!(J.note == null && Object.keys(J.taps).length === 0 && J.lap === 0 && J.m === st.m0)) ui.coach.style.visibility = 'hidden';
    if (st.teach) {
      ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true);
    } else {
      ui.act.textContent = st.act;
      ui.act.dataset.do = st.explore ? 'setHourAuto' : st.setMin ? 'setMinAuto' : 'lap';
      ui.act.classList.add('secondary'); show(ui.act, true);
      svg.classList.add('picking');
      focus = ui.q;
    }
  } else {
    draw({ h: J.h, m: J.m, hl: st.hl, read: st.explore ? st.read(J.h) : timeStr(J.h, J.m) }, true);
    ui.cap.textContent = st.resultCap;
    if (st.teach) { ui.q.textContent = 'Why it works.'; ui.coach.textContent = st.reveal; }
    else { ui.q.textContent = 'Now you have seen it.'; ui.coach.textContent = st.say; }
    show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1; kidAnim(ui.coach, 'k-pop');
    if (J.step < STEP_COUNT - 1) { show(ui.next, true); }
    else { ui.act.textContent = 'Start over'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true); }
    if (!st.teach && J.step < STEP_COUNT - 1) { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
  }
  sizeText();
  const key = J.step + J.screen + J.h + J.m + J.lap + Object.keys(J.taps).length + (J.note != null ? 'n' : '');
  if (key !== lastKey && started) focus.focus({ preventScroll: true });
  lastKey = key;
}
let started = false;
function dispatch(a) { J = reduceJourney(J, a); started = true; render(); }
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => { if (ui.next.hidden) return; dispatch({ type: 'next' }); });
ui.back.addEventListener('click', () => { if (ui.back.hidden) return; dispatch({ type: 'back' }); });
/* scene taps: tap the clock face to point the active hand at the nearest number */
svg.addEventListener('click', (ev) => {
  if (ev.target.closest && ev.target.closest('button')) return;
  const st = steps[J.step - 1]; if (!st || J.screen !== 'ask' || st.teach) return;
  const m = svg.getScreenCTM(); if (!m) return; // the viewBox is bottom-anchored, so map the tap through the real transform
  const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()), x = pt.x, y = pt.y;
  const d = Math.hypot(x - CX, y - CY);
  if (d > 95) return; // outside the clock rim
  if (st.lap) { dispatch({ type: 'lap' }); return; }
  let zone = Math.round(((Math.atan2(x - CX, CY - y) * 180 / Math.PI) + 360) % 360 / 30);
  if (zone === 0) zone = 12;
  if (st.explore) dispatch({ type: 'setHour', zone });
  else if (st.setMin) dispatch({ type: 'setMin', zone });
});
render();
export {};
