/* The Exchange Workshop — regrouping, why-chain steps. Vanilla JS, no deps. */
"use strict";

/* ---------- tiny helpers ---------- */
const $ = s => document.querySelector(s);
const SVGNS = "http://www.w3.org/2000/svg";
function mk(tag, attrs, parent){
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const params = new URLSearchParams(location.search);

/* ---------- sound (synthesized, starts after first tap, mute remembered) ---------- */
const Sound = (() => {
  let ctx = null, muted = localStorage.getItem("ew-mute") !== "0";
  function ac(){ if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
  function blip(freq, dur, type, gain, slide){
    if (muted) return;
    try {
      const a = ac(), o = a.createOscillator(), g = a.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + dur);
      g.gain.setValueAtTime(gain || .12, a.currentTime);
      g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + dur);
      o.connect(g); g.connect(a.destination);
      o.start(); o.stop(a.currentTime + dur);
    } catch(e){}
  }
  return {
    tick:  () => blip(1150, .07, "triangle", .07),
    thump: () => { blip(95, .22, "sine", .25, 55); blip(320, .08, "square", .05); },
    pop:   () => blip(520, .12, "sine", .14, 880),
    nope:  () => blip(220, .25, "sine", .1, 150),
    chime: () => { blip(660, .35, "sine", .1); setTimeout(() => blip(880, .4, "sine", .1), 120); setTimeout(() => blip(1320, .5, "sine", .07), 260); },
    get muted(){ return muted; },
    toggle(){ muted = !muted; localStorage.setItem("ew-mute", muted ? "1" : "0"); return muted; }
  };
})();

/* ---------- mute control (Blueprint shell pattern) ---------- */
const MUTE_BTN = document.querySelector("#mute");
function paintMute(){ MUTE_BTN.classList.toggle("off", Sound.muted); MUTE_BTN.setAttribute("aria-pressed", String(Sound.muted)); MUTE_BTN.setAttribute("aria-label", Sound.muted ? "Sound is off, tap to unmute" : "Sound is on, tap to mute"); }
MUTE_BTN.addEventListener("click", () => { Sound.toggle(); paintMute(); if (!Sound.muted) Sound.tick(); });
paintMute();

/* ---------- theme ---------- */
const Theme = (() => {
  /* light (paper) by default; only a URL choice or a saved choice turns dark on */
  const apply = () => {
    let saved = "";
    try { saved = localStorage.getItem("ew-theme") || ""; } catch (e) {}
    document.documentElement.dataset.theme = params.get("mode") || saved || "paper";
  };
  apply();
  return {};
})();

/* ---------- scene geometry: desktop and phone are laid out separately ---------- */
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const BASE = {
  slot0: { x: 836, y: 496 }, sdx: 62, sdy: 56,
  overflow: [ {x:1128,y:640},{x:1064,y:644},{x:1148,y:588},{x:1096,y:596},{x:1032,y:644} ],
  rack0: { x: 96, y: 118 }, rdx: 104, rdy: 84,
  hopper: { x: 600, y: 128 },
  rollExit: { x: 468, y: 306 },
  crate: { x: 590, y: 560 }
};
const LAYOUTS = {
  wide: {
    viewBox: "0 0 1200 700", beadR: 16, hitPad: 15, rollS: 1,
    labels: { tray: { x: 974, y: 652 }, rack: { x: 210, y: 364 } },
    overflow: [ {x:1128,y:640},{x:1064,y:644},{x:1148,y:588},{x:1096,y:596},{x:1032,y:644} ],
    transforms: { lamp: "", rack: "", machine: "", bench: "", tray: "", crate: "" },
    maps: {
      rack:  p => p,
      machine: p => p,
      tray:  p => p,
      crate: p => p
    },
    scatter: [[140,540],[250,505],[360,560],[480,520],[600,560],[720,525],[200,615],[340,640],[520,630],[680,620],[430,590],[580,505],[290,570],[760,585]]
  },
  tall: {
    viewBox: "0 60 760 620", beadR: 24, hitPad: 22, rollS: 1.15,
    labels: { tray: { x: 974, y: 445 }, rack: { x: 210, y: 364 } },
    overflow: [ {x:724,y:505},{x:748,y:545},{x:720,y:585},{x:750,y:625},{x:726,y:655} ],
    transforms: {
      lamp:    "translate(-220,10)",
      rack:    "translate(-14,24) scale(1.12)",
      machine: "translate(-128,-53) scale(1.12)",
      bench:   "translate(10,205) scale(.68)",
      tray:    "translate(-576,-40) scale(1.15)",
      crate:   "translate(-316,138) scale(.8)"
    },
    maps: {
      rack:    p => ({ x: p.x * 1.12 - 14,  y: p.y * 1.12 + 24 }),
      machine: p => ({ x: p.x * 1.12 - 128, y: p.y * 1.12 - 53 }),
      tray:    p => ({ x: p.x * 1.15 - 576, y: p.y * 1.15 - 40 }),
      crate:   p => ({ x: p.x * .8 - 316,   y: p.y * .8 + 138 })
    },
    // staggered rows 118 units apart: two 23px-radius hit areas never overlap at 320 wide (scale .389)
    scatter: [[80,396],[198,396],[316,396],[434,396],[552,396],[670,396],[139,498],[257,498],[375,498],[493,498],[611,498],[139,600],[375,600],[611,600]]
  }
};
let L = null;
function pickLayout(){ return window.matchMedia("(min-width:900px)").matches ? LAYOUTS.wide : LAYOUTS.tall; }
/* at every width SVG text is drawn at on-screen scale: keep every numeral and label at 14px or more */
/* bead hit area: at least 23px radius (46px across) at on-screen scale, never under the old unit size */
function stageScale(){
  const st = $("#stage"), vb = st.getAttribute("viewBox").split(" ").map(Number);
  const r = st.getBoundingClientRect();
  return Math.min(r.width / vb[2], r.height / vb[3]) || 1;
}
function hitRadius(){ return Math.max(L.beadR + L.hitPad, 23 / stageScale()); }
function updateHits(){
  const hr = hitRadius(); document.querySelectorAll(".bead .hit").forEach(c => c.setAttribute("r", hr));
  /* roll hit rect: at least 46x46 CSS px on screen (inner group is scaled by rollS, then the stage scale) */
  const k = stageScale() * (L.rollS || 1), hw = Math.max(44, 23 / k), hh = Math.max(22, 23 / k);
  document.querySelectorAll(".roll .rollhit").forEach(r => { r.setAttribute("x", -hw); r.setAttribute("width", 2 * hw); r.setAttribute("y", -hh); r.setAttribute("height", 2 * hh); });
}
function syncMinText(){
  const st = $("#stage"), vb = st.getAttribute("viewBox").split(" ").map(Number);
  const r = st.getBoundingClientRect();
  const s = Math.min(r.width / vb[2], r.height / vb[3]);
  const phone = s > 0;
  document.documentElement.style.setProperty("--fs14", phone ? (14.6 / s).toFixed(1) + "px" : "0px");
  if (L) updateHits();
}
function applyLayout(){
  L = pickLayout();
  $("#stage").setAttribute("viewBox", L.viewBox);
  syncMinText();
  for (const id in L.transforms) $("#" + id).setAttribute("transform", L.transforms[id] || "");
  const tl = $("#tray-label"), rl = $("#rack-label");
  tl.setAttribute("x", L.labels.tray.x); tl.setAttribute("y", L.labels.tray.y);
  rl.setAttribute("x", L.labels.rack.x); rl.setAttribute("y", L.labels.rack.y);
  // ones-tray slots live inside #tray, so they are drawn in base coordinates
  const slots = $("#slots"); slots.innerHTML = "";
  for (let i = 0; i < 10; i++){
    mk("circle", { class: "slotcircle", cx: BASE.slot0.x + (i % 5) * BASE.sdx, cy: BASE.slot0.y + Math.floor(i / 5) * BASE.sdy, r: 20 }, slots);
  }
}
const slotPos = i => i < 10
  ? L.maps.tray({ x: BASE.slot0.x + (i % 5) * BASE.sdx, y: BASE.slot0.y + Math.floor(i / 5) * BASE.sdy })
  : L.overflow[(i - 10) % L.overflow.length];
const pegPos = i => L.maps.rack({ x: BASE.rack0.x + (i % 3) * BASE.rdx, y: BASE.rack0.y + Math.floor(i / 3) * BASE.rdy });
const hopper = () => L.maps.machine(BASE.hopper);
const rollExit = () => L.maps.machine(BASE.rollExit);
const cratePos = () => L.maps.crate(BASE.crate);

/* count-step scatter: staggered grid whose spacing is the real on-screen hit diameter, so no two hit areas overlap */
function scatterPoints(n){
  const hr = hitRadius(), D = 2 * hr + 3, dy = D * 0.866;
  const wide = L === LAYOUTS.wide;
  const rg = wide ? { x0: 140, x1: 780, y0: 500, y1: 650 } : { x0: 70, x1: 690, y0: 398, y1: 625 };
  const pts = [];
  for (let r = 0, y = rg.y0; y <= rg.y1 + 0.1; r++, y += dy){
    const off = (r % 2) * D / 2;
    for (let x = rg.x0 + off; x <= rg.x1 + 0.1; x += D) pts.push([Math.round(x), Math.round(y)]);
  }
  if (pts.length < n) return L.scatter;           // very short stage: keep the hand-placed set
  const out = [];
  for (let i = 0; i < n; i++) out.push(pts[Math.floor(i * pts.length / n)]);
  return out;
}
/* ---------- scene state ---------- */
const beadsG = $("#beads"), rollsG = $("#rolls"), fxG = $("#fx"), tagsG = $("#tags");
let beads = [];   // {el, x, y, counted}
let rolls = [];   // {el, x, y}
let busy = false; // animation in flight

function makeBead(x, y){
  const g = mk("g", { class: "bead", transform: `translate(${x},${y})` }, beadsG);
  mk("circle", { class: "pulse-ring", r: L.beadR + 8 }, g);
  mk("circle", { class: "hit", r: hitRadius(), fill: "rgba(0,0,0,0)", stroke: "none" }, g);   // hit area: never under 44px across on screen
  mk("circle", { class: "face", r: L.beadR, fill: "url(#beadG)" }, g);
  const b = { el: g, x, y, counted: false, tagEl: null };
  return b;
}
function makeRoll(x, y){
  const g = mk("g", { class: "roll", transform: `translate(${x},${y})` }, rollsG);
  setTimeout(() => L && updateHits(), 0);
  const inner = mk("g", { transform: `scale(${L.rollS || 1})` }, g);
  mk("circle", { class: "pulse-ring", r: 34 }, inner);
  mk("rect", { class: "rollhit", x: -44, y: -22, width: 88, height: 44, fill: "rgba(0,0,0,0)" }, inner);  // hit area, grown to 44x44 CSS px in updateHits
  mk("rect", { class: "rollbody", x: -38, y: -15, width: 76, height: 30, rx: 15, fill: "url(#kraftG)" }, inner);
  mk("line", { x1: -12, y1: -15, x2: -12, y2: 15, class: "inkline thin", style: "stroke:var(--twine)" }, inner);
  mk("line", { x1: 12, y1: -15, x2: 12, y2: 15, class: "inkline thin", style: "stroke:var(--twine)" }, inner);
  const t = mk("text", { class: "rolldot rollten", "text-anchor": "middle", y: 7 }, inner);
  t.textContent = "10";
  return { el: g, x, y };
}
function setPos(item, x, y){
  item.x = x; item.y = y;
  item.el.setAttribute("transform", `translate(${x},${y})`);
}
function fly(item, tx, ty, dur, arc){
  if (REDUCED){ setPos(item, tx, ty); return Promise.resolve(); }
  const { x: x1, y: y1 } = item;
  const mx = (x1 + tx) / 2, my = Math.min(y1, ty) - (arc || 90);
  return item.el.animate([
    { transform: `translate(${x1}px,${y1}px) scale(1,1)` },
    { transform: `translate(${mx}px,${my}px) scale(1.12,1.12)`, offset: .55 },
    { transform: `translate(${tx}px,${ty}px) scale(1.08,.9)`, offset: .88 },
    { transform: `translate(${tx}px,${ty}px) scale(1,1)` }
  ], { duration: dur || 450, easing: "cubic-bezier(.3,.8,.35,1)", fill: "forwards" }).finished
    .then(() => setPos(item, tx, ty));
}
function clearScene(){
  beads = []; rolls = [];
  beadsG.innerHTML = ""; rollsG.innerHTML = ""; fxG.innerHTML = ""; tagsG.innerHTML = "";
  $("#crate-beads").innerHTML = "";
  $("#crate").classList.add("hidden");
  $("#spillmat").classList.add("hidden");
  $("#tray").classList.remove("full");
  $("#rack-label").classList.remove("on");
  $("#tray-label").classList.remove("on");
  $("#card").classList.add("hidden");
  $("#bignumber").classList.add("hidden");
  document.querySelectorAll(".pulsing").forEach(e => e.classList.remove("pulsing"));
}
function refill(nLoose, nRolls){
  for (let i = 0; i < nLoose; i++){ const p = slotPos(i); beads.push(makeBead(p.x, p.y)); }
  for (let i = 0; i < nRolls; i++){ const p = pegPos(i); rolls.push(makeRoll(p.x, p.y)); }
}
function sparkle(x, y, n){
  if (REDUCED) return;
  for (let i = 0; i < (n || 7); i++){
    const a = (i / (n || 7)) * Math.PI * 2, L = 26 + Math.random() * 22;
    const l = mk("line", { class: "particle spark", x1: x, y1: y, x2: x + Math.cos(a) * 8, y2: y + Math.sin(a) * 8 }, fxG);
    l.animate([
      { transform: "translate(0,0)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * L}px,${Math.sin(a) * L}px)`, opacity: 0 }
    ], { duration: 500 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" })
      .finished.then(() => l.remove());
  }
}

/* pack 10 loose beads into one roll; returns promise */
async function packTen(){
  if (busy || beads.length < 10) return false;
  busy = true;
  const HOP = hopper(), EXIT = rollExit();
  const ten = beads.slice(0, 10);
  for (let i = 0; i < 10; i++){
    Sound.tick();
    fly(ten[i], HOP.x, HOP.y, 260, 40);
    await wait(90);
  }
  await wait(260);
  ten.forEach(b => b.el.remove());
  beads = beads.slice(10);
  // stamp
  Sound.thump();
  if (!REDUCED){
    $("#crankwheel").animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      { duration: 900, easing: "cubic-bezier(.3,.7,.4,1)" });
    await $("#stamp").animate([
      { transform: "translateY(0)" }, { transform: "translateY(58px)", offset: .35 }, { transform: "translateY(0)" }
    ], { duration: 480, easing: "cubic-bezier(.3,.7,.4,1)" }).finished;
  }
  sparkle(600, 320, 9);
  Sound.pop();
  // roll out to rack
  const r = makeRoll(EXIT.x, EXIT.y);
  const p = pegPos(rolls.length);
  rolls.push(r);
  await fly(r, p.x, p.y, 650, 130);
  // remaining loose beads re-slot
  beads.forEach((b, i) => { const q = slotPos(i); if (q.x !== b.x || q.y !== b.y) fly(b, q.x, q.y, 380, 30); });
  $("#tray").classList.toggle("full", beads.length >= 10);
  busy = false;
  return true;
}
/* unpack one roll into 10 loose beads */
async function unpackRoll(){
  if (busy || rolls.length < 1 || beads.length + 10 > 19) return false;
  busy = true;
  const HOP = hopper();
  const r = rolls.pop();
  Sound.tick();
  await fly(r, HOP.x, HOP.y, 500, 60);
  r.el.remove();
  Sound.thump();
  sparkle(HOP.x, HOP.y + 30, 10);
  const start = beads.length;
  for (let i = 0; i < 10; i++){
    const p = slotPos(start + i);
    const b = makeBead(HOP.x, HOP.y + 20);
    beads.push(b);
    Sound.tick();
    fly(b, p.x, p.y, 420, 110);
    await wait(70);
  }
  await wait(380);
  busy = false;
  return true;
}

/* ---------- copy ---------- */
const LINE = $("#line"), CUE = $("#cue"), NEXT = $("#btn-next");
let sayTimer = null;
function say(line, cue){
  clearTimeout(sayTimer);
  LINE.style.opacity = 0;
  sayTimer = setTimeout(() => { LINE.textContent = line; LINE.style.opacity = 1; }, 140);
  CUE.textContent = cue || ""; CUE.classList.remove("gone");
}
function cueOnly(t){ CUE.textContent = t; CUE.classList.remove("gone"); }
function lockNext(){ NEXT.classList.add("locked"); NEXT.classList.remove("pulse"); }
function unlockNext(){ NEXT.classList.remove("locked"); NEXT.classList.add("pulse"); CUE.classList.add("gone"); }
function showTokens(list, onPick){
  const box = $("#tokens"); box.innerHTML = ""; box.classList.remove("hidden");
  list.forEach(t => {
    const b = document.createElement("button");
    b.className = "token"; b.textContent = t.label;
    b.onclick = () => onPick(t, b);
    box.appendChild(b);
  });
}
function hideTokens(){ $("#tokens").classList.add("hidden"); $("#tokens").innerHTML = ""; }
function pulse(el){ el.classList.add("pulsing"); }
function unpulseAll(){ document.querySelectorAll(".pulsing").forEach(e => e.classList.remove("pulsing")); }
function showCard(html){ const c = $("#card"); c.innerHTML = html; c.classList.remove("hidden"); }
function bigNumber(n, litIdx){
  const b = $("#bignumber"); b.innerHTML = "";
  String(n).split("").forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = "d" + (i === litIdx ? " lit" : ""); s.textContent = ch;
    b.appendChild(s);
  });
  b.classList.remove("hidden");
}
let idleTimer = null;
function armIdle(ms, fn){ clearTimeout(idleTimer); idleTimer = setTimeout(fn, ms); }
function clearIdle(){ clearTimeout(idleTimer); }

/* bead tap handler slot — steps install their own */
let beadTap = null, rollTap = null, machineTap = null;
beadsG.addEventListener("click", e => {
  const g = e.target.closest(".bead"); if (!g || busy) return;
  /* hit ownership: the bead whose centre is nearest the tap owns it, so widened areas never steal a neighbour's tap */
  let b = beads.find(x => x.el === g);
  const st = $("#stage"), m = st.getScreenCTM();
  if (m && e.clientX !== undefined && beads.length > 1){
    const pt = st.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse()); let best = Infinity;
    for (const x of beads){ const d = (x.x - q.x) ** 2 + (x.y - q.y) ** 2; if (d < best){ best = d; b = x; } }
  }
  if (b && beadTap) beadTap(b);
});
rollsG.addEventListener("click", e => {
  const g = e.target.closest(".roll"); if (!g || busy) return;
  const r = rolls.find(x => x.el === g); if (r && rollTap) rollTap(r);
});
$("#machine").addEventListener("click", () => { if (!busy && machineTap) machineTap(); });
document.addEventListener("pointerdown", () => clearIdle(), { capture: true });

/* ---------- steps ---------- */
let step = 0;

const steps = [
  /* 0 — spill: count one by one (felt tedium) */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      say("A bead jar tipped over on the bench.", "Tap each bead to count it. Don't lose your place!");
      $("#spillmat").classList.toggle("hidden", L === LAYOUTS.wide);   // phone: beads spill onto a cloth laid over the bench
      const scatter = scatterPoints(14);
      scatter.forEach(([x, y]) => beads.push(makeBead(x, y)));
      if (beads[0]) pulse(beads[0].el);
      let counted = 0;
      beadTap = b => {
        if (b.counted) return;
        b.counted = true; counted++;
        b.el.classList.remove("pulsing");
        Sound.tick();
        if (!REDUCED) b.el.animate([{ transform: `translate(${b.x}px,${b.y}px) scale(1)` },
                      { transform: `translate(${b.x}px,${b.y - 18}px) scale(1.15)` },
                      { transform: `translate(${b.x}px,${b.y}px) scale(1)` }],
                     { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)" });
        const t = mk("text", { class: "tag", x: b.x + 14, y: b.y - 20 }, tagsG);
        t.textContent = counted;
        if (counted === beads.length){
          beadTap = null;
          say(`Fourteen. Slow work, and one slip means starting over.`, "");
          unlockNext();
        } else {
          const nxt = beads.find(o => !o.counted);
          if (nxt) pulse(nxt.el);
        }
      };
      this.auto = async () => { for (const b of beads.slice()){ beadTap && beadTap(b); await wait(40); } };
    } },
  /* 1 — question alone */
  { enter(){
      hideTokens(); lockNext();
      showOverlay("There must be a quicker way to count a pile of beads.<br>What would you invent?", null, "");
      unlockNext();
    } },
  /* 2 — the packer */
  { async enter(){
      hideOverlay(); clearScene(); hideTokens(); lockNext();
      refill(14, 0);
      $("#tray").classList.add("full");
      say("This workshop has a packer. It ties 10 loose beads into one roll.", "Tap the packer.");
      pulse($("#machine"));
      machineTap = async () => {
        machineTap = null; unpulseAll();
        await packTen();
        sparkle(rolls[0].x, rolls[0].y, 8);
        say("One roll. But peek inside: it still holds ten beads.", "");
        bigNumber(10, -1);
        unlockNext();
      };
      this.auto = async () => { if (machineTap) await machineTap(); };
    } },
  /* 3 — naming: tens and ones, what 12 means */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      refill(2, 1);
      say("A roll is a ten. Loose beads are ones.", "");
      $("#rack-label").classList.add("on");
      $("#tray-label").classList.add("on");
      bigNumber(12, -1);
      await wait(900);
      bigNumber(12, 0); sparkle(rolls[0].x, rolls[0].y, 5); Sound.tick();
      await wait(900);
      bigNumber(12, 1); sparkle(beads[0].x, beads[0].y, 5); Sound.tick();
      await wait(700);
      say("1 roll and 2 loose ones. That is exactly what '12' says.", "");
      unlockNext();
    } },
  /* 4 — why exchange: 8 + 5 overflow, carry */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      say("An order slip: 8 beads, then 5 more.", "Watch them land in the ones tray.");
      refill(0, 0);
      for (let i = 0; i < 13; i++){
        const p = slotPos(i);
        const b = makeBead(p.x, 120);
        beads.push(b); Sound.tick();
        fly(b, p.x, p.y, 420, 60);
        await wait(70);
      }
      $("#tray").classList.add("full");
      await wait(350);
      say("13 loose ones. The tray only holds 10. Time for the packer.", "Tap the packer.");
      pulse($("#machine"));
      machineTap = async () => {
        machineTap = null; unpulseAll();
        await packTen();
        say("The ones made their own ten. 8 + 5 = 13.", "");
        showCard('<span class="carry">1</span><br>  8<br>+ 5<br><span class="rule"></span><br>13');
        bigNumber(13, -1);
        unlockNext();
      };
      this.auto = async () => { await wait(1600); if (machineTap) await machineTap(); };
    } },
  /* 5 — carried roll is not extra (misconception) + 27 + 15 */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      refill(7, 2);
      say("The carried roll is not a bonus bead. It is the same ten, packed.", "Now a bigger order: 27 and 15. Tap the packer when the ones reach ten.");
      showCard('27<br>+15<br><span class="rule"></span>');
      for (let i = 0; i < 5; i++){
        const p = slotPos(7 + i);
        const b = makeBead(p.x, 120);
        beads.push(b); Sound.tick(); fly(b, p.x, p.y, 420, 60);
        await wait(70);
      }
      const rp = L.maps.rack({ x: BASE.rack0.x + 300, y: 60 });
      const r = makeRoll(rp.x, rp.y);
      rolls.push(r);
      await fly(r, pegPos(2).x, pegPos(2).y, 550, 80);
      $("#tray").classList.add("full");
      pulse($("#machine"));
      machineTap = async () => {
        machineTap = null; unpulseAll();
        await packTen();
        say("27 + 15 = 42. The new ten rode over to the tens rack.", "");
        showCard('<span class="carry">1</span><br>27<br>+15<br><span class="rule"></span><br>42');
        bigNumber(42, -1);
        unlockNext();
      };
      this.auto = async () => { await wait(1400); if (machineTap) await machineTap(); };
    } },
  /* 6 — why unpack: 32 − 5, borrow */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      refill(2, 3);
      say("New slip: hand over 5 beads from 32.", "Tap loose beads to drop them in the crate.");
      const crate = $("#crate");
      crate.classList.remove("hidden");
      $("#crate-label").textContent = "needs 5";
      let given = 0;
      const give = async b => {
        if (beadTap !== give) return;
        beadTap = null;                 // one flight at a time
        beads.splice(beads.indexOf(b), 1);
        given++;
        Sound.tick();
        const cx = cratePos().x - 40 + given * 22;
        await fly(b, cx, cratePos().y, 400, 70);
        b.el.remove();
        mk("circle", { r: 12, cx: BASE.crate.x - 40 + given * 22, cy: BASE.crate.y, fill: "url(#beadG)", stroke: "var(--ink)", "stroke-width": 2 }, $("#crate-beads"));
        $("#crate-label").textContent = `needs ${5 - given}`;
        beads.forEach((x, i) => { const q = slotPos(i); fly(x, q.x, q.y, 300, 20); });
        if (given === 5){
          $("#crate-label").textContent = "thank you!";
          Sound.chime();
          await wait(500);
          crate.classList.add("hidden");
          say("One ten unpacked into ones. 32 − 5 = 27.", "");
          bigNumber(27, -1);
          unlockNext();
        } else if (beads.length === 0){
          say("The tray is empty, but the order still needs beads.", "Tap a roll. The packer also unpacks.");
          pulse(rollsG);
          rollTap = async () => {
            rollTap = null; unpulseAll();
            await unpackRoll();
            cueOnly("Now tap loose beads for the crate.");
            beadTap = give;             // resume giving
          };
        } else {
          beadTap = give;               // re-arm for the next bead
        }
      };
      beadTap = give;
      this.auto = async mode => {
        if (beadTap) await beadTap(beads[0]);
        if (beadTap) await beadTap(beads[0]);
        if (mode === "2" && rollTap){
          await rollTap(rolls[rolls.length - 1]);
          await wait(300);
          while (beadTap && given < 5) await beadTap(beads[0]);
        }
      };
    } },
  /* 7 — boundary: 40 and the honest zero */
  { async enter(){
      clearScene(); hideTokens(); lockNext();
      refill(0, 4);
      say("Forty: four rolls, and not one loose bead.", "");
      $("#rack-label").classList.add("on");
      $("#tray-label").classList.add("on");
      bigNumber(40, -1);
      await wait(900);
      bigNumber(40, 1); Sound.tick();
      const mid = L.maps.tray({ x: BASE.slot0.x + 2 * BASE.sdx, y: BASE.slot0.y + BASE.sdy / 2 });
      sparkle(mid.x, mid.y, 6);
      say("The 0 is not nothing. It holds the ones place and says 'none loose.'", "");
      unlockNext();
    } },
  /* 8 — guess first, then solve 38 + 26 with faded guidance */
  { enter(){
      clearScene(); lockNext();
      say("Your turn. 38 + 26.", "First, a guess: will the loose ones overflow the tray?");
      showTokens([
        { label: "Yes, they overflow", ok: true },
        { label: "No, they fit", ok: false }
      ], (t, btn) => {
        hideTokens();
        if (t.ok){ Sound.chime(); }
        else { Sound.nope(); }
        runChallenge(t.ok);
      });
      async function runChallenge(guessedOk){
        clearScene();
        refill(8, 3);
        say(guessedOk ? "Sharp guess. 8 + 6 is 14, more than ten." : "Count them: 8 + 6 is 14, the tray overflows.",
            "Tap the packer when you see ten loose ones.");
        for (let i = 0; i < 6; i++){
          const p = slotPos(8 + i);
          const b = makeBead(p.x, 120);
          beads.push(b); fly(b, p.x, p.y, 400, 60);
          await wait(60);
        }
        const rp = L.maps.rack({ x: BASE.rack0.x + 300, y: 60 });
        for (let k = 0; k < 2; k++){
          const r = makeRoll(rp.x, rp.y);
          const p = pegPos(rolls.length);
          rolls.push(r);
          fly(r, p.x, p.y, 500, 80);
          await wait(180);
        }
        $("#tray").classList.add("full");
        CUE.classList.add("gone"); // guidance faded: no standing instruction
        pulse($("#machine"));
        armIdle(6000, () => { cueOnly("Stuck? The packer turns ten ones into a ten."); pulse($("#machine")); });
        machineTap = async () => {
          machineTap = null; clearIdle(); unpulseAll();
          await packTen();
          say("38 + 26 = 64. You made the ten yourself.", "");
          showCard('<span class="carry">1</span><br>38<br>+26<br><span class="rule"></span><br>64');
          bigNumber(64, -1);
          unlockNext();
        };
      }
      this.auto = async () => {
        const btn = document.querySelector("#tokens .token");
        if (btn) btn.click();
        await wait(2000);
        if (machineTap) await machineTap();
      };
    } },
  /* 9 — explain-back, question alone */
  { enter(){
      hideTokens(); lockNext();
      showOverlay("In 38 + 26, a brand-new roll appeared on the tens rack.<br>Where did it come from?", [
        { label: "The machine added a bonus bead", ok: false, note: "No beads were added. Count them, still 64." },
        { label: "Ten loose ones packed into a ten", ok: true },
        { label: "It was always hiding in the 6", ok: false, note: "The 6 stayed ones. The roll came from the overflow." }
      ], "");
    } },
  /* 10 — finale */
  { enter(){
      hideTokens(); lockNext();
      showFinale();
    } }
];

/* ---------- overlay / finale ---------- */
function showOverlay(html, tokens, note){
  const o = $("#overlay");
  o.classList.remove("hidden");
  // question-alone screens keep Next within reach above the overlay; token screens advance themselves
  document.body.classList.toggle("overlay-next", !tokens);
  $("#overlay-q").innerHTML = html;
  $("#overlay-note").textContent = note || "";
  const box = $("#overlay-tokens"); box.innerHTML = "";
  if (tokens){
    tokens.forEach(t => {
      const b = document.createElement("button");
      b.className = "token"; b.textContent = t.label;
      b.onclick = () => {
        if (t.ok){
          Sound.chime();
          b.classList.add("picked");
          $("#overlay-note").textContent = "Exactly. Nothing appears from nowhere. It is always the same beads.";
          setTimeout(() => { hideOverlay(); unlockNext(); go(10); }, 1100);
        } else {
          Sound.nope();
          b.classList.add("wrong");
          $("#overlay-note").textContent = t.note || "Try another.";
        }
      };
      box.appendChild(b);
    });
  }
}
function hideOverlay(){ $("#overlay").classList.add("hidden"); document.body.classList.remove("overlay-next"); }
function showFinale(){
  const o = $("#overlay");
  o.classList.remove("hidden");
  // the swap, replayed as a loop: 10 loose ones gather into a roll and back
  let anim;
  if (REDUCED){
    // calm static version: the packed roll, no motion
    anim = '<svg class="finale-anim" viewBox="0 0 320 130" aria-hidden="true">' +
      '<rect x="106" y="44" width="188" height="42" rx="21" fill="none" stroke="var(--kraft)" stroke-width="3"/>';
    for (let i = 0; i < 10; i++){
      anim += `<circle cx="${122 + i * 17}" cy="65" r="9" fill="var(--bead)" stroke="var(--ink)" stroke-width="1.5"/>`;
    }
    anim += "</svg>";
  } else {
    anim = '<svg class="finale-anim" viewBox="0 0 320 130" aria-hidden="true">' +
    '<rect x="106" y="44" width="188" height="42" rx="21" fill="none" stroke="var(--kraft)" stroke-width="3">' +
    '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.32;.42;.78;.9;1" dur="3.4s" repeatCount="indefinite"/></rect>';
  const scatter = [[26,30],[58,22],[92,34],[30,66],[64,58],[18,100],[52,96],[88,88],[74,116],[38,120]];
  for (let i = 0; i < 10; i++){
    const [x1, y1] = scatter[i], x2 = 122 + i * 17, y2 = 65;
    anim += `<circle r="9" fill="var(--bead)" stroke="var(--ink)" stroke-width="1.5">` +
      `<animate attributeName="cx" values="${x1};${x2};${x2};${x1};${x1}" keyTimes="0;.42;.78;.95;1" dur="3.4s" repeatCount="indefinite"/>` +
      `<animate attributeName="cy" values="${y1};${y2};${y2};${y1};${y1}" keyTimes="0;.42;.78;.95;1" dur="3.4s" repeatCount="indefinite"/></circle>`;
  }
    anim += "</svg>";
  }
  $("#overlay-q").innerHTML = anim +
    '<div class="finale-word">You can regroup.</div>' +
    '<div class="finale-sub">Carrying and borrowing are the same swap, both ways: ten ones for a ten, a ten for ten ones. Coins, minutes, kilograms: anywhere tens gather, this swap runs the world of numbers.</div>';
  $("#overlay-note").textContent = "";
  const box = $("#overlay-tokens");
  box.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "finale-actions";
  const big = document.createElement("button");
  big.className = "bigfinish"; big.textContent = "Pack a fresh order";
  big.onclick = () => { Sound.pop(); hideOverlay(); go(8); };
  const quiet = document.createElement("button");
  quiet.className = "quiet"; quiet.textContent = "Play again from the spill";
  quiet.onclick = () => { hideOverlay(); go(0); };
  wrap.appendChild(big); wrap.appendChild(quiet);
  box.appendChild(wrap);
  Sound.chime();
}

/* ---------- navigation ---------- */
async function go(n){
  step = Math.max(0, Math.min(steps.length - 1, n));
  document.body.dataset.named = step >= 3 ? "1" : "0";
  beadTap = rollTap = machineTap = null;
  clearIdle(); unpulseAll(); busy = false;
  if (step !== 1 && step !== 9 && step !== 10) hideOverlay();
  await steps[step].enter();
  if (params.get("auto") && steps[step].auto) await steps[step].auto(params.get("auto"));
}
NEXT.addEventListener("click", () => { if (!NEXT.classList.contains("locked")){ Sound.pop(); go(step + 1); } });
$("#btn-back").addEventListener("click", () => { Sound.tick(); if (step > 0) go(step - 1); });
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight" && !NEXT.classList.contains("locked")){ Sound.pop(); go(step + 1); }
  if (e.key === "ArrowLeft" && step > 0) go(step - 1);
});
if (Sound.muted) 
$("#overlay-back").addEventListener("click", () => { Sound.tick(); hideOverlay(); if (step > 0) go(step - 1); });


/* ---------- boot ---------- */
let resizeLastWide = null;
window.addEventListener("resize", syncMinText);
if (typeof ResizeObserver === "function") new ResizeObserver(() => syncMinText()).observe($("#stage"));   // the stage resizes when the card joins or leaves
window.addEventListener("resize", async () => {
  const wide = window.matchMedia("(min-width:900px)").matches;
  if (resizeLastWide === null || wide === resizeLastWide) { resizeLastWide = wide; return; }
  resizeLastWide = wide;
  const wasDone = !NEXT.classList.contains("locked");
  applyLayout();
  await steps[step].enter();
  if (wasDone) unlockNext();
});
(async function boot(){
  applyLayout();
  const gotoStep = parseInt(params.get("goto") || "0", 10);
  await go(isNaN(gotoStep) ? 0 : gotoStep);
})();
