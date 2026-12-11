// Journey for The Bundle Shop. Socratic order: question first, then touch the
// press and watch, then the consequence names the idea. No multiple choice:
// the child answers by acting in the scene and watching what happens.
export const steps = [
  { key: 'heap', name: 'Heap',
    q: 'Here is a heap of 23 seeds. What will the Bundling Press do?',
    act: 'Press the Bundling Press', done: 'I saw it',
    say: 'The Bundling Press ties seeds in groups of ten. Twenty three seeds make 2 bands of ten and 3 loose seeds, and all 23 seeds are still there.',
    frames: [
      { mode: 'heap', t: 0, o: 23, cap: 'A heap of 23 loose seeds.' },
      { mode: 'shelf', t: 2, o: 3, press: true, cap: 'Press! Two bands of ten and 3 loose seeds. Still 23.' }
    ] },
  { key: 'name', name: 'Name', touch: true,
    q: 'Two shelves side by side. What do you think we call a band of ten seeds, and the seeds left loose?',
    hint: 'Touch a band, then a loose seed, to hear their names.',
    act: 'Name the next piece',
    taps: {
      tens: 'A band of ten seeds is called a ten.',
      ones: 'Each loose seed is called a one.',
      tensAgain: 'Still a ten: ten seeds ride in one band.',
      onesAgain: 'Still a one: one loose seed all on its own.'
    },
    say: 'A band of ten seeds is a ten. The seeds left loose are ones. 2 tens and 3 ones make 23.',
    frames: [
      { mode: 'shelf', t: 2, o: 3, cap: 'Two bands of ten and 3 loose seeds wait on the shelves.' },
      { mode: 'shelf', t: 2, o: 3, hl: 'both', cap: '2 tens and 3 ones make 23.' }
    ] },
  { key: 'swap', name: 'Swap',
    q: 'The ones shelf holds 7 seeds, and you drop in 3 more. What do you think happens when the tenth seed lands?',
    act: 'Drop in a seed', done: 'I saw it',
    say: 'Ten ones fill the ones shelf, so the shop ties them into one band of ten. The band moves to the tens shelf, and the ones shelf is empty again.',
    frames: [
      { mode: 'shelf', t: 0, o: 7, cap: 'Seven ones on the shelf.' },
      { mode: 'shelf', t: 0, o: 8, cap: 'One more drops in: 8 ones.' },
      { mode: 'shelf', t: 0, o: 9, cap: 'Another one: 9 ones.' },
      { mode: 'shelf', t: 0, o: 10, cap: 'The tenth seed lands: 10 loose ones.' },
      { mode: 'shelf', t: 1, o: 0, press: true, cap: 'Tied! Ten ones swap for one ten.' }
    ] },
  { key: 'place', name: 'Place',
    q: 'Both numbers use a 2 and a 3. Do you think 23 and 32 are the same amount of seeds?',
    act: 'Swap the digits', done: 'I saw it',
    say: 'A digit is worth more or less by its place. The 3 in the tens place is 3 tens, which is 30. The 3 in the ones place is only 3.',
    frames: [
      { mode: 'shelf', t: 2, o: 3, cap: '23 is 2 tens and 3 ones.' },
      { mode: 'shelf', t: 3, o: 2, cap: '32 is 3 tens and 2 ones. A bigger pile.' }
    ] },
  { key: 'carry', name: 'Carry',
    q: 'You have 17 seeds and pour in 15 more, so the ones shelf holds 12. What do you think the shop does with them?',
    act: 'Pour in the next bag', done: 'I saw it',
    say: 'Twelve loose seeds are one band of ten and 2 loose seeds. The press ties ten into a new band, and that move is called carrying. The total stays the same.',
    frames: [
      { mode: 'shelf', t: 1, o: 7, cap: 'The first bag: 17 seeds.' },
      { mode: 'shelf', t: 2, o: 12, cap: 'Poured 15 more: 2 tens and 12 ones.' },
      { mode: 'shelf', t: 3, o: 2, press: true, cap: 'Ten ones tie into a ten. Now 3 tens and 2 ones: 32.' }
    ] },
  { key: 'borrow', name: 'Borrow',
    q: 'You have 3 tens and 2 ones, and must take away 7 ones. Only 2 ones sit on the shelf. What do you think you can do?',
    act: 'Open the band', done: 'I saw it',
    say: 'Opening a band of ten gives ten single seeds, and no new seeds appear. The tens go down by one and the ones go up by ten. This is called borrowing.',
    frames: [
      { mode: 'shelf', t: 3, o: 2, cap: '32 seeds: 3 tens and 2 ones.' },
      { mode: 'shelf', t: 2, o: 12, press: true, cap: 'One band opens: 2 tens and 12 ones. Still 32.' },
      { mode: 'shelf', t: 2, o: 5, cap: 'Take away 7 ones. Now 2 tens and 5 ones.' },
      { mode: 'shelf', t: 1, o: 5, cap: 'Take away a ten. 15 seeds are left.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Say it to a friend: can you explain why the shop ties ten ones into one ten?',
    reveal: 'Ten ones make one ten. We count the bands of ten first, then the loose seeds. The bands and the loose seeds together are the whole number.',
    act: 'Show the reason',
    frames: [{ mode: 'shelf', t: 1, o: 3, cap: '13 is one ten and 3 ones.' }] }
];

export const STEP_COUNT = steps.length + 1; // 0 cover, 1..7

export function createJourney() { return { step: 0, screen: 'ask', frame: 0, touched: {}, replayed: false }; }
// screens: ask, watch, result. frame index is the last frame shown.
// 'ask' on a touch step takes taps in the scene; 'ask' on other steps starts with the act button.
export function reduceJourney(s, a) {
  const n = { ...s };
  const st = steps[s.step - 1];
  switch (a.type) {
    case 'reset': return createJourney();
    case 'start': if (s.step === 0) return { ...createJourney(), step: 1 }; return s;
    case 'goto': return { ...createJourney(), step: Math.max(0, Math.min(STEP_COUNT - 1, a.step)) };
    case 'next': if (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') return { ...createJourney(), step: s.step + 1 }; return s;
    case 'back': if (s.step > 1) return { ...createJourney(), step: s.step - 1 }; if (s.step === 1) return createJourney(); return s;
    case 'begin': if (s.screen === 'ask' && st && !st.teach && !st.touch) { n.screen = 'watch'; n.frame = 0; } return n;
    case 'advance': if (s.screen === 'watch' && st && s.frame < st.frames.length - 1) n.frame++; return n;
    case 'seen': if (s.screen === 'watch' && st && s.frame === st.frames.length - 1) n.screen = 'result'; return n;
    case 'touch': if (s.screen === 'ask' && st && st.touch && (a.zone === 'tens' || a.zone === 'ones')) {
      n.touched = { ...s.touched, [a.zone]: (s.touched[a.zone] || 0) + 1 };
      if (n.touched.tens && n.touched.ones) { n.screen = 'result'; n.frame = st.frames.length - 1; }
    } return n;
    case 'touchAuto': if (s.screen === 'ask' && st && st.touch) {
      const zone = s.touched.tens ? (s.touched.ones ? null : 'ones') : 'tens';
      if (!zone) return s;
      n.touched = { ...s.touched, [zone]: 1 };
      if (n.touched.tens && n.touched.ones) { n.screen = 'result'; n.frame = st.frames.length - 1; }
    } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; } return n;
    case 'replay': if (st && s.screen === 'result') {
      if (st.touch) { n.screen = 'ask'; n.frame = 0; n.touched = {}; n.replayed = true; }
      else { n.screen = 'watch'; n.frame = 0; n.replayed = true; }
    } return n;
    default: return s;
  }
}
