// Journey for Fair Shares. Socratic order: question first, then touch the
// cutter and watch, then a kind repair or the result. Chips are dealt in a fresh
// order; the right chip is never the shortest or the longest.
// A frame: cuts (0 to 1 along the bread), split (pieces slide apart), shade, hl, labs, tip (1 = right side heavier), even.
export const steps = [
  { key: 'cut', name: 'Cut',
    q: 'Here is one flat bread, and two friends want to share it so nobody feels cheated. Where do you think the blade should drop?',
    choices: ['Right in the middle, so both pieces match.', 'Near one end, so one piece is tiny.', 'Anywhere at all, because size never matters.'],
    answer: 0,
    why: [
      'Think of snapping a chocolate bar for two friends. The bar is the bread, the snap is the blade. Snap it in the middle and both friends smile. Real bars snap anywhere, so ours is a picture.',
      'A tiny piece and a huge piece is not a fair share. Watch again: the blade drops in the middle, and the scale stays level because both pieces match.',
      'Size matters a lot when you share. Watch again: the blade drops in the middle, and the scale stays level. Two matching pieces mean nobody feels cheated.'
    ],
    act: 'Drop the blade', done: 'I saw it',
    frames: [
      { cuts: [], cap: 'One whole flat bread.' },
      { cuts: [0.5], cap: 'The blade drops right in the middle.' },
      { cuts: [0.5], split: true, tip: 0, cap: 'Two pieces that match. The scale stays level.' }
    ] },
  { key: 'half', name: 'Half',
    q: 'Two matching pieces came from one whole bread. What do you think we call each piece?',
    choices: ['A half, one of two equal pieces.', 'A quarter, one of four equal pieces.', 'A whole, like the uncut bread.'],
    answer: 0,
    why: [
      'Two matching pieces are halves, like two halves of an apple. The apple is the bread, each half is one piece. Put both back and you get one whole. Apples never cut so neatly, so this is a picture.',
      'A quarter is smaller, because four pieces share the bread. Look again: here there are only two pieces, so each one is a half.',
      'A whole is the bread with no cuts. Look again: the bread was cut into two matching pieces, so each piece is only part of the whole. We call it a half.'
    ],
    act: 'Shade one piece', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'One piece, shaded. It is one half.' },
      { cuts: [0.5], split: true, shade: [0, 1], labs: 'all', tip: 0, cap: 'Two halves put back make one whole bread.' }
    ] },
  { key: 'quarter', name: 'Quarter',
    q: 'Now cut each half in two again, so four pieces match. What do you think one of those pieces is called?',
    choices: ['A third, one of three equal-sized pieces.', 'A quarter, one of four equal pieces.', 'A half, one of two equal pieces.'],
    answer: 1,
    why: [
      'A third needs three matching pieces, and we made four. Count the pieces again: one, two, three, four. Four matching pieces means each piece is smaller than a third.',
      'Four matching pieces are quarters, like four quarters of a pizza. The pizza is the bread, each slice is a quarter. Real pizza slices are never perfect, so this is a picture.',
      'A half needs only two matching pieces. Count again: there are four now, so every piece is smaller than a half. We call each one a quarter.'
    ],
    act: 'Cut again', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, tip: 0, cap: 'Start with two halves.' },
      { cuts: [0.25, 0.5, 0.75], cap: 'Three blades drop. Each half is cut in two.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Four matching pieces. One shaded piece is one quarter.' }
    ] },
  { key: 'uneven', name: 'Uneven',
    q: 'The cutter drops one blade near the end, so one piece is tiny. Do you think these are two halves?',
    choices: ['Yes, any two pieces count.', 'No, halves must match in size.', 'Yes, because there are two pieces.'],
    answer: 1,
    why: [
      'Two pieces are not always halves. Watch again: the scale tips because one piece is much bigger. Halves are only halves when the two pieces match.',
      'Think of two friends and one chocolate bar. If one gets a tiny bit, that is not a fair share. The friends are the pieces, the scale is the check. Real bars are never measured, so this is a picture.',
      'Counting two pieces is not enough. Watch again: the scale tips toward the big piece. Only matching pieces are halves, so these are not.'
    ],
    act: 'Drop the blade', done: 'I saw it',
    frames: [
      { cuts: [], cap: 'One whole flat bread.' },
      { cuts: [0.2], cap: 'The blade drops near the end.' },
      { cuts: [0.2], split: true, even: false, shade: [1], tip: 1, cap: 'The scale tips. One piece is far bigger.' }
    ] },
  { key: 'smaller', name: 'Smaller',
    q: 'Share one bread with 2 friends, then with 4 friends. What do you think happens to each friend\'s piece?',
    choices: ['Each piece gets bigger with more friends.', 'Each piece stays the same size.', 'Each piece gets smaller than before.'],
    answer: 2,
    why: [
      'More friends cannot make a bigger piece, because the bread stays the same. Watch again: with four friends each piece is smaller than with two.',
      'The pieces do change. Watch again: the same bread is cut into more matching pieces, so each friend gets a smaller bit than before.',
      'Think of a puddle shared by more and more ducks. The bread is the puddle, each duck gets a smaller splash. Real puddles never split so evenly, so this is only a picture.'
    ],
    act: 'Share with four', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Two friends: each gets one half.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], labs: 'shade', tip: 0, cap: 'Four friends: each gets one quarter. A smaller piece.' }
    ] },
  { key: 'compare', name: 'Compare',
    q: 'Take the same bread. Which piece is bigger, one half or one quarter?',
    choices: ['One quarter, because four is more than two.', 'They are the same size.', 'One half, because it has fewer cuts.'],
    answer: 2,
    why: [
      'Four is more than two, but that makes the pieces smaller. Watch again: the more pieces you cut, the smaller each one is, so a quarter loses.',
      'They only look alike by name. Watch again: lay a half beside a quarter and the half is twice as long. The scale agrees, so a half is bigger.',
      'Think of sharing one orange. Two friends get big halves. Four friends get small quarters. The orange is the bread. Real oranges are never cut so neatly, so this is a picture.'
    ],
    act: 'Show the quarter', done: 'I saw it',
    frames: [
      { cuts: [0.5], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One half. A big piece.' },
      { cuts: [0.25, 0.5, 0.75], split: true, shade: [0], hl: [0], labs: 'shade', tip: 0, cap: 'One quarter. Half the size of a half.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Say it to a friend: why must the pieces match to be called halves?',
    reveal: 'One good way: halves are fair shares, so both pieces must be the same size, like two friends sharing a bar. If one piece is bigger, nobody calls them halves. Real bars are only a picture.',
    act: 'Show one good way',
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
