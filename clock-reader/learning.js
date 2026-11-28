// Journey for Clock Reader. Socratic order: question first, then touch the clock and watch, then a kind repair or the result.
// A frame: h hour, m minute, read (plaque text), cap (caption), hl ('h' or 'm' glows).
export const steps = [
  { key: 'hands', name: 'Hands',
    q: 'A clock has a short hand and a long hand. Which one do you think tells the hour?',
    choices: ['The short hand tells the hour.', 'The long hand, always.', 'Both hands tell the hour the same way.'],
    answer: 0,
    why: [
      'Think of a snail and a rabbit on a race track. The slow snail is the short hand and moves a little each hour. The rabbit is the long hand. Real hands are not animals, so this is a picture.',
      'The long hand is the quick one, so it cannot be the hour. Watch again: the short hand points at the hour number, and it moves slowly all day.',
      'The two hands have different jobs. Watch again: the long hand is quick and tells minutes, while the short hand is slow and tells the hour.'
    ],
    act: 'Move the hour hand', done: 'I saw it',
    frames: [
      { h: 3, m: 0, hl: 'h', read: 'Short hand: hour', cap: 'The short hand glows. It points at the hour.' },
      { h: 4, m: 0, hl: 'h', read: 'Next hour: 4', cap: 'One hour later it points at 4. It moves slowly.' }
    ] },
  { key: 'oclock', name: 'O clock',
    q: 'The short hand points at 3 and the long hand points straight up at 12. What time do you think it is?',
    choices: ['It is 3 o\u2019clock, on the dot.', 'It is 12 o\u2019clock.', 'It is twelve past three, a long wait.'],
    answer: 0,
    why: [
      'Think of a door with a number on it. The short hand shows which door, number 3. The long hand at the top means no extra minutes. A real door is not a clock, so this is a picture.',
      'The long hand at 12 means zero extra minutes, not twelve o\u2019clock. Watch again: the short hand sits on 3, so the hour is 3.',
      'Twelve past three would put the long hand near 2. Watch again: the long hand is straight up, so there are no extra minutes at all.'
    ],
    act: 'Point the long hand up', done: 'I saw it',
    frames: [
      { h: 3, m: 20, hl: 'm', read: 'Long hand away', cap: 'Long hand away from the top: extra minutes.' },
      { h: 3, m: 0, hl: 'm', read: '3 o\u2019clock', cap: 'Long hand on top, short hand on 3. It is 3 o\u2019clock.' }
    ] },
  { key: 'sixty', name: 'Sixty',
    q: 'The long hand goes once around the clock. How many minutes do you think that takes?',
    choices: ['It takes 60 minutes, one hour.', 'It takes 12 minutes.', 'It takes 100 minutes, a big round number.'],
    answer: 0,
    why: [
      'Think of a runner on a round track. One full lap is one hour, which is 60 minutes. The track is the clock face. A real runner is not a hand, so this is a picture.',
      'There are 12 numbers, but each number is five minutes wide. Watch again: one full trip around is 12 jumps of five, which is 60.',
      'A full trip around is not 100. Watch again: the long hand makes 12 jumps of five minutes, and that adds up to 60 minutes, one hour.'
    ],
    act: 'Send the long hand around', done: 'I saw it',
    frames: [
      { h: 3, m: 0, hl: 'm', read: 'Start at 12', cap: 'The long hand starts at the top, at 12.' },
      { h: 3, m: 30, hl: 'm', read: 'Half way: 30', cap: 'Half way around is 30 minutes.' },
      { h: 4, m: 0, hl: 'm', read: 'All the way: 60', cap: 'Once round is 60 minutes. Now it is 4.' }
    ] },
  { key: 'half', name: 'Half past',
    q: 'The long hand points straight down at 6. The short hand sits between 3 and 4. What time do you think it is?',
    choices: ['It is half past 3, or 3:30.', 'It is 3:06.', 'It is half past 4, which is 4:30.'],
    answer: 0,
    why: [
      'Think of a pizza cut in two. The long hand at 6 means half the pizza, 30 minutes, and the short hand is half way from 3 to 4. A real pizza is not a clock, so this is a picture.',
      'Each number on the clock is five minutes, so 6 means 30 minutes, not 6. Watch again: the long hand at 6 is half way around, so 30.',
      'The short hand has not reached 4 yet. Watch again: it is between 3 and 4, so the hour is still 3, and the long hand at 6 adds 30 minutes.'
    ],
    act: 'Move to the bottom', done: 'I saw it',
    frames: [
      { h: 3, m: 15, hl: 'm', read: 'Long hand at 3', cap: 'The long hand at 3 is 15 minutes past.' },
      { h: 3, m: 30, hl: 'm', read: '3:30', cap: 'Long hand at 6 is 30 minutes. It is 3:30.' }
    ] },
  { key: 'fives', name: 'Count fives',
    q: 'The long hand points at 4 and the short hand is just past 2. How many minutes past 2 do you think it is?',
    choices: ['It is 20 minutes past 2.', 'It is 4 past 2.', 'It is 40 minutes past 2 o\u2019clock.'],
    answer: 0,
    why: [
      'Think of hopping stones across a stream, five steps on each stone. At number 4 you made four hops of five, which is 20. The stones are the numbers. A real stream is not a clock, so this is a picture.',
      'Each number is a jump of five minutes, not one. Watch again: 1 is five, 2 is ten, 3 is fifteen, and 4 is twenty.',
      'Forty minutes would put the long hand at 8. Watch again: count by fives up to the 4, and you reach 20, not 40.'
    ],
    act: 'Count the next five', done: 'I saw it',
    frames: [
      { h: 2, m: 5, hl: 'm', read: '5 minutes', cap: 'Number 1 is 5 minutes.' },
      { h: 2, m: 10, hl: 'm', read: '10 minutes', cap: 'Number 2 is 10 minutes.' },
      { h: 2, m: 15, hl: 'm', read: '15 minutes', cap: 'Number 3 is 15 minutes.' },
      { h: 2, m: 20, hl: 'm', read: '2:20', cap: 'Number 4 is 20 minutes. It is 2:20.' }
    ] },
  { key: 'quarter', name: 'Quarter',
    q: 'The long hand points at 3 and the short hand is just past 7. What time do you think it is?',
    choices: ['It is quarter past 7, or 7:15.', 'It is 3 minutes past 7, or 7:03.', 'It is 3:07.'],
    answer: 0,
    why: [
      'Think of a cake with four equal slices. The long hand at 3 has gone one slice, a quarter of the hour, which is 15 minutes. A real cake is not a clock, so this is a picture.',
      'The 3 means three jumps of five, so 15 minutes, not 3. Watch again: the short hand is just past 7, so it is 7:15.',
      'The short hand shows the hour, and it is near 7, not 3. Watch again: the long hand at 3 adds 15 minutes to the hour of 7.'
    ],
    act: 'Move to the 3', done: 'I saw it',
    frames: [
      { h: 7, m: 0, hl: 'h', read: 'Hour: 7', cap: 'The short hand is on 7. The hour is 7.' },
      { h: 7, m: 15, hl: 'm', read: '7:15', cap: 'Long hand at 3 is 15 minutes. Quarter past 7.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Say it to a friend: why do we count by fives when the long hand points at a number?',
    reveal: 'One good way: each number on the clock is five minutes wide, so counting by fives is the fast way around. It is like hopping on stones. A real clock has little marks between the numbers for single minutes.',
    act: 'Show one good way',
    frames: [{ h: 2, m: 20, hl: 'm', read: '4 fives is 20', cap: 'Four hops of five make 20 minutes.' }]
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
