// Journey for Make Change. Socratic order: question first, then touch the
// coins and watch the count climb, then a kind repair or the result. No
// pick-one-of-three questions: the child makes the change by tapping coins,
// the running total is the consequence, and a coin that overshoots the note
// goes straight back to the drawer, retry free. A frame: p price, q paid
// note, coins (values dropped into the tray), short (note too small), read
// (plaque text), cap (scene caption).
export const steps = [
  { key: 'change', name: 'Change', make: true, p: 7, pay: 10,
    q: 'A toy costs 7 rupees, and you pay with a 10 rupee note. What do you think change means?',
    act: 'Drop a 1-coin',
    resultCap: '',
    say: 'Change is the money left of the note after the price is paid. The note is 10 and the toy is 7, so the till counts up from 7 to 10 and gives back 3 rupees of change.' },
  { key: 'fewest', name: 'Fewest', make: true, p: 5, pay: 10,
    q: 'A snack costs 5 rupees and you pay with a 10 note. Which coins do you think give the change with the fewest coins?',
    act: 'Drop the 5-coin',
    resultCap: '',
    say: 'The change is 5. Five one-rupee coins make it, but they are a heavy handful. One five-rupee coin is worth the same and it is a single coin, so the till gives just one.' },
  { key: 'mix', name: 'Mix', make: true, p: 3, pay: 10,
    q: 'A ball costs 3 rupees and you pay with a 10 note, so the change is 7. Which coins do you think can make 7?',
    act: 'Drop the 5-coin',
    resultCap: '',
    say: 'Different coins can make the same 7. A till starts with the big coin and adds small ones for what is still missing: 5 and 2 make 7, so the change is right.' },
  { key: 'check', name: 'Check', make: true, p: 6, pay: 10,
    q: 'A pen costs 6 rupees and you pay with a 10 note. How can you be sure the change the till gives is right?',
    act: 'Drop the 2-coin',
    resultCap: '6 + 4 = 10. The change checks.',
    say: 'The price and the change together must make the note. Here 6 and 4 make 10, which is the note, so the change of 4 rupees is right. Add price and change to check.' },
  { key: 'short', name: 'Short', note: true, p: 7, pay: 5,
    q: 'A toy costs 7 rupees, but you pay with only a 5 rupee note. What do you think the till tells you?',
    act: 'Check the note',
    resultCap: '5 is 2 short of 7. You still owe 2.',
    say: 'Change only comes when the note is bigger than the price. The note is 5 and the toy costs 7, so counting up from 7 can never reach 5. There is no change yet: you still owe 2 more rupees.' },
  { key: 'teach', name: 'Teach', teach: true, p: 7, pay: 10,
    q: 'Can you tell a friend why the till counts up from the price to the note?',
    act: 'Show the reason',
    reveal: 'The gap between the price and the note is the change. Counting up from the price to the note, one coin at a time, shows exactly how much the till gives back. A coin that would pass the note goes straight back to the drawer.',
    resultCap: 'Count up from 7 to 10. Three steps, three coins.' }
];
export const STEP_COUNT = steps.length;
const sum = (cs) => cs.reduce((a, v) => a + v, 0);
// The act-button fallback drops the largest coin that still fits the note.
const biggestFit = (st, t) => { for (const v of [5, 2, 1]) if (t + v <= st.pay) return v; return 1; };
export function createJourney() { return { step: 0, screen: 'cover', coins: [], total: 0, last: null, note: '', replayed: false }; }
export function reduceJourney(J, a) {
  const st = steps[J.step - 1];
  switch (a.type) {
    case 'start': return { ...J, step: 1, screen: 'ask', coins: [], total: steps[0].p, last: null, note: '', replayed: false };
    case 'add': { // a tapped drawer coin, or the act-button fallback (v 0 = pick the biggest that fits)
      if (J.screen !== 'ask' || !st.make) return J;
      if (J.total > st.pay) return { ...J, note: 'That makes ' + J.total + ', more than the ' + st.pay + ' note. Tap the coin in the tray to put it back.' };
      const v = a.v || biggestFit(st, J.total);
      const coins = [...J.coins, v], total = J.total + v;
      if (total === st.pay) return { ...J, coins, total, screen: 'result', last: { from: J.total, to: total }, note: '', replayed: false };
      if (total > st.pay) return { ...J, coins, total, last: { from: J.total, to: total }, note: 'That makes ' + total + ', more than the ' + st.pay + ' note. Tap the coin in the tray to put it back.' };
      return { ...J, coins, total, last: { from: J.total, to: total }, note: '' };
    }
    case 'remove': { // a tapped tray coin goes back to the drawer, free repair
      if (J.screen !== 'ask' || !st.make || !J.coins.length) return J;
      const i = a.i !== undefined ? a.i : J.coins.length - 1;
      const v = J.coins[i], coins = J.coins.filter((_, k) => k !== i), total = J.total - v;
      return { ...J, coins, total, last: { from: J.total, to: total }, note: 'The coin went back to the drawer. Count up from ' + total + '.' };
    }
    case 'checkNote': { // the short-note step: tap the note to see what the till says
      if (J.screen !== 'ask' || !st.note) return J;
      return { ...J, screen: 'result', note: '', replayed: false };
    }
    case 'teach': if (J.screen !== 'ask' || !st.teach) return J; return { ...J, screen: 'result' };
    case 'replay': return J.screen !== 'result' ? J : st.make ? { ...J, screen: 'ask', coins: [], total: st.p, last: null, note: '', replayed: true } : { ...J, screen: 'ask', replayed: true };
    case 'next': if (J.screen !== 'result' || J.step >= STEP_COUNT) return J; { const ns = steps[J.step]; return { ...J, step: J.step + 1, screen: 'ask', coins: [], total: ns.make ? ns.p : 0, last: null, note: '', replayed: false }; }
    case 'back': if (J.step === 0) return J; { const ps = steps[J.step - 2]; return { ...J, step: J.step - 1, screen: J.step - 1 === 0 ? 'cover' : 'ask', coins: [], total: J.step - 1 > 0 && ps.make ? ps.p : 0, last: null, note: '', replayed: false }; }
    case 'reset': return createJourney();
    default: return J;
  }
}
