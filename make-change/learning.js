// Journey for Make Change. Socratic order: question first, then touch the
// till and watch, then a kind repair or the result. Chips are dealt in a fresh
// order; the right chip is never the shortest or the longest.
// A frame: p price, q paid note, coins (values dropped into the tray), short (note too small), read (plaque text).
export const steps = [
  { key: 'gap', name: 'Change',
    q: 'A toy costs 7 rupees, and you pay with a 10 rupee note. What do you think change means?',
    choices: ['The money left over after you pay.', 'Another toy you get for free, as a prize.', 'The price, said one more time.'],
    answer: 0,
    why: [
      'Think of a bucket of 10 cups of water. You pour out 7 for the toy, and the water left in the bucket is your change. The bucket is the note. Real money is not water, so this is a picture.',
      'You do not get a second toy. Watch again: the till gives back coins. Change is the money left over from the note after the price is paid.',
      'The price stays 7. Watch again: the note is bigger than the price, so the till gives the extra back as coins. That extra money is the change.'
    ],
    act: 'Pay with the note', done: 'I saw it',
    frames: [
      { p: 7, q: 10, coins: [], read: 'Cost 7, pay 10', cap: 'The toy costs 7. You pay with a 10 note.' },
      { p: 7, q: 10, coins: [1, 1, 1], read: 'Change 3', cap: 'The till gives back 3 in coins. That is the change.' }
    ] },
  { key: 'up', name: 'Count up',
    q: 'The till starts at the price, 7, and wants to reach 10. How do you think it finds the change?',
    choices: ['It counts up from 7: 8, 9, 10 is 3.', 'It adds 7 and 10 together to get 17.', 'It takes 7 away from 7 and gets 0.'],
    answer: 0,
    why: [
      'Think of climbing stairs from step 7 up to step 10. Each step is one coin: 8, 9, 10. Three steps, so 3 change. Real stairs are not coins, so this is a picture.',
      'Adding 7 and 10 would make more than the note. Watch again: the till counts up from 7 until it reaches 10, one coin at a time.',
      'Taking 7 from 7 leaves nothing, but change is not nothing. Watch again: the till counts up 8, 9, 10, and each step is a coin.'
    ],
    act: 'Count the next coin', done: 'I saw it',
    frames: [
      { p: 7, q: 10, coins: [1], read: '7 \u2192 8', cap: 'Count up one: 8.' },
      { p: 7, q: 10, coins: [1, 1], read: '8 \u2192 9', cap: 'Count up one more: 9.' },
      { p: 7, q: 10, coins: [1, 1, 1], read: '9 \u2192 10', cap: 'One more reaches 10. Three coins make the change.' }
    ] },
  { key: 'fewest', name: 'Fewest',
    q: 'A snack costs 5 rupees and you pay 10, so the change is 5. The drawer has one-rupee coins and a five-rupee coin. What do you think gives the fewest coins?',
    choices: ['Five one-rupee coins.', 'One five-rupee coin, all at once.', 'A two-rupee coin and a one-rupee coin.'],
    answer: 1,
    why: [
      'Five one-rupee coins work, but they are a heavy handful. Watch again: one five-rupee coin is worth the same, so the till gives just one coin.',
      'Think of cups and a big jug. Five cups of water fill the same as one jug. The cups are the one-rupee coins, the jug is the five-rupee coin. Real coins are not water, so this is a picture.',
      'A two-rupee coin and a one-rupee coin only make 3, and the change is 5. Watch again: one five-rupee coin is the exact change in one coin.'
    ],
    act: 'Try the big coin', done: 'I saw it',
    frames: [
      { p: 5, q: 10, coins: [1, 1, 1, 1, 1], read: 'Five 1s', cap: 'Five coins make 5. That is a lot.' },
      { p: 5, q: 10, coins: [5], read: 'One 5', cap: 'One big coin makes 5 too. The fewest.' }
    ] },
  { key: 'check', name: 'Check',
    q: 'A pen costs 6 rupees, you pay 10, and the till gives 4 back. How can you check the change is right?',
    choices: ['Count the coins once and trust it.', 'Add price and change: 6 and 4.', 'Take 4 away from the price.'],
    answer: 1,
    why: [
      'Counting once and trusting it checks nothing new. Watch again: add the price and the change together. If they make the note, the change is right.',
      'Think of a puzzle with two pieces that fit one hole. The price and the change are the pieces, the note is the hole. 6 and 4 fill 10. Real puzzles are not money, so this is a picture.',
      'Taking 4 away from 6 gives 2, and that does not match anything. Watch again: add 6 and 4 and you reach 10, the note.'
    ],
    act: 'Add the change', done: 'I saw it',
    frames: [
      { p: 6, q: 10, coins: [2, 2], read: 'Change 4', cap: 'Price 6, note 10. The till gives 4 back.' },
      { p: 6, q: 10, coins: [2, 2], read: '6 + 4 = 10', cap: '6 and 4 make 10. The change is right.' }
    ] },
  { key: 'mix', name: 'Mix',
    q: 'A ball costs 3 rupees and you pay 10, so the change is 7. Which coins do you think can make 7?',
    choices: ['Two five-rupee coins.', 'A five-rupee coin and a one-rupee coin, which makes 6.', 'A five-rupee coin and a two-rupee coin.'],
    answer: 2,
    why: [
      'Two five-rupee coins make 10, which is too much. Watch again: start with one five-rupee coin, then add only what is still missing to reach 7.',
      'A five-rupee coin and a one-rupee coin make 6, one short. Watch again: after the big coin we still need 2 more, so the till adds a two-rupee coin.',
      'Think of building a tower. A big block of 5 and a small block of 2 make a tower of 7. The blocks are the coins. Real coins do not stack that way, so this is a picture.'
    ],
    act: 'Add the next coin', done: 'I saw it',
    frames: [
      { p: 3, q: 10, coins: [5], read: '5 so far', cap: 'Start with the five-rupee coin. Two more are needed.' },
      { p: 3, q: 10, coins: [5, 2], read: '5 + 2 = 7', cap: 'Add a two-rupee coin. 7 in all. That is the change.' }
    ] },
  { key: 'short', name: 'Short',
    q: 'A toy costs 7 rupees, but you pay with only a 5 rupee note. What do you think the till tells you?',
    choices: ['It is free this time.', 'The till gives 2 rupees back.', 'Not enough, you still owe 2.'],
    answer: 2,
    why: [
      'Toys are never free for a small note. Watch again: the note is less than the price, so the till asks for more money.',
      'Change only comes when the note is bigger than the price. Watch again: 5 is smaller than 7, so there is nothing to give back.',
      'Think of a jar that is 5 full when the line says 7. Two more spoonfuls are needed. The jar is your note. A real till does not use jars, so this is only a picture.'
    ],
    act: 'Pay with the note', done: 'I saw it',
    frames: [
      { p: 7, q: 5, coins: [], short: true, read: 'Cost 7, pay 5', cap: 'The toy costs 7. The note is only 5.' },
      { p: 7, q: 5, coins: [], short: true, read: 'Owes 2 more', cap: '5 is 2 short of 7. You still owe 2.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Say it to a friend: why does the till count up from the price to the note?',
    reveal: 'One good way: the gap between the price and the note is the change, like climbing stairs from one step up to another. Each step is a coin. Real stairs are only a picture of it.',
    act: 'Show one good way',
    frames: [{ p: 7, q: 10, coins: [1, 1, 1], read: '7 \u2192 10 is 3', cap: 'Count up from 7 to 10. Three steps, three coins.' }]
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
