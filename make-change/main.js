import { steps, createJourney, reduceJourney, STEP_COUNT } from './learning.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const root = document.documentElement;
let J = createJourney();

/* theme: light first, dark only by the toggle, remembered across loads like the other learning apps */
const tbtn = $('theme-toggle');
function setTheme(d, save) {
  root.dataset.theme = d ? 'dark' : 'light'; tbtn.setAttribute('aria-pressed', String(d));
  const l = d ? 'Switch to light' : 'Switch to dark'; tbtn.setAttribute('aria-label', l); tbtn.title = l; tbtn.textContent = d ? '☀' : '☾';
  if (save) { try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch (e) {} }
}
setTheme(root.dataset.theme === 'dark', false);
tbtn.addEventListener('click', () => setTheme(root.dataset.theme !== 'dark', true));

/* the machine: a little market stall. An awning over a mint wall, an oak counter,
   a brass till with a display, a hanging price tag, the pay note standing on the
   counter and a coin tray the change lands in. The scene is drawn in a 320x250 box
   anchored to the bottom of the stage; the awning rides at the top of whatever
   height the stage has, so the art fills a phone, a laptop and a TV alike. */
const svg = $('machine');
svg.setAttribute('viewBox', '0 0 320 250'); svg.setAttribute('preserveAspectRatio', 'xMinYMin meet');
const defs = el('defs');
const wall = el('g', { class: 'm-wallg' });
wall.append(el('rect', { x: -3000, y: -3000, width: 6320, height: 3190, class: 'm-wall' }));
const scene = el('g', { class: 'm-scene' });
const counter = el('g', { class: 'm-counter' });
counter.append(
  el('rect', { x: -3000, y: 190, width: 6320, height: 120, class: 'm-counter-face' }),
  el('rect', { x: -3000, y: 182, width: 6320, height: 14, rx: 7, class: 'm-counter-top' }),
  el('rect', { x: -3000, y: 194, width: 6320, height: 6, class: 'm-counter-shade' }),
  el('rect', { x: 26, y: 202, width: 2, height: 48, class: 'm-seam' }),
  el('rect', { x: 118, y: 202, width: 2, height: 48, class: 'm-seam' }),
  el('rect', { x: 210, y: 202, width: 2, height: 48, class: 'm-seam' }),
  el('rect', { x: 300, y: 202, width: 2, height: 48, class: 'm-seam' })
);
const tools = [];
const till = el('g', { class: 'm-till' });
till.append(
  el('ellipse', { cx: 160, cy: 191, rx: 78, ry: 6, class: 'm-ground' }),
  el('rect', { x: 155, y: 32, width: 10, height: 22, rx: 4, class: 'm-neck' }),
  el('rect', { x: 112, y: 50, width: 96, height: 92, rx: 24, class: 'm-body' }),
  el('rect', { x: 190, y: 58, width: 12, height: 76, rx: 6, class: 'm-body-shade' }),
  el('rect', { x: 120, y: 56, width: 72, height: 9, rx: 4.5, class: 'm-gloss' }),
  el('circle', { cx: 136, cy: 76, r: 6.5, class: 'm-key' }),
  el('circle', { cx: 160, cy: 76, r: 6.5, class: 'm-key' }),
  el('circle', { cx: 184, cy: 76, r: 6.5, class: 'm-key' }),
  el('rect', { x: 138, y: 90, width: 44, height: 8, rx: 4, class: 'm-slot' }),
  el('rect', { x: 118, y: 106, width: 84, height: 32, rx: 13, class: 'm-drawer' }),
  el('rect', { x: 146, y: 117, width: 28, height: 6, rx: 3, class: 'm-handle' }),
  el('rect', { x: 122, y: 138, width: 16, height: 8, rx: 4, class: 'm-foot' }),
  el('rect', { x: 182, y: 138, width: 16, height: 8, rx: 4, class: 'm-foot' })
);
const tray = el('g', { class: 'm-trayg' });
tray.append(
  el('rect', { x: 40, y: 152, width: 240, height: 36, rx: 18, class: 'm-tray' }),
  el('rect', { x: 50, y: 158, width: 220, height: 24, rx: 12, class: 'm-tray-in' }),
  el('rect', { x: 50, y: 154, width: 220, height: 5, rx: 2.5, class: 'm-tray-lip' })
);
const tag = el('g', { class: 'm-tag' });
tag.append(el('rect', { x: 50, y: 56, width: 60, height: 42, rx: 11, class: 'm-paper' }), el('circle', { cx: 80, cy: 64, r: 3, class: 'm-hole' }));
const note = el('g', { class: 'm-note' });
const noteR = el('rect', { x: 210, y: 54, width: 60, height: 42, rx: 10, class: 'm-paper m-bill' });
const noteFold = el('path', { d: 'M252 54 L270 54 L270 72 Z', class: 'm-fold' });
const noteHit = el('rect', { x: 212, y: 54, width: 56, height: 42, rx: 6, fill: 'transparent', class: 'm-hit' });
note.append(noteR, noteFold, noteHit);
note.setAttribute('aria-label', 'Pay note, tap to see what the till says');
const plaque = el('rect', { x: 88, y: 2, width: 144, height: 40, rx: 16, class: 'm-win' });
const screen = el('rect', { x: 94, y: 8, width: 132, height: 28, rx: 10, class: 'm-screen' });
const readout = el('text', { x: 160, y: 26, 'text-anchor': 'middle', class: 'm-read' });
const tagT = el('text', { x: 80, y: 82, 'text-anchor': 'middle', class: 'm-pay' }), noteT = el('text', { x: 240, y: 82, 'text-anchor': 'middle', class: 'm-pay' });
const coinG = el('g'); const coins = [], coinT = [];
/* the awning: tomato and cream stripes with a hem, riding the top of the visible stage */
const awn = el('g', { class: 'm-awn' });
for (let i = 0; i < 10; i++) awn.append(el('rect', { x: i * 32, y: 0, width: 32, height: 26, class: i % 2 ? 'm-awn-b' : 'm-awn-a' }));
awn.append(el('rect', { x: 0, y: 24, width: 320, height: 6, rx: 3, class: 'm-awn-hem' }), el('rect', { x: 0, y: 30, width: 320, height: 6, class: 'm-awn-shadow' }));
const shelf = el('g', { class: 'm-shelf' });
shelf.append(
  el('rect', { x: 58, y: -26, width: 204, height: 9, rx: 4.5, class: 'm-shelf-board' }),
  el('rect', { x: 76, y: -17, width: 6, height: 12, rx: 3, class: 'm-shelf-board' }),
  el('rect', { x: 238, y: -17, width: 6, height: 12, rx: 3, class: 'm-shelf-board' })
);
[92, 126, 160].forEach((cx, i) => {
  for (let j = 0; j < 4 - i; j++) shelf.append(el('ellipse', { cx, cy: -30 - j * 6, rx: 15, ry: 5, class: 'm-stack' }));
  shelf.append(el('ellipse', { cx, cy: -30 - (4 - i) * 6, rx: 15, ry: 5, class: 'm-stack-top' }));
});
shelf.append(
  el('path', { d: 'M214 -44 L246 -44 L241 -26 L219 -26 Z', class: 'm-pot' }),
  el('ellipse', { cx: 222, cy: -56, rx: 8, ry: 12, class: 'm-leaf', transform: 'rotate(-20 222 -56)' }),
  el('ellipse', { cx: 238, cy: -58, rx: 8, ry: 12, class: 'm-leaf', transform: 'rotate(18 238 -58)' }),
  el('ellipse', { cx: 230, cy: -70, rx: 7, ry: 12, class: 'm-leaf', transform: 'rotate(-2 230 -70)' })
);
scene.append(shelf, counter, till, tag, note, tray, coinG, plaque, screen, readout, tagT, noteT);
svg.append(defs, wall, scene, awn);
/* the scene keeps its 250-unit height and sits on the bottom; the wall fills whatever is above */
let sceneH = 250;
function fitScene() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  const h = Math.max(250, Math.min(900, 320 * r.height / r.width));
  sceneH = h;
  svg.setAttribute('viewBox', '0 0 320 ' + h.toFixed(2));
  const k = Math.max(1, Math.min(1.35, (h / 250) * 0.85));
  scene.setAttribute('transform', 'translate(' + (160 * (1 - k)).toFixed(2) + ',' + (h - 250 * k).toFixed(2) + ') scale(' + k.toFixed(3) + ')');
  const awnPx = 52 * 320 / r.width; /* the awning stays about 52px tall on any screen */
  awn.setAttribute('transform', 'scale(1,' + Math.max(0.35, Math.min(1, awnPx / 32)).toFixed(3) + ')');
  shelf.style.display = (h - 250 * k) > 100 ? '' : 'none';
}
const POOL = 14;
for (let i = 0; i < POOL; i++) { const c = el('circle', { r: 16, cx: 0, cy: 0, class: 'm-coin' }); const t = el('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'm-ct' }); coins.push(c); coinT.push(t); coinG.append(c, t); }
let prevN = -1;
const COLOR = { 1: 'c1', 2: 'c2', 5: 'c5' };
/* f: p price, q note, coins (values in the tray), short, read (plaque), hlLast */
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
function draw(f, instant) {
  svg.classList.toggle('instant', !!instant || REDUCE.matches);
  readout.textContent = f.read || '';
  const cs = f.coins || [], n = cs.length, cell = Math.min(46, 232 / Math.max(n, 1));
  tag.style.opacity = tagT.style.opacity = f.p !== undefined ? 1 : 0.25; note.style.opacity = noteT.style.opacity = f.q !== undefined ? 1 : 0.25;
  tagT.textContent = f.p !== undefined ? '\u20b9' + f.p : ''; noteT.textContent = f.q !== undefined ? '\u20b9' + f.q : '';
  note.classList.toggle('short', !!f.short);
  const actNote = !!f.short && f.pick;
  if (actNote) { note.setAttribute('role', 'button'); note.setAttribute('tabindex', '0'); } else { note.removeAttribute('role'); note.removeAttribute('tabindex'); }
  const rad = Math.max(11, Math.min(17, cell / 2 - 3));
  coins.forEach((c, i) => {
    const on = i < n, x = 160 + (i - (n - 1) / 2) * cell, y = 168;
    c.setAttribute('r', rad);
    c.setAttribute('class', 'm-coin ' + (on ? COLOR[cs[i]] : '') + (f.hlLast && on && i === n - 1 ? ' hl' : ''));
    const tr = `translate(${x}px, ${on ? y : 96}px)`;
    c.style.transform = tr; coinT[i].style.transform = tr;
    c.style.opacity = coinT[i].style.opacity = on ? 1 : 0;
    c.style.transitionDelay = coinT[i].style.transitionDelay = '0ms';
    coinT[i].textContent = on ? cs[i] : '';
  });
  if (!instant && prevN !== n) { till.classList.remove('go'); void till.getBoundingClientRect(); till.classList.add('go'); }
  prevN = n;
}

/* SVG text is kept at a real 13px or more: size in user units = px / screen scale */
const hideByStep = {}, RETRY_MARGIN = 30;
function sizeText() {
  const r = svg.getBoundingClientRect(); if (!r.width) return;
  fitScene();
  const sc = r.width / 320;
  const tiny = sc < 0.5; [readout, tagT, noteT, ...coinT].forEach((t) => { t.style.display = tiny ? 'none' : ''; });
  const fs = Math.min(26, Math.max(20, 14 / sc)), pf = Math.min(24, Math.max(18, 14 / sc));
  readout.style.fontSize = fs + 'px'; readout.setAttribute('y', 19 + fs * 0.35);
  [tagT, noteT].forEach((t) => { t.style.fontSize = pf + 'px'; t.setAttribute('y', 76 + pf * 0.35); });
  const cfs = Math.max(Math.min(pf, 18), 14.5 / sc); coinT.forEach((t) => { t.style.fontSize = cfs + 'px'; t.setAttribute('y', cfs * 0.35); });
  const hw = Math.max(70, 44 / sc), hh = Math.max(36, 44 / sc); noteHit.setAttribute('x', 240 - hw / 2); noteHit.setAttribute('y', 76 - hh / 2); noteHit.setAttribute('width', hw); noteHit.setAttribute('height', hh);
}
new ResizeObserver(sizeText).observe(svg); sizeText();
/* short landscape: the trail and back button ride in the header so the question and coins get the panel */
const mq = matchMedia('(orientation: landscape) and (max-height: 520px)');
function placeTrail() { const t = $('trail'), b = $('back'), hd = document.querySelector('header'); if (mq.matches) { hd.insertBefore(t, tbtn); hd.insertBefore(b, hd.firstChild); } else { $('panel').insertBefore(t, $('words')); $('bar').insertBefore(b, $('bar').firstChild); } }
mq.addEventListener('change', placeTrail); placeTrail();

const ui = { q: $('q'), coach: $('coach'), drawer: $('drawer'), act: $('act'), next: $('next'), back: $('back'), cap: $('cap'), trail: $('trail') };
function show(e, on) { e.hidden = !on; }
function renderTrail() {
  ui.trail.textContent = '';
  const ol = document.createElement('ol'); ol.className = 'trail';
  steps.forEach((s, i) => {
    const li = document.createElement('li'); li.className = i + 1 < J.step ? 'done' : i + 1 === J.step ? 'here' : '';
    li.dataset.n = String(i + 1); if (i + 1 === J.step) li.setAttribute('aria-current', 'step');
    ol.append(li);
  });
  const name = document.createElement('span'); name.className = 'trail-name'; name.textContent = J.step > 0 ? steps[J.step - 1].name : '';
  ui.trail.append(ol, name);
}
const HINT_MAKE = 'Tap a coin to drop it in the tray.';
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
  show(ui.drawer, false); show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true);
  ui.act.classList.remove('secondary');
  svg.classList.remove('picking');
  let focus = ui.q;
  if (J.step === 0) {
    draw({ p: 7, q: 10, coins: [], read: '7 \u2192 10' }, true);
    ui.cap.textContent = '';
    ui.q.textContent = 'A toy costs \u20b97. You pay with a \u20b910 note. How do you think the till finds your change?';
    ui.act.textContent = 'Start counting'; show(ui.act, true); ui.act.dataset.do = 'start';
  } else if (J.screen === 'ask') {
    ui.q.textContent = st.q;
    if (st.make) {
      const n = J.coins.length;
      draw({ p: st.p, q: st.pay, coins: J.coins, read: n ? J.total + ' of ' + st.pay : 'Start at ' + st.p, hlLast: n > 0 }, !n);
      ui.cap.textContent = J.note ? J.note.split('. Tap')[0] + '.' : n ? 'Count up from ' + J.last.from + ' to ' + J.last.to + '.' : '';
      ui.cap.textContent = ui.cap.textContent.replace('..', '.');
      ui.coach.textContent = J.total > st.pay ? 'Too many. Tap the tray to put a coin back.' : HINT_MAKE;
      show(ui.coach, true); show(ui.drawer, true); svg.classList.add('picking');
      if (n) { ui.act.textContent = 'Put the last coin back'; ui.act.dataset.do = 'remove'; ui.act.classList.add('secondary'); show(ui.act, true); }
    } else if (st.note) {
      draw({ p: st.p, q: st.pay, coins: [], short: true, pick: true, read: 'Cost ' + st.p + ', pay ' + st.pay }, true); ui.cap.textContent = 'The toy costs ' + st.p + '. The note is only ' + st.pay + '.';
      ui.coach.textContent = 'Tap the note to see what the till says.'; show(ui.coach, true); svg.classList.add('picking');
      ui.act.textContent = st.act; ui.act.dataset.do = 'checkNote'; show(ui.act, true);
    } else {
      draw({ p: st.p, q: st.pay, coins: [], read: 'Count up' }, true); ui.cap.textContent = '';
      ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true);
    }
  } else {
    // result: the child made it, the scene reads it back
    let f;
    if (st.make) f = { p: st.p, q: st.pay, coins: J.coins, read: st.p + ' + ' + (st.pay - st.p) + ' = ' + st.pay };
    else if (st.note) f = { p: st.p, q: st.pay, coins: [], short: true, read: 'Owes ' + (st.p - st.pay) + ' more' };
    else f = { p: 7, q: 10, coins: [1, 1, 1], read: '7 \u2192 10 is 3' };
    draw(f, true); ui.cap.textContent = st.make ? (J.coins.length === 1 ? 'One ' + J.coins[0] + '-coin makes ' + (st.pay - st.p) + '. Just one coin.' : 'The coins ' + J.coins.join(' + ') + ' make ' + (st.pay - st.p) + '.') : st.resultCap;
    if (st.key === 'check') ui.cap.textContent = st.p + ' + ' + (st.pay - st.p) + ' = ' + st.pay + '. The change checks.';
    const many = st.key === 'fewest' && J.coins.length > 1;
    if (many) ui.cap.textContent = 'That works with ' + J.coins.length + ' coins. One 5-coin is just one.';
    if (st.teach) { ui.q.textContent = 'Why it works.'; ui.coach.textContent = st.reveal; }
    else { ui.q.textContent = many ? 'It works. Can you do it with fewer coins?' : J.replayed ? 'Now you have seen it.' : st.note ? 'Now you have seen it.' : 'Yes, you made it.'; ui.coach.textContent = st.say; }
    show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1; kidAnim(ui.coach, 'k-pop');
    if (J.step < STEP_COUNT) { show(ui.next, true); }
    if (st.teach) { ui.act.textContent = 'Start over'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true); }
    else { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
  }
  const stg = $('stage'); stg.hidden = false;
  if (J.screen === 'ask' && J.step > 0) {
    const r = svg.getBoundingClientRect(), mh = Math.min(r.height, r.width * 250 / 320);
    const key2 = 'h' + J.step;
    if (hideByStep[key2] === undefined) hideByStep[key2] = mh < 125 + (getComputedStyle($('bench')).display === 'grid' ? 0 : RETRY_MARGIN);
    if (hideByStep[key2] || mh < 125) stg.hidden = true;
  }
  sizeText();
  const key = J.step + J.screen;
  if (key !== lastKey && started && !measuring) focus.focus({ preventScroll: true });
  lastKey = key;
}
let started = false, measuring = false;
function dispatch(a) { J = reduceJourney(J, a); started = true; render(); }
ui.act.addEventListener('click', () => { if (ui.act.hidden) return; dispatch({ type: ui.act.dataset.do }); });
ui.drawer.querySelectorAll('.coin').forEach((b) => b.addEventListener('click', () => dispatch({ type: 'add', v: Number(b.dataset.v) })));
ui.next.addEventListener('click', () => {
  if (ui.next.hidden) return; // the gate lives in the handler, not the styling
  dispatch({ type: 'next' });
});
ui.back.addEventListener('click', () => dispatch({ type: 'back' }));
svg.addEventListener('click', (ev) => {
  const st = steps[J.step - 1]; if (!st || J.screen !== 'ask') return;
  const t = ev.target;
  /* the whole tray is the target, not just its outline: a child told to tap the tray taps anywhere on it */
  if (st.make && t.closest && (t.closest('.m-trayg') || t.classList.contains('m-coin'))) dispatch({ type: 'remove' });
  else if (st.note && t.closest && t.closest('.m-note')) dispatch({ type: 'checkNote' });
});
/* the coin drawer is pinned: the words block reserves the height of its tallest copy,
   so the coins never move under a child's thumb from one question to the next */
function measureWords() {
  const w = $('words'); if (!w) return;
  const keepJ = J, keepStarted = started, keepKey = lastKey;
  w.style.minHeight = '0px';
  measuring = true;
  let max = 0;
  /* only the screens that show the coin drawer decide its y: the make steps' questions,
     including the long "too many" repair line */
  const OVER = 'That makes 13, more than the 10 note. Tap the coin in the tray to put it back.';
  for (let s = 1; s <= STEP_COUNT; s++) {
    if (!steps[s - 1].make) continue;
    for (const coins of [[], [1]]) for (const note of ['', OVER]) {
      const p0 = steps[s - 1].p;
      J = { step: s, screen: 'ask', coins, total: p0 + coins.length, last: coins.length ? { from: p0, to: p0 + coins.length } : null, note, replayed: false };
      render();
      max = Math.max(max, w.getBoundingClientRect().height);
    }
  }
  measuring = false;
  J = keepJ; started = keepStarted; lastKey = keepKey;
  w.style.minHeight = Math.ceil(max) + 'px';
  render();
}
render();
measureWords();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measureWords());

note.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && note.getAttribute('role') === 'button') { e.preventDefault(); e.stopPropagation(); dispatch({ type: 'checkNote' }); }
});
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.tagName === 'BUTTON' || t.isContentEditable)) return;
  if (e.key === 'ArrowRight') { if (!ui.next.hidden) { e.preventDefault(); ui.next.click(); } }
  else if (J.step > 0) { e.preventDefault(); ui.back.click(); }
});
addEventListener('resize', () => { for (const k in hideByStep) delete hideByStep[k]; render(); measureWords(); });
export {};
