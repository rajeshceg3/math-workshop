// Journey for The Bundle Shop. Socratic order: question first, then touch the
// press and watch, then a kind repair or the result. Chips are dealt in a fresh
// order; the right chip is never the shortest or the longest.
export const steps = [
  { key: 'heap', name: 'Heap',
    q: 'Here is a heap of 23 seeds. What will the Bundling Press do?',
    choices: ['Squash every seed into one flat pancake.', 'Tie them in tens, with some left over.', 'Toss out seeds that do not fit a ten.'],
    answer: 1,
    why: [
      'A pancake would hide the count. The press only ties seeds, so all 23 stay. Watch again: same seeds, neat bands.',
      'The Bundling Press ties seeds in groups of ten. Twenty three seeds make 2 bands of ten and 3 loose seeds, and all 23 seeds are still there.',
      'Nothing gets thrown away. Count the bands and the loose seeds: it is still 23 in all. The press just makes it easier to read.'
    ],
    act: 'Press the Bundling Press', done: 'I saw it',
    frames: [
      { mode: 'heap', t: 0, o: 23, cap: 'A heap of 23 loose seeds.' },
      { mode: 'shelf', t: 2, o: 3, press: true, cap: 'Press! Two bands of ten and 3 loose seeds. Still 23.' }
    ] },
  { key: 'name', name: 'Name',
    q: 'Two shelves side by side. What do you think we call a band of ten seeds, and the seeds left loose?',
    choices: ['A hundred, and then some tens.', 'A ten, and a few loose ones.', 'A pair, and some singles.'],
    answer: 1,
    why: [
      'A hundred is ten tens, and that is far bigger. Tap again and count a band: only ten seeds ride in it.',
      'A band of ten seeds is called a ten. The seeds left loose are called ones. A tens shelf holds the bands and a ones shelf holds the loose seeds.',
      'A pair means two, and a band holds ten. Tap again and count the seeds in one band. Ten of them, so it is a ten.'
    ],
    act: 'Tap to name the next piece', done: 'I saw it',
    frames: [
      { mode: 'shelf', t: 2, o: 3, hl: 'tens', cap: 'Two bands of ten. Each one is a ten.' },
      { mode: 'shelf', t: 2, o: 3, hl: 'ones', cap: 'Three loose seeds. Each one is a one.' },
      { mode: 'shelf', t: 2, o: 3, hl: 'both', cap: '2 tens and 3 ones make 23.' }
    ] },
  { key: 'swap', name: 'Swap',
    q: 'The ones shelf holds 7 seeds, and you drop in 3 more. What do you think happens when the tenth seed lands?',
    choices: ['The shelf shows ten loose ones.', 'The shelf breaks and all the seeds spill out.', 'Ten ones tie up into one band of ten.'],
    answer: 2,
    why: [
      'A shelf can hold ten ones, yet the shop never leaves ten loose. Press once more and watch ten loose seeds get tied into a single band.',
      'Shelves do not break here, and no seed spills. Watch the tenth seed land: all ten tie into one band that moves to the tens shelf.',
      'Ten ones fill the ones shelf, so the shop ties them into one band of ten. The band moves to the tens shelf, and the ones shelf is empty again.'
    ],
    act: 'Drop in a seed', done: 'I saw it',
    frames: [
      { mode: 'shelf', t: 0, o: 7, cap: 'Seven ones on the shelf.' },
      { mode: 'shelf', t: 0, o: 8, cap: 'One more drops in: 8 ones.' },
      { mode: 'shelf', t: 0, o: 9, cap: 'Another one: 9 ones.' },
      { mode: 'shelf', t: 0, o: 10, cap: 'The tenth seed lands: 10 loose ones.' },
      { mode: 'shelf', t: 1, o: 0, press: true, cap: 'Tied! Ten ones swap for one ten.' }
    ] },
  { key: 'place', name: 'Place',
    q: 'Both numbers use a 2 and a 3. Do you think 23 and 32 are the same amount of seeds?',
    choices: ['Yes, order never changes an amount.', 'No, the place sets what a digit is worth.', 'No, a 2 always weighs more than a 3, so it wins.'],
    answer: 1,
    why: [
      'Order does matter here. Swap the digits again and count: 23 is 2 tens and 3 ones, and 32 is 3 tens and 2 ones. The second pile is much bigger.',
      'A digit is worth more or less by its place. The 3 in the tens place is 3 tens, which is 30. The 3 in the ones place is only 3.',
      'A 2 is not heavier than a 3. Look at what each digit points to: in 23 the 2 means 2 tens, and in 32 the 3 means 3 tens, so 32 wins.'
    ],
    act: 'Swap the digits', done: 'I saw it',
    frames: [
      { mode: 'shelf', t: 2, o: 3, cap: '23 is 2 tens and 3 ones.' },
      { mode: 'shelf', t: 3, o: 2, cap: '32 is 3 tens and 2 ones. A bigger pile.' }
    ] },
  { key: 'carry', name: 'Carry',
    q: 'You have 17 seeds and pour in 15 more, so the ones shelf holds 12. What do you think the shop does with them?',
    choices: ['It throws out 2 so the shelf shows 10.', 'It keeps all 12 loose seeds sitting on the shelf.', 'It ties ten of them into a band, leaving 2.'],
    answer: 2,
    why: [
      'Nothing is thrown out. Watch the shelf again: the same seeds stay, and ten of them go into a band. That is why the total stays 32.',
      'Twelve loose ones is a messy shelf. Watch again: the shop always ties ten of them into a band. The loose ones left are the only ones that stay.',
      'Twelve loose seeds are one band of ten and 2 loose seeds. The press ties ten into a new band, and that move is called carrying. The total stays the same.'
    ],
    act: 'Pour in the next bag', done: 'I saw it',
    frames: [
      { mode: 'shelf', t: 1, o: 7, cap: 'The first bag: 17 seeds.' },
      { mode: 'shelf', t: 2, o: 12, cap: 'Poured 15 more: 2 tens and 12 ones.' },
      { mode: 'shelf', t: 3, o: 2, press: true, cap: 'Ten ones tie into a ten. Now 3 tens and 2 ones: 32.' }
    ] },
  { key: 'borrow', name: 'Borrow',
    q: 'You have 3 tens and 2 ones, and must take away 7 ones. Only 2 ones sit on the shelf. What do you think you can do?',
    choices: ['Skip the ones and take away nothing.', 'Open one band of ten into ten loose ones.', 'Make 7 new seeds appear from thin air, like magic.'],
    answer: 1,
    why: [
      'Taking away nothing would leave the job undone. Watch again: the shop has a better move. It opens a band so there are enough ones to take from.',
      'Opening a band of ten gives ten single seeds, and no new seeds appear. The tens go down by one and the ones go up by ten. This is called borrowing.',
      'Seeds never appear from thin air. The shop only moves what it has. Watch again: a band opens, and the same ten seeds come loose.'
    ],
    act: 'Open the band', done: 'I saw it',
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
