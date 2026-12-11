// Journey for Clock Reader. Question first, then the child acts in the scene:
// points the short hand at numbers, sets the long hand to make a time, sends
// the long hand once around. No multiple choice. A wrong setting simply reads
// back the time the child made - no red marks, and setting it again is free.
function timeStr(h, m) { return m === 0 ? h + ' o\u2019clock' : h + ':' + String(m).padStart(2, '0'); }
export const steps = [
  { key: 'hands', name: 'Hands', explore: true, need: 2, h: 3, m0: 0, hl: 'h',
    q: 'A clock has a short hand and a long hand. Point the short hand at two different numbers. What do you think its job is?',
    hint: 'Tap a number on the clock to point the short hand at it.',
    act: 'Point the short hand on',
    tap: (h) => 'The short hand points at ' + h + '. It names the hour.',
    read: (h) => 'Hour: ' + h,
    resultCap: 'Two numbers, two hours. The short hand names the hour.',
    say: 'The short hand is the slow one. It points at the hour number and creeps around all day, so it tells you which hour it is. The long hand is the quick one, and it counts the minutes.' },
  { key: 'oclock', name: 'O clock', setMin: true, h: 3, m0: 15, target: 0, hl: 'm',
    q: 'The short hand sits on 3. Make the clock show 3 o\u2019clock exactly. Where do you think the long hand goes?',
    hint: 'Tap a number to point the long hand at it.',
    act: 'Move the long hand on',
    nudge: 'On the dot it points up at 12.',
    resultCap: 'Long hand on top, short hand on 3. It is 3 o\u2019clock.',
    say: 'When the long hand points straight up at 12, there are no extra minutes at all. The short hand on 3 with the long hand on top is exactly 3 o\u2019clock.' },
  { key: 'sixty', name: 'Sixty', lap: true, h: 3, m0: 0, hl: 'm',
    q: 'Send the long hand once around the clock. How many minutes do you think one full trip takes?',
    hint: 'Tap the clock, or use the button, to send the long hand on.',
    act: 'Send the long hand around',
    lapCaps: ['Half way around: 30 minutes past 3.', ''],
    resultCap: 'All the way around: 60 minutes. Now it is 4 o\u2019clock.',
    say: 'The long hand goes once around the clock in one hour. That is 12 jumps of five minutes, which adds up to 60 minutes. When it gets back to the top, a whole hour has passed.' },
  { key: 'half', name: 'Half past', setMin: true, h: 3, m0: 0, target: 30, hl: 'm',
    q: 'Make the clock show half past 3. Where do you think the long hand goes?',
    hint: 'Tap a number to point the long hand at it.',
    act: 'Move the long hand on',
    nudge: 'Half past: the hand points down at 6.',
    resultCap: 'Long hand at 6, short hand half way from 3 to 4. It is 3:30.',
    say: 'Half way around the clock is 30 minutes, so the long hand at 6 makes half past. The short hand has moved half way from 3 toward 4, so the time is 3:30.' },
  { key: 'fives', name: 'Count fives', setMin: true, h: 2, m0: 0, target: 20, hl: 'm',
    q: 'Make the clock show 20 minutes past 2. Where do you think the long hand goes?',
    hint: 'Tap a number to point the long hand at it.',
    act: 'Move the long hand on',
    nudge: 'In fives: 5, 10, 15, 20 at the 4.',
    resultCap: 'Number 4 is 20 minutes. It is 2:20.',
    say: 'Each number on the clock is a jump of five minutes. Count by fives up to the 4: 5, 10, 15, 20. So the long hand at 4 makes 20 minutes past 2, or 2:20.' },
  { key: 'quarter', name: 'Quarter', setMin: true, h: 7, m0: 0, target: 15, hl: 'm',
    q: 'Make the clock show quarter past 7. Where do you think the long hand goes?',
    hint: 'Tap a number to point the long hand at it.',
    act: 'Move the long hand on',
    nudge: 'Quarter past: the hand points at 3.',
    resultCap: 'Long hand at 3, short hand just past 7. It is 7:15.',
    say: 'The long hand at 3 is a quarter of the way around: three jumps of five make 15 minutes. The short hand has just left 7, so it is quarter past 7, or 7:15.' },
  { key: 'teach', name: 'Teach', teach: true, h: 2, m0: 20, hl: 'm',
    q: 'Can you tell a friend why we count by fives when the long hand points at a number?',
    reveal: 'Each number on the clock face is five minutes wide, so counting by fives is the fast way around. The little marks between the numbers are single minutes.',
    act: 'Show the reason',
    resultCap: 'Four hops of five make 20 minutes.' }
];

export const STEP_COUNT = steps.length + 1; // 0 cover, 1..7

function fresh(k) {
  const st = steps[k - 1] || null;
  return { step: k, screen: 'ask', h: st ? st.h : 3, m: st ? st.m0 : 0, taps: {}, lap: 0, note: null, replayed: false };
}
export function createJourney() { return fresh(0); }
// screens: ask (the child acts in the scene), result.
export function reduceJourney(s, a) {
  const n = { ...s };
  const st = steps[s.step - 1];
  switch (a.type) {
    case 'reset': return createJourney();
    case 'start': if (s.step === 0) return fresh(1); return s;
    case 'goto': return fresh(Math.max(0, Math.min(STEP_COUNT - 1, a.step)));
    case 'next': if (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') return fresh(s.step + 1); return s;
    case 'back': if (s.step > 0) return fresh(s.step - 1); return s;
    case 'setHour': if (s.screen === 'ask' && st && st.explore && typeof a.zone === 'number' && a.zone >= 1 && a.zone <= 12) {
      n.h = a.zone; n.taps = { ...s.taps, [a.zone]: 1 }; n.note = st.tap(a.zone);
      if (Object.keys(n.taps).length >= st.need) n.screen = 'result';
    } return n;
    case 'setHourAuto': if (s.screen === 'ask' && st && st.explore) {
      let zone = s.h % 12 + 1;
      if (s.taps[zone] && Object.keys(s.taps).length < 12) zone = zone % 12 + 1;
      n.h = zone; n.taps = { ...s.taps, [zone]: 1 }; n.note = st.tap(zone);
      if (Object.keys(n.taps).length >= st.need) n.screen = 'result';
    } return n;
    case 'setMin': if (s.screen === 'ask' && st && st.setMin && typeof a.zone === 'number' && a.zone >= 1 && a.zone <= 12) {
      n.m = (a.zone * 5) % 60;
      if (n.m === st.target) { n.screen = 'result'; n.note = null; }
      else n.note = 'The long hand at ' + a.zone + ' makes ' + timeStr(s.h, n.m) + '. ' + st.nudge;
    } return n;
    case 'setMinAuto': if (s.screen === 'ask' && st && st.setMin) {
      const zone = ((s.m / 5) % 12) + 1;
      n.m = (zone * 5) % 60;
      if (n.m === st.target) { n.screen = 'result'; n.note = null; }
      else n.note = 'The long hand at ' + zone + ' makes ' + timeStr(s.h, n.m) + '. ' + st.nudge;
    } return n;
    case 'lap': if (s.screen === 'ask' && st && st.lap && s.lap < 2) {
      n.lap = s.lap + 1;
      if (n.lap === 1) { n.m = 30; n.note = st.lapCaps[0]; }
      else { n.m = 0; n.h = s.h + 1; n.note = null; n.screen = 'result'; }
    } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; } return n;
    case 'replay': if (st && s.screen === 'result') { const f = fresh(s.step); f.replayed = true; return f; } return s;
    default: return s;
  }
}
