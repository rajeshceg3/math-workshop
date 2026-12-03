// Journey for Clock Reader. Socratic order: question first, then touch the clock and watch, then a kind repair or the result.
// A frame: h hour, m minute, read (plaque text), cap (caption), hl ('h' or 'm' glows).
export const steps = [
  { key: 'hands', name: 'Hands',
    prompt: 'A clock has a short hand and a long hand. Which one tells the hour?',
    choices: ['The short hand tells the hour.', 'The long hand, always.', 'Both hands tell the hour the same way.'],
    answer: 0,
    why: [
      'The short hand moves slowly and points at the hour. The long hand moves faster and points at the minutes. The short hand tells the hour.',
      'The long hand is the quick one, so it cannot be the hour. See it once more: the short hand points at the hour number, and it moves slowly all day.',
      'The two hands have different jobs. Run it back: the long hand is quick and tells minutes, while the short hand is slow and tells the hour.'
    ],
    act: 'Move the hour hand', done: 'I saw it', watchFrom: 1,
    frames: [
      { h: 3, m: 0, read: '3 o\u2019clock', cap: 'The short hand points at 3. The long hand points straight up.' },
      { h: 3, m: 0, hl: 'h', read: 'Short hand: hour', cap: 'The short hand glows. It points at the hour.' },
      { h: 4, m: 0, hl: 'h', read: 'Next hour: 4', cap: 'One hour later it points at 4. It moves slowly.' }
    ] },
  { key: 'oclock', name: 'O clock',
    prompt: 'The short hand points at 3, the long hand straight up. What time is it?',
    choices: ['It is 3 o\u2019clock, on the dot.', 'It is 12 o\u2019clock.', 'It is twelve past three, a long wait.'],
    answer: 0,
    why: [
      'The short hand points at 3, so the hour is 3. The long hand points straight up at 12, which means no extra minutes. The time is 3 o\u2019clock.',
      'The long hand at 12 means zero extra minutes, not twelve o\u2019clock. Again, slowly: the short hand sits on 3, so the hour is 3.',
      'Twelve past three would put the long hand near 2. See it once more: the long hand is straight up, so there are no extra minutes at all.'
    ],
    act: 'Point the long hand up', done: 'I saw it', watchFrom: 1,
    frames: [
      { h: 3, m: 0, hl: 'm', read: 'Long hand on top', cap: 'The long hand points straight up. The short hand points at 3.' },
      { h: 3, m: 20, hl: 'm', read: 'Long hand away', cap: 'Long hand away from the top: extra minutes.' },
      { h: 3, m: 0, hl: 'm', read: '3 o\u2019clock', cap: 'Long hand on top, short hand on 3. It is 3 o\u2019clock.' }
    ] },
  { key: 'sixty', name: 'Sixty',
    prompt: 'The long hand goes once around. How many minutes is that?',
    choices: ['It takes 60 minutes, one hour.', 'It takes 12 minutes.', 'It takes 100 minutes, a big round number.'],
    answer: 0,
    why: [
      'The long hand goes once around the clock face in one hour. One hour is 60 minutes, so a full trip around takes 60 minutes.',
      'There are 12 numbers, but each number is five minutes wide. Run it back: one full trip around is 12 jumps of five, which is 60.',
      'A full trip around is not 100. Again, slowly: the long hand makes 12 jumps of five minutes, and that adds up to 60 minutes, one hour.'
    ],
    act: 'Send the long hand around', done: 'I saw it',
    frames: [
      { h: 3, m: 0, hl: 'm', read: 'Start at 12', cap: 'The long hand starts at the top, at 12.' },
      { h: 3, m: 30, hl: 'm', read: 'Half way: 30', cap: 'Half way around is 30 minutes.' },
      { h: 4, m: 0, hl: 'm', read: 'All the way: 60', cap: 'Once round is 60 minutes. Now it is 4.' }
    ] },
  { key: 'half', name: 'Half past',
    prompt: 'The long hand points straight down at 6. The short hand sits between 3 and 4. What time does the clock show?',
    choices: ['It is half past 3, or 3:30.', 'It is 3:06.', 'It is half past 4, which is 4:30.'],
    answer: 0,
    why: [
      'The long hand at 6 is half way around the clock, which is 30 minutes. The short hand is half way between 3 and 4. The time is 3:30.',
      'Each number on the clock is five minutes, so 6 means 30 minutes, not 6. See it once more: the long hand at 6 is half way around, so 30.',
      'The short hand has not reached 4 yet. Run it back: it is between 3 and 4, so the hour is still 3, and the long hand at 6 adds 30 minutes.'
    ],
    act: 'Move to the bottom', done: 'I saw it', watchFrom: 1,
    frames: [
      { h: 3, m: 30, hl: 'm', read: 'Long hand at 6', cap: 'The long hand points straight down at 6. The short hand sits between 3 and 4.' },
      { h: 3, m: 15, hl: 'm', read: 'Long hand at 3', cap: 'The long hand at 3 is 15 minutes past.' },
      { h: 3, m: 30, hl: 'm', read: '3:30', cap: 'Long hand at 6 is 30 minutes. It is 3:30.' }
    ] },
  { key: 'fives', name: 'Count fives',
    prompt: 'The long hand points at 4 and the short hand is just past 2. How many minutes past 2 do you think it is?',
    choices: ['It is 20 minutes past 2.', 'It is 4 past 2.', 'It is 40 minutes past 2 o\u2019clock.'],
    answer: 0,
    why: [
      'The long hand counts in fives. At 1 it shows 5 minutes, at 2 it shows 10, at 3 it shows 15, and at 4 it shows 20. So it is 20 minutes past 2.',
      'Each number is a jump of five minutes, not one. Again, slowly: 1 is five, 2 is ten, 3 is fifteen, and 4 is twenty.',
      'Forty minutes would put the long hand at 8. See it once more: count by fives up to the 4, and you reach 20, not 40.'
    ],
    act: 'Count the next five', done: 'I saw it', watchFrom: 1,
    frames: [
      { h: 2, m: 20, hl: 'm', read: 'Long hand at 4', cap: 'The long hand points at 4. The short hand is just past 2.' },
      { h: 2, m: 5, hl: 'm', read: '5 minutes', cap: 'Number 1 is 5 minutes.' },
      { h: 2, m: 10, hl: 'm', read: '10 minutes', cap: 'Number 2 is 10 minutes.' },
      { h: 2, m: 15, hl: 'm', read: '15 minutes', cap: 'Number 3 is 15 minutes.' },
      { h: 2, m: 20, hl: 'm', read: '2:20', cap: 'Number 4 is 20 minutes. It is 2:20.' }
    ] },
  { key: 'quarter', name: 'Quarter',
    prompt: 'The long hand points at 3 and the short hand is just past 7. What time does that make?',
    choices: ['It is quarter past 7, or 7:15.', 'It is 3 minutes past 7, or 7:03.', 'It is 3:07.'],
    answer: 0,
    why: [
      'The long hand at 3 is a quarter of the way around the clock, which is 15 minutes. The short hand is just past 7, so the time is quarter past 7, or 7:15.',
      'The 3 means three jumps of five, so 15 minutes, not 3. Run it back: the short hand is just past 7, so it is 7:15.',
      'The short hand shows the hour, and it is near 7, not 3. Again, slowly: the long hand at 3 adds 15 minutes to the hour of 7.'
    ],
    act: 'Move to the 3', done: 'I saw it', watchFrom: 1,
    frames: [
      { h: 7, m: 15, hl: 'm', read: 'Long hand at 3', cap: 'The long hand points at 3. The short hand is just past 7.' },
      { h: 7, m: 0, hl: 'h', read: 'Hour: 7', cap: 'The short hand is on 7. The hour is 7.' },
      { h: 7, m: 15, hl: 'm', read: '7:15', cap: 'Long hand at 3 is 15 minutes. Quarter past 7.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    prompt: 'Say it to a friend: why do we count by fives when the long hand points at a number?',
    reveal: 'Each number on the clock face is five minutes wide, so counting by fives is the fast way around. The little marks between the numbers are single minutes.',
    act: 'Show the reason',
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
    case 'guess': if (s.screen === 'ask' && st && st.choices && a.choice >= 0 && a.choice < 3) { n.guess = a.choice; n.screen = 'watch'; n.frame = st.watchFrom || 0; } return n;
    case 'advance': if (s.screen === 'watch' && st && s.frame < st.frames.length - 1) n.frame++; return n;
    case 'seen': if (s.screen === 'watch' && st && s.frame === st.frames.length - 1) n.screen = (s.replayed || s.guess === st.answer) ? 'result' : 'retry'; return n;
    case 'pick': if (s.screen === 'retry' && st && a.choice >= 0 && a.choice < 3) { n.pick = a.choice; if (a.choice === st.answer) n.screen = 'result'; else { n.screen = 'result'; n.settled = true; } } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; } return n;
    case 'replay': if (st && (s.screen === 'result' || s.screen === 'retry')) { n.screen = 'watch'; n.frame = st.watchFrom || 0; n.replayed = true; } return n;
    default: return s;
  }
}
