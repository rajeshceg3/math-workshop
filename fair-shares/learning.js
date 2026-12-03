// Journey for Fair Shares. Socratic order: question first, then touch the
// cutter and watch, then a kind repair or the result. Chips are dealt in a fresh
// order; the right chip is never the shortest or the longest.
// A frame: cuts (0 to 1 along the bread), split (pieces slide apart), shade, hl, labs, tip (1 = right side heavier), even.
export const steps = [
  { key: 'cut', name: 'Cut',
    q: 'Here is one flat bread, and two friends want to share it so nobody feels cheated. A blade hangs above the bread, ready to drop and cut it. Where do you think it should drop?',
    choices: ['Right in the middle, so both pieces match.', 'Near one end, so one piece is tiny.', 'Anywhere at all, because size never matters.'],
    answer: 0,
    why: [
      'A blade dropped in the middle makes two pieces that match, so both friends get the same amount. Equal pieces are what make a share fair.',
      'A tiny piece and a huge piece is not a fair share. The blade drops in the middle, and the scale stays level because both pieces match.',
      'Size matters a lot when you share. The blade drops in the middle, and the scale stays level. Two matching pieces mean nobody feels cheated.'
    ],
    act: 'Drop the blade', done: 'I saw it',
    frames: [
      { cuts: [], cap: 'One whole flat bread.' },
      { cuts: [0.5], cap: 'The blade drops right in the middle.' },
      { cuts: [0.5], split: true, tip: 0, cap: 'Two pieces that match. The scale stays level.' }
    ] },
  { key: 'half', name: 'Half',
    q: 'One whole bread, cut once. What do you think we call each piece?',
    choices: ['A half, one of two equal pieces.', 'A quarter, one of four equal pieces.', 'A whole, the uncut bread.'],
    answer: 0,
    why: [
      'Two matching pieces from one bread are halves. Each half is one of the two equal pieces, and putting both halves back together makes one whole bread.',
      'A quarter is smaller, because four pieces share the bread. Here there are only two pieces, so each one is a half.',
      'A whole is the bread with no cuts. The bread was cut into two matching pieces, so each piece is only part of the whole. We call it a half.'
    ],
    act: 'Shade one piece', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'One piece, shaded. It is one half.' },
      { cuts: [0.5], split: true, shade: [0, 1], labs: 'all', tip: 0, cap: 'Two halves put back make one whole bread.' }
    ] },
  { key: 'quarter', name: 'Quarter',
    q: 'Each half is cut in two again. What do you think one of the pieces is called now?',
    choices: ['A third, one of three equal-sized pieces.', 'A quarter, one of four equal pieces.', 'A half, one of two equal pieces.'],
    answer: 1,
    why: [
      'A third needs three matching pieces, and we made four. The pieces count one, two, three, four. Four matching pieces means each piece is smaller than a third.',
      'Four matching pieces from one bread are quarters. Each quarter is one of the four equal pieces, and four quarters put back together make one whole bread.',
      'A half needs only two matching pieces. There are four now, so every piece is smaller than a half. We call each one a quarter.'
    ],
    act: 'Cut again', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, tip: 0, cap: 'Two halves, ready for one more cut.' },
      { cuts: [0.25, 0.5, 0.75], cap: 'Three blades drop. Each half is cut in two.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Four matching pieces. One shaded piece is one quarter.' }
    ] },
  { key: 'uneven', name: 'Uneven',
    q: 'The cutter drops one blade near the end. Do you think these are two halves?',
    choices: ['Yes, any two pieces count.', 'No, halves must match in size.', 'Yes, because there are two pieces.'],
    answer: 1,
    why: [
      'Two pieces are not always halves. The scale tips because one piece is much bigger. Halves are only halves when the two pieces match.',
      'Halves must match in size. When one piece is tiny and the other is big, the scale tips, so the two pieces are not halves and the share is not fair.',
      'Counting two pieces is not enough. The scale tips toward the big piece. Only matching pieces are halves, so these are not.'
    ],
    act: 'Drop the blade', done: 'I saw it',
    frames: [
      { cuts: [], cap: 'One whole flat bread.' },
      { cuts: [0.2], cap: 'The blade drops near the end.' },
      { cuts: [0.2], split: true, even: false, shade: [1], tip: 1, cap: 'The scale tips. One piece is far bigger.' }
    ] },
  { key: 'smaller', name: 'Smaller',
    q: 'One bread feeds 2 friends, then 4 friends. What do you think happens to each friend\'s piece?',
    choices: ['Each piece gets bigger with more friends.', 'Each piece stays the same size.', 'Each piece gets smaller than before.'],
    answer: 2,
    why: [
      'More friends cannot make a bigger piece, because the bread stays the same. With four friends each piece is smaller than with two.',
      'The pieces do change. The same bread is cut into more matching pieces, so each friend gets a smaller bit than before.',
      'The bread stays the same size, so more friends means more cuts. Each cut makes the pieces smaller, so every friend gets a smaller piece than before.'
    ],
    act: 'Share with four', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Two friends: each gets one half.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Four friends: each gets one quarter. A smaller piece.' }
    ] },
  { key: 'compare', name: 'Compare',
    q: 'The same bread again. Which piece is bigger, one half or one quarter?',
    choices: ['One quarter, because four is more than two.', 'They are the same size.', 'One half, because it has fewer cuts.'],
    answer: 2,
    why: [
      'Four is more than two, but that makes the pieces smaller. The more pieces you cut, the smaller each one is, so a quarter loses.',
      'They are only alike by name. A half laid beside a quarter is twice as long. The scale agrees, so a half is bigger.',
      'A half is cut into 2 matching pieces and a quarter into 4. The more pieces there are, the smaller each one is, so one half is bigger than one quarter.'
    ],
    act: 'Show the quarter', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One half. A big piece.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One quarter. Half the size of a half.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Can you tell a friend what makes two pieces halves?',
    reveal: 'Halves are fair shares, so both pieces must be the same size. If one piece is bigger, the two pieces are not halves and the scale tips.',
    act: 'Show the reason',
    frames: [{ cuts: [0.5], split: true, shade: [0, 1], labs: 'all', tip: 0, cap: 'Two matching pieces. Each one is a half.' }]
  }
];

export function dealChoices() {
  let prev = -1; const used = [0, 0, 0];
  for (const s of steps) {
    if (!s.choices) continue;
    const right = s.choices[s.answer];
    const lens = s.choices.map((c) => c.length);
    const mid = right.length > Math.min(...lens) && right.length < Math.max(...lens);
    let best = null;
    for (let t = 0; t < 300 && !best; t++) {
      const idx = [0, 1, 2].sort(() => Math.random() - 0.5);
      const slot = idx.indexOf(s.answer);
      if (slot === prev || used[slot] >= 3) continue;
      best = idx;
    }
    const idx = best || [0, 1, 2];
    s.choices = idx.map((i) => s.choices[i]); s.why = idx.map((i) => s.why[i]);
    s.answer = idx.indexOf(s.answer); prev = s.answer; used[s.answer]++;
    void mid;
  }
}

export const STEP_COUNT = steps.length + 1; // 0 cover, 1..7

export function createJourney() { return { step: 0, screen: 'ask', frame: 0, guess: null, pick: null, settled: false }; }
// screens: ask, watch, retry, result. frame index is the last frame shown.
export function reduceJourney(s, a) {
  const n = { ...s };
  const st = steps[s.step - 1];
  switch (a.type) {
    case 'reset': return createJourney();
    case 'start': if (s.step === 0) return { ...createJourney(), step: 1 }; return s;
    case 'goto': return { ...createJourney(), step: Math.max(0, Math.min(STEP_COUNT - 1, a.step)) };
    case 'next': if (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') return { ...createJourney(), step: s.step + 1 }; return s;
    case 'back': if (s.step > 1) return { ...createJourney(), step: s.step - 1 }; if (s.step === 1) return createJourney(); return s;
    case 'guess': if (s.screen === 'ask' && st && st.choices && a.choice >= 0 && a.choice < 3) { n.guess = a.choice; n.screen = 'watch'; n.frame = 0; } return n;
    case 'advance': if (s.screen === 'watch' && st && s.frame < st.frames.length - 1) n.frame++; return n;
    case 'seen': if (s.screen === 'watch' && st && s.frame === st.frames.length - 1) n.screen = (s.replayed || s.guess === st.answer) ? 'result' : 'retry'; return n;
    case 'pick': if (s.screen === 'retry' && st && a.choice >= 0 && a.choice < 3) { n.pick = a.choice; if (a.choice === st.answer) n.screen = 'result'; else { n.screen = 'result'; n.settled = true; } } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; } return n;
    case 'replay': if (st && (s.screen === 'result' || s.screen === 'retry')) { n.screen = 'watch'; n.frame = 0; n.replayed = true; } return n;
    default: return s;
  }
}
