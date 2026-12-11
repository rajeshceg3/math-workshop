import { steps, copy } from './learning.js';
import { createScene } from './scene.js';
import { makeJourney } from './journey.js';

const { STEP_COUNT, dealChoices, createJourney, reduceJourney } = makeJourney(steps);
dealChoices();
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
let J = createJourney();

/* theme: light first, dark only by the toggle, remembered */
const tbtn = $('theme-toggle');
function setTheme(d, save) {
  root.dataset.theme = d ? 'dark' : 'light'; tbtn.setAttribute('aria-pressed', String(d));
  const l = d ? 'Switch to light' : 'Switch to dark'; tbtn.setAttribute('aria-label', l); tbtn.title = l; tbtn.textContent = d ? '☀' : '☾';
  if (save) { try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch (e) {} }
}
setTheme(root.dataset.theme === 'dark', false);
tbtn.addEventListener('click', () => setTheme(root.dataset.theme !== 'dark', true));

/* the scene card: viewBox is 320 wide and at least 280 tall; spare height is shared evenly above and below */
const svg = $('machine');
svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
const scene = createScene(svg);
/* the art fills its stage at every width: the viewBox is the drawing's own box,
   so the scene is never a small band floating in spare height, and never wider than the stage */
function fit() {
  const r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
  const st = document.getElementById('stage').getBoundingClientRect();
  const capH = (document.getElementById('cap').offsetHeight || 0);
  const frameH = Math.max(90, st.height - capH);
  const vh = Math.max(90, Math.min(900, 320 * frameH / st.width));
  svg.setAttribute('viewBox', '0 0 320 ' + vh.toFixed(1));
  scene.layout(vh, st.width / 320);
  draw(lastFrame, true);
}
let lastFrame = copy.coverFrame;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
function draw(f, instant) { lastFrame = f; svg.classList.toggle('instant', !!instant || REDUCE.matches); scene.draw(f); }
REDUCE.addEventListener('change', () => draw(lastFrame, true));
new ResizeObserver(fit).observe(svg);

/* the trail is one control: current topic plus a list of all topics, 44px rows */
const mq = matchMedia('(orientation: landscape) and (max-height: 520px)');
function placeTrail() { const t = $('trail'), b = $('back'), hd = document.querySelector('header'); if (mq.matches) { hd.insertBefore(t, tbtn); hd.insertBefore(b, hd.firstChild); } else { $('panel').insertBefore(t, $('words')); $('bar').insertBefore(b, $('bar').firstChild); }
  const cap = $('cap'); if (mq.matches) $('panel').insertBefore(cap, $('bar')); else $('stage').append(cap); }
mq.addEventListener('change', placeTrail); placeTrail();
const ui = { q: $('q'), coach: $('coach'), chips: $('chips'), act: $('act'), next: $('next'), back: $('back'), cap: $('cap'), trail: $('trail'), topic: $('topic'), topics: $('topics') };
const show = (e, on) => { e.hidden = !on; };
function setTopics(open) { ui.topics.hidden = !open; ui.topic.setAttribute('aria-expanded', String(open)); }
function renderTrail() {
  const st = steps[J.step - 1];
  ui.topic.textContent = `${st ? st.name : ''} · ${J.step} of ${steps.length} ▾`;
  ui.topics.textContent = '';
  steps.forEach((s, i) => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.textContent = `${i + 1}. ${s.name}`;
    if (i + 1 === J.step) b.setAttribute('aria-current', 'step');
    b.addEventListener('click', () => { setTopics(false); dispatch({ type: 'goto', step: i + 1 }); });
    li.append(b); ui.topics.append(li);
  });
}
ui.topic.addEventListener('click', () => setTopics(ui.topics.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ui.topics.hidden) { setTopics(false); ui.topic.focus(); } });
function chips(st, onPick) {
  ui.chips.textContent = '';
  st.choices.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c; b.addEventListener('click', () => onPick(i)); ui.chips.append(b); });
}
let lastKey = '', started = false;
function render() {
  const st = steps[J.step - 1];
  document.body.dataset.screen = J.step === 0 ? 'cover' : J.screen;
  setTopics(false);
  show(ui.trail, J.step > 0); if (J.step > 0) renderTrail();
  show(ui.back, J.step > 0);
  show(ui.chips, false); show(ui.act, false); show(ui.next, false); show(ui.coach, false); show(ui.q, true);
  ui.act.classList.remove('secondary');
  let focus = ui.q;
  const noBanner = (f) => ({ ...f, read: '' });
  if (J.step === 0) {
    draw(copy.coverFrame, true); ui.cap.textContent = '';
    ui.q.textContent = copy.welcome;
    ui.act.textContent = copy.start; show(ui.act, true); ui.act.dataset.do = 'start';
  } else {
    const last = st.frames[st.frames.length - 1];
    const f = st.frames[Math.min(J.frame, st.frames.length - 1)];
    if (J.screen === 'ask') {
      /* the question state shows the setup, never the conclusion: the sign reads where the marker is */
      draw({ ...st.frames[0], read: 'On ' + st.frames[0].at }, true); ui.cap.textContent = '';
      ui.q.textContent = st.q;
      if (st.teach) { ui.act.textContent = st.act; ui.act.dataset.do = 'teach'; show(ui.act, true); }
      else { chips(st, (i) => dispatch({ type: 'guess', choice: i })); show(ui.chips, true); }
    } else if (J.screen === 'watch') {
      draw(f, false); ui.cap.textContent = f.cap;
      ui.q.textContent = copy.watchTitle;
      const isLast = J.frame === st.frames.length - 1;
      ui.act.textContent = isLast ? st.done : st.act; ui.act.dataset.do = isLast ? 'seen' : 'advance'; show(ui.act, true); focus = ui.act;
    } else if (J.screen === 'retry') {
      draw(last, true); ui.cap.textContent = last.cap;
      ui.q.textContent = copy.retryTitle;
      ui.coach.textContent = st.why[J.guess]; show(ui.coach, true);
      chips(st, (i) => dispatch({ type: 'pick', choice: i })); show(ui.chips, true);
    } else if (J.screen === 'result') {
      draw(last, true); ui.cap.textContent = last.cap;
      if (st.teach) { ui.q.textContent = copy.teachTitle; ui.coach.textContent = st.reveal; }
      else {
        ui.q.textContent = J.settled ? copy.settledTitle : (J.guess === st.answer && !J.replayed ? copy.rightTitle : copy.seenTitle);
        ui.coach.textContent = st.why[st.answer];
      }
      show(ui.coach, true); focus = ui.coach; ui.coach.tabIndex = -1;
      if (J.step < STEP_COUNT - 1) { ui.next.textContent = 'Next →'; ui.next.dataset.do = 'next'; show(ui.next, true); }
      else { ui.next.textContent = copy.finishLabel; ui.next.dataset.do = 'finish'; show(ui.next, true); }
      if (!st.teach) { ui.act.textContent = 'Show it again'; ui.act.dataset.do = 'replay'; ui.act.classList.add('secondary'); show(ui.act, true); }
    } else { // finish
      draw(noBanner(copy.finishFrame || last), true); ui.cap.textContent = '';
      ui.q.textContent = copy.doneTitle; ui.coach.textContent = copy.doneLine; show(ui.coach, true);
      ui.next.textContent = copy.primaryDone; ui.next.dataset.do = 'practice'; show(ui.next, true);
      ui.act.textContent = 'Start again'; ui.act.dataset.do = 'reset'; ui.act.classList.add('secondary'); show(ui.act, true);
    }
  }
  const key = J.step + J.screen + J.frame;
  if (key !== lastKey && started) focus.focus({ preventScroll: true });
  lastKey = key;
}
function dispatch(a) { J = reduceJourney(J, a); started = true; render(); }
ui.act.addEventListener('click', () => dispatch({ type: ui.act.dataset.do }));
ui.next.addEventListener('click', () => { const d = ui.next.dataset.do; if (d === 'practice') { setTopics(true); ui.topics.querySelector('button').focus(); } else dispatch({ type: d }); });
ui.back.addEventListener('click', () => dispatch({ type: 'back' }));
addEventListener('keydown', (e) => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') { const d = ui.next.hidden ? (ui.act.hidden || ui.act.classList.contains('secondary') ? null : ui.act.dataset.do) : ui.next.dataset.do; if (d && d !== 'practice') dispatch({ type: d }); }
  if (e.key === 'ArrowLeft' && !ui.back.hidden) dispatch({ type: 'back' });
});
render(); fit();
window.__app = { dispatch: (a) => dispatch(a), state: () => ({ ...J }), steps: steps.length };
export {};
