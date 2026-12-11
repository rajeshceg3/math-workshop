// Journey for Fair Shares. Question first, then the child acts in the scene:
// places the blade, drops it, touches a piece to name it. No multiple choice.
// A cut that misses the middle simply tips the scale - no red marks, and
// trying again is free.
export const steps = [
  { key: 'cut', name: 'Cut', place: true,
    q: 'Here is one flat bread, and two friends want to share it so nobody feels cheated. A blade hangs above the bread, ready to drop and cut it. Where do you think it should drop?',
    hint: 'Tap the bread to move the blade, then drop it.',
    act: 'Drop the blade', fix: 'Try the middle',
    say: 'A blade dropped in the middle makes two pieces that match, so both friends get the same amount. Equal pieces are what make a share fair.' },
  { key: 'half', name: 'Half', touch: true, touchNeed: 2,
    q: 'One whole bread, cut once. What do you think we call each piece?',
    hint: 'Touch a piece to hear its name.',
    act: 'Name the next piece',
    taps: { first: 'One half: one of two matching pieces.', more: 'Still a half: two matching pieces share the bread.' },
    say: 'Two matching pieces from one bread are halves. Each half is one of the two equal pieces, and putting both halves back together makes one whole bread.',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'One piece, shaded. It is one half.' },
      { cuts: [0.5], split: true, shade: [0, 1], labs: 'all', tip: 0, cap: 'Two halves put back make one whole bread.' }
    ] },
  { key: 'quarter', name: 'Quarter', touchAfter: true, touchNeed: 1,
    q: 'Each half is cut in two again. What do you think one of the pieces is called now?',
    act: 'Cut again', done: 'I saw it', nameAct: 'Name a piece',
    hint: 'Touch one piece to hear its name.',
    taps: { first: 'One quarter: one of four matching pieces.', more: 'Still a quarter: four matching pieces share the bread.' },
    say: 'Four matching pieces from one bread are quarters. Each quarter is one of the four equal pieces, and four quarters put back together make one whole bread.',
    frames: [
      { cuts: [0.5], split: true, tip: 0, cap: 'Two halves, ready for one more cut.' },
      { cuts: [0.25, 0.5, 0.75], cap: 'Three blades drop. Each half is cut in two.' },
      { cuts: [0.25, 0.5, 0.75], split: true, tip: 0, cap: 'Four matching pieces.' }
    ],
    nameFrame: { cuts: [0.25, 0.5, 0.75], split: true, tip: 0 } },
  { key: 'uneven', name: 'Uneven',
    q: 'The cutter drops one blade near the end. Do you think these are two halves?',
    act: 'Drop the blade', done: 'I saw it',
    say: 'Halves must match in size. When one piece is tiny and the other is big, the scale tips, so the two pieces are not halves and the share is not fair.',
    frames: [
      { cuts: [], cap: 'One whole flat bread.' },
      { cuts: [0.2], cap: 'The blade drops near the end.' },
      { cuts: [0.2], split: true, even: false, shade: [1], tip: 1, cap: 'The scale tips. One piece is far bigger.' }
    ] },
  { key: 'smaller', name: 'Smaller',
    q: 'One bread feeds 2 friends, then 4 friends. What do you think happens to each friend\'s piece?',
    act: 'Share with four', done: 'I saw it',
    say: 'The bread stays the same size, so more friends means more cuts. Each cut makes the pieces smaller, so every friend gets a smaller piece than before.',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Two friends: each gets one half.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Four friends: each gets one quarter. A smaller piece.' }
    ] },
  { key: 'compare', name: 'Compare',
    q: 'The same bread again. Which piece is bigger, one half or one quarter?',
    act: 'Show the quarter', done: 'I saw it',
    say: 'A half is cut into 2 matching pieces and a quarter into 4. The more pieces there are, the smaller each one is, so one half is bigger than one quarter.',
    frames: [
      { cuts: [0.5], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One half. A big piece.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One quarter. Half the size of a half.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Can you tell a friend what makes two pieces halves?',
    reveal: 'Halves are fair shares, so both pieces must be the same size. If one piece is bigger, the two pieces are not halves and the scale tips.',
    act: 'Show the reason',
    frames: [{ cuts: [0.5], split: true, shade: [0, 1], labs: 'all', tip: 0, cap: 'Two matching pieces. Each one is a half.' }] }
];

export const STEP_COUNT = steps.length + 1; // 0 cover, 1..7

export function createJourney() { return { step: 0, screen: 'ask', frame: 0, shaded: {}, marker: null, cut: null, cutFair: false, replayed: false }; }
// screens: ask (also the place/touch phase), watch, name (after a watched re-cut), result.
export function reduceJourney(s, a) {
  const n = { ...s };
  const st = steps[s.step - 1];
  switch (a.type) {
    case 'reset': return createJourney();
    case 'start': if (s.step === 0) return { ...createJourney(), step: 1 }; return s;
    case 'goto': return { ...createJourney(), step: Math.max(0, Math.min(STEP_COUNT - 1, a.step)) };
    case 'next': if (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') return { ...createJourney(), step: s.step + 1 }; return s;
    case 'back': if (s.step > 1) return { ...createJourney(), step: s.step - 1 }; if (s.step === 1) return createJourney(); return s;
    case 'mark': if (s.screen === 'ask' && st && st.place && s.cut == null && a.pos >= 0.1 && a.pos <= 0.9) { n.marker = a.pos; } return n;
    case 'drop': if (s.screen === 'ask' && st && st.place && s.cut == null) {
      const p = s.marker == null ? 0.28 : s.marker;
      n.cut = p; n.cutFair = Math.abs(p - 0.5) <= 0.08;
      if (n.cutFair) n.screen = 'result';
    } return n;
    case 'cutMiddle': if (s.screen === 'ask' && st && st.place && s.cut != null && !s.cutFair) { n.cut = 0.5; n.cutFair = true; n.screen = 'result'; } return n;
    case 'begin': if (s.screen === 'ask' && st && !st.teach && !st.touch && !st.place) { n.screen = 'watch'; n.frame = 0; } return n;
    case 'advance': if (s.screen === 'watch' && st && s.frame < st.frames.length - 1) n.frame++; return n;
    case 'seen': if (s.screen === 'watch' && st && s.frame === st.frames.length - 1) { n.screen = st.touchAfter ? 'name' : 'result'; } return n;
    case 'touch': if (st && (s.screen === 'name' || (s.screen === 'ask' && st.touch)) && typeof a.zone === 'number') {
      n.shaded = { ...s.shaded, [a.zone]: (s.shaded[a.zone] || 0) + 1 };
      if (Object.keys(n.shaded).length >= (st.touchNeed || 1)) n.screen = 'result';
    } return n;
    case 'touchAuto': if (st && (s.screen === 'name' || (s.screen === 'ask' && st.touch))) {
      let zone = null;
      for (let i = 0; i < 4; i++) if (!s.shaded[i]) { zone = i; break; }
      if (zone == null) zone = 0;
      n.shaded = { ...s.shaded, [zone]: 1 };
      if (Object.keys(n.shaded).length >= (st.touchNeed || 1)) n.screen = 'result';
    } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; } return n;
    case 'replay': if (st && s.screen === 'result') {
      n.replayed = true; n.shaded = {};
      if (st.touch) { n.screen = 'ask'; }
      else if (st.place) { n.screen = 'ask'; n.marker = null; n.cut = null; n.cutFair = false; }
      else { n.screen = 'watch'; n.frame = 0; }
    } return n;
    default: return s;
  }
}
