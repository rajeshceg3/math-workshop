import { steps, createJourney, reduceJourney, STEP_COUNT } from './learning.js';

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
/* gingham wall behind the bench: fills the space above the machine on tall screens */
const defs = el('defs'); // plain wall: no dot pattern
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }));
const tools = []; const tool = (d, x, y) => { const p = el('path', { d, class: 'm-tool', transform: `translate(${x} ${y})` }); p.dataset.y = y; tools.push(p); return p; };
const ledge = el('g'); ledge.append(el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-ledge' }), el('rect', { x: -3000, y: 190, width: 6320, height: 7, class: 'm-ledge-top' }));
const belt = el('rect', { x: 22, y: 172, width: 276, height: 14, rx: 12, class: 'm-belt' });
const gate = el('g', { class: 'm-gate' });
gate.append(el('rect', { x: 30, y: 62, width: 260, height: 10, rx: 10, class: 'm-rim' }), el('rect', { x: 32, y: 62, width: 8, height: 124, rx: 3, class: 'm-post' }), el('rect', { x: 280, y: 62, width: 8, height: 124, rx: 3, class: 'm-post' }));
/* fair-check scale */
const beam = el('g', { class: 'm-beam' }); beam.style.transformOrigin = '160px 30px';
const lBlock = el('rect', { x: 92, y: 40, width: 20, height: 12, rx: 3, class: 'm-weight' }), rBlock = el('rect', { x: 208, y: 40, width: 20, height: 12, rx: 3, class: 'm-weight' });
beam.append(el('rect', { x: 96, y: 27, width: 128, height: 6, rx: 3, class: 'm-rim' }), el('path', { d: 'M102 33 L98 40 M102 33 L116 40 M218 33 L204 40 M218 33 L222 40', class: 'm-string' }), lBlock, rBlock);
const fulcrum = el('path', { d: 'M160 30 L146 58 H174 Z', class: 'm-hop' });
const pieces = [0, 1, 2, 3].map(() => { const r = el('rect', { x: SX, y: SY, width: SW, height: SH, rx: 18, class: 'm-piece' }); return r; });
const hitR = [0, 1, 2, 3].map(() => el('rect', { x: SX, y: SY, width: SW, height: SH, rx: 18, fill: 'transparent', class: 'm-hit', 'pointer-events': 'none' }));
const hitBox = [0, 1, 2, 3].map(() => ({ cx: SX + SW / 2, w: SW, on: false }));
const blades = [0, 1, 2].map(() => { const g = el('g', { class: 'm-blade' }); g.append(el('rect', { x: -2.5, y: 72, width: 5, height: 100, rx: 2, class: 'm-bl' })); return g; });
const labs = [0, 1, 2, 3].map(() => el('text', { class: 'm-lab', 'text-anchor': 'middle' }));
svg.append(defs, wall, ledge, belt, ...pieces, ...blades, gate, fulcrum, beam, ...labs, ...hitR);
let prevF = null, timers = [];
const lab = (n, i) => (n === 2 ? '1/2' : n === 3 ? '1/3' : n === 4 ? '1/4' : '');
function draw(f, instant) {
  timers.forEach(clearTimeout); timers = [];
  svg.classList.toggle('instant', !!instant);
  const cuts = f.cuts || [], n = cuts.length + 1, edges = [0, ...cuts, 1];
  const split = !!f.split, even = f.even !== false;
  /* blades: down at the cut lines until the pieces slide apart; a dashed marker blade hovers where a tap placed it */
  blades.forEach((g, k) => {
    const mk = f.marker != null && k === cuts.length && !split;
    const on = k < cuts.length && !split;
    g.style.transform = mk ? `translate(${SX + SW * f.marker}px, -18px)` : `translate(${SX + SW * (cuts[k] || 0.5)}px, ${on ? 0 : -90}px)`;
    g.style.opacity = on ? 1 : mk ? 0.6 : 0;
    g.classList.toggle('mk', mk);
  });
  const place = () => pieces.forEach((r, i) => {
    const on = i < n; const x0 = SX + SW * edges[i], w = SW * ((edges[i + 1] || 1) - edges[i]);
    r.style.opacity = on ? 1 : 0; r.style.pointerEvents = on ? '' : 'none';
    r.setAttribute('x', on ? x0 : SX); r.setAttribute('width', on ? Math.max(2, w - (split ? 4 : 0)) : SW);
    r.style.transform = `translate(${split ? (i - (n - 1) / 2) * 10 : 0}px, 0)`;
    hitBox[i] = { cx: (on ? x0 + Math.max(2, w - (split ? 4 : 0)) / 2 : SX + SW / 2) + (split ? (i - (n - 1) / 2) * 10 : 0), w: on ? Math.max(2, w - (split ? 4 : 0)) : SW, on }; fitHits();
    r.classList.toggle('sh', !!(f.shade && f.shade.includes(i))); r.classList.toggle('hl', !!(f.hl && f.hl.includes(i)));
  });
  if (instant || !prevF || (prevF.cuts || []).length === cuts.length) place(); else { timers.push(setTimeout(place, 380)); }
  labs.forEach((t, i) => {
    const show = i < n && even && split && f.labs; const e0 = i < n ? edges[i] : 0, x0 = SX + SW * e0, w = SW * ((i < n ? edges[i + 1] : 1) - e0);
    t.textContent = show ? lab(n, i) : ''; t.setAttribute('x', x0 + w / 2 - (split ? 2 : 0)); t.style.transform = `translate(${split ? (i - (n - 1) / 2) * 10 : 0}px, 0)`;
    const on = show && (f.labs === 'all' || (f.shade && f.shade.includes(i)));
    t.style.opacity = on ? 1 : 0;
    t.classList.toggle('sh', !!(on && f.shade && f.shade.includes(i)));
  });
  /* scale: level when pieces match, tips toward the bigger piece when they do not */
  const tip = f.tip === undefined ? 0 : f.tip;
  beam.style.transform = `rotate(${tip * 11}deg)`;
  lBlock.setAttribute('width', tip > 0 ? 10 : tip < 0 ? 30 : 20); lBlock.setAttribute('x', tip > 0 ? 102 : tip < 0 ? 82 : 92);
  rBlock.setAttribute('width', tip > 0 ? 30 : tip < 0 ? 10 : 20); rBlock.setAttribute('x', tip > 0 ? 198 : tip < 0 ? 218 : 208);
  beam.style.opacity = f.tip === undefined ? 0.4 : 1;
  prevF = f;
}

/* SVG text is kept at a real 15px or more: size in user units = px / screen scale */
/* every bread and piece tap target is at least 44 screen px: an invisible rect grown from the piece centre, scale-compensated */
let hsc = 1;
function fitHits() {
  const h = Math.max(SH, 44 / hsc);
  hitR.forEach((e, i) => { const b = hitBox[i], w = Math.max(b.w, 44 / hsc); e.setAttribute('x', b.cx - w / 2); e.setAttribute('width', w); e.setAttribute('y', SY + SH / 2 - h / 2); e.setAttribute('height', h); e.style.display = b.on ? '' : 'none'; });
}
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const sc = Math.min(r.width / 320, r.height / 250); hsc = sc; fitHits();
  const topY = 250 - r.height / sc; tools.forEach((t) => { t.style.display = Number(t.dataset.y) - 8 < topY ? 'none' : ''; });
  const tiny = sc < 0.5; labs.forEach((t) => { t.style.display = tiny ? 'none' : ''; }); // a small preview carries no text under 13px
  const fs = Math.min(30, Math.max(20, 15 / sc));
  labs.forEach((t) => { t.style.fontSize = fs + 'px'; t.setAttribute('y', SY + SH / 2 + fs * 0.35); });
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
let lastKey = '', lastTap = null;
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
  let focus = ui.q;
  if (J.step === 0) {
    draw({ cuts: [] }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'Welcome to Fair Shares. Sharing a treat so nobody feels cheated is a real skill. Ready to start?';
    ui.act.textContent = 'Start cutting'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const f = st.frames ? st.frames[Math.min(J.frame, st.frames.length - 1)] : null;
    if (J.screen === 'ask') {
      ui.q.textContent = st.q; ui.cap.textContent = '';
      if (st.teach) {
        draw({ ...st.frames[0], labs: undefined }, true);
        ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true);
      } else if (st.place) {
        if (J.cut == null) {
          draw({ cuts: [], marker: J.marker == null ? 0.28 : J.marker }, true);
          ui.coach.textContent = st.hint; show(ui.coach, true);
          ui.act.textContent = st.act; ui.act.dataset.do = 'drop'; show(ui.act, true);
          svg.classList.add('picking');
        } else {
          // a cut that missed the middle: the scale shows it, trying the middle is free
          draw({ cuts: [J.cut], split: true, tip: J.cut < 0.5 ? 1 : -1, even: false }, true);
          ui.cap.textContent = J.cut < 0.5 ? 'The scale tips. The right piece is bigger.' : 'The scale tips. The left piece is bigger.';
          ui.act.textContent = st.fix; ui.act.dataset.do = 'cutMiddle'; show(ui.act, true);
        }
      } else if (st.touch) {
        const keys = Object.keys(J.shaded).map(Number);
        draw({ cuts: [0.5], split: true, shade: keys, labs: keys.length >= 2 ? 'all' : keys.length ? 'shade' : undefined, tip: 0 }, true);
        ui.coach.textContent = st.hint; show(ui.coach, true);
        if (lastTap != null) ui.cap.textContent = J.shaded[lastTap] > 1 ? st.taps.more : (keys.length >= 2 ? st.frames[1].cap : st.taps.first);
        ui.act.textContent = st.act; ui.act.dataset.do = 'touchAuto'; ui.act.classList.add('secondary'); show(ui.act, true);
        svg.classList.add('picking');
      }
      else { draw({ ...st.frames[0], labs: undefined }, true); ui.act.textContent = st.act; ui.act.dataset.do = 'begin'; show(ui.act, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = 'What does the cutter do?';
      const last = J.frame === st.frames.length - 1;
      ui.act.textContent = last ? st.done : st.act; ui.act.dataset.do = last ? 'seen' : 'advance'; show(ui.act, true);
      focus = ui.act;
    } else if (J.screen === 'name') {
      const keys = Object.keys(J.shaded).map(Number);
      draw({ ...st.nameFrame, shade: keys, labs: keys.length ? 'shade' : undefined }, true);
      ui.q.textContent = st.q;
      ui.coach.textContent = st.hint; show(ui.coach, true);
      ui.cap.textContent = lastTap == null ? st.nameFrame.cap || 'Four matching pieces.' : (J.shaded[lastTap] > 1 ? st.taps.more : st.taps.first);
      ui.act.textContent = st.nameAct; ui.act.dataset.do = 'touchAuto'; ui.act.classList.add('secondary'); show(ui.act, true);
      svg.classList.add('picking');
    } else {
      let lf;
      if (st.place) lf = { cuts: [J.cut == null ? 0.5 : J.cut], split: true, tip: 0, cap: 'Two pieces that match. The scale stays level.' };
      else if (st.touch) lf = st.frames[st.frames.length - 1];
      else if (st.touchAfter) lf = { ...st.nameFrame, shade: [lastTap == null ? 0 : lastTap], labs: 'shade', cap: st.taps.first };
      else lf = st.frames[st.frames.length - 1];
      draw(lf, true); ui.cap.textContent = lf.cap;
      if (st.teach) { ui.q.textContent = 'Why it works.'; ui.coach.textContent = st.reveal; }
      else { ui.q.textContent = 'Now you have seen it.'; ui.coach.textContent = st.say; }
      show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1; kidAnim(ui.coach, 'k-pop');
      if (J.step < STEP_COUNT - 1) { show(ui.next, true); }
      else { ui.act.textContent = 'Start over'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true); }
      if (!st.teach && J.step < STEP_COUNT - 1) { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
    }
  }
  sizeText();
  const key = J.step + J.screen + J.frame + (J.cut == null ? '' : 'c') + Object.keys(J.shaded).length;
  if (key !== lastKey && started) focus.focus({ preventScroll: true });
  lastKey = key;
}
let started = false, dropTimer = null;
function dispatch(a) {
  if (['start', 'next', 'back', 'goto', 'reset'].includes(a.type)) lastTap = null;
  J = reduceJourney(J, a);
  if (a.type === 'touch' || a.type === 'touchAuto') lastTap = a.zone === undefined ? Object.keys(J.shaded).map(Number).pop() : a.zone;
  started = true;
  clearTimeout(dropTimer);
  if ((a.type === 'drop' || a.type === 'cutMiddle') && J.cut != null) {
    // the blade falls first; the pieces slide apart a beat later
    draw({ cuts: [J.cut] }, false);
    dropTimer = setTimeout(render, 480);
  } else render();
}
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; const d = ui.act.dataset.do; dispatch({ type: d }); });
ui.next.addEventListener('click', () => { if (ui.next.hidden) return; dispatch({ type: 'next' }); });
ui.back.addEventListener('click', () => { if (ui.back.hidden) return; dispatch({ type: 'back' }); });
/* scene taps: the bread moves the blade marker on the cut step; pieces take names on the half/quarter steps */
const toUnits = (ev) => { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); return { x: p.x, y: p.y }; };
svg.addEventListener('click', (ev) => {
  const st = steps[J.step - 1]; if (!st || ev.target.closest('button')) return;
  const u = toUnits(ev); let hit = -1, bd = 1e9;
  hitR.forEach((e, i) => { const b = hitBox[i]; if (!b.on) return; const x = +e.getAttribute('x'), w = +e.getAttribute('width'), y = +e.getAttribute('y'), h = +e.getAttribute('height'); if (u.x >= x && u.x <= x + w && u.y >= y && u.y <= y + h) { const d = Math.abs(u.x - b.cx); if (d < bd) { bd = d; hit = i; } } });
  if (hit < 0) return;
  if (J.screen === 'ask' && st.place && J.cut == null && hit === 0) {
    const pos = Math.min(0.88, Math.max(0.12, (u.x - SX) / SW));
    dispatch({ type: 'mark', pos });
  } else if ((J.screen === 'name') || (J.screen === 'ask' && st.touch)) {
    const n = (J.screen === 'name' ? (st.nameFrame.cuts || []) : [0.5]).length + 1;
    if (hit < n) dispatch({ type: 'touch', zone: hit });
  }
});
/* during the watch, tapping the stage presses the same button */
$('stage').addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('button')) return;
  if (e.target.closest && e.target.closest('.m-piece')) return;
  if (J.screen === 'watch' && !ui.act.hidden && ['advance', 'seen'].includes(ui.act.dataset.do)) ui.act.click();
});
render();
export {};
