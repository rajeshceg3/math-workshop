// Journey for Array Maker. Question first, then the child acts in the scene:
// presses the stamper, touches rows to count them, turns the tray, picks the
// fuller tray. No multiple choice. A try that misses (one row too many, the
// tray that holds fewer) is shown by the scene itself - no red marks, and
// trying again is free.
export const steps = [
  { key: 'rows', name: 'Rows', stamp: true, r: 3, c: 4, need: 3, maxRows: 5,
    q: 'The stamper presses one whole row of 4 tiles every time it lands. Your tray needs 3 rows. How many presses do you think that takes?',
    hint: 'Tap the stamper to press a row. Tap the tray when it looks right.',
    act: 'Press the stamper', fix: 'Tip a row off', checkLabel: 'Check the tray',
    reads: ['1 row', '2 rows', '3 rows', '4 rows', '5 rows'],
    lines: ['One press: a row of 4 tiles.', 'Two presses: another row of 4.', 'Three presses: a third row of 4.', 'Four presses: 4 rows of 4.', 'Five presses: the tray is full.'],
    underCaps: { 0: 'The tray is still empty. The stamper does the work.', 1: 'That is 1 row of 4: 4 tiles. The tray needs 3 rows.', 2: 'That is 2 rows of 4: 8 tiles. The tray needs 3 rows.' },
    overCaps: { 4: 'That is 4 rows of 4: 16 tiles. One row too many.', 5: 'That is 5 rows of 4: 20 tiles. Two rows too many.' },
    resultCap: 'Three rows of 4 tiles. A grid like this is called an array.',
    say: 'Each press of the stamper laid down one row of 4 tiles, so three presses made three matching rows. A neat grid of rows and columns like this is called an array.' },
  { key: 'count', name: 'Count', count: true, r: 3, c: 4,
    q: 'Here are your 3 rows of 4 tiles. How many tiles is that in all? You do not have to count tile by tile.',
    hint: 'Touch a row to count it in one go.',
    act: 'Count the next row',
    reads: ['4', '4 + 4 = 8', '4+4+4=12'],
    lines: ['One row: 4 tiles.', 'Another row: 4 and 4 make 8.', ''],
    retap: 'That row is counted already. Touch a row that is still plain.',
    resultCap: '4, then 8, then 12. Row by row is quicker.',
    say: 'Every row holds 4 tiles, so you can add row by row instead of tile by tile: 4, then 8, then 12. Three rows of 4 make 12 tiles in all.' },
  { key: 'times', name: 'Times', count: true, r: 3, c: 4,
    q: 'Each row of the tray is one group of 4 tiles. Touch every row to tag the groups. What do you think we write for 3 groups of 4?',
    hint: 'Touch a row to tag it as one group.',
    act: 'Tag the next row',
    reads: ['1 group', '2 groups', '3 × 4'],
    lines: ['One group of 4.', 'Two groups of 4.', ''],
    retap: 'That group is tagged already. Touch a row that is still plain.',
    resultCap: 'Three groups of 4. That is written 3 × 4.',
    say: 'The × sign means groups of. Three groups with 4 tiles in each is written 3 × 4, and 3 × 4 makes 12 tiles.' },
  { key: 'turn', name: 'Turn', spin: true, r: 3, c: 4,
    q: 'Now give the tray a quarter turn, so the rows become columns. Do you think turning it changes the number of tiles?',
    hint: 'Tap the tray, or use the button, to turn it.',
    act: 'Turn the tray',
    turnCap: 'Turned: 4 rows of 3 now. The same tiles.',
    resultCap: '4 rows of 3. Still 12 tiles.',
    say: 'Turning the tray only moved the same tiles to new places: none were added and none fell off. So 3 rows of 4 and 4 rows of 3 hold the same 12 tiles, and we can write 4 × 3 = 12.' },
  { key: 'skip', name: 'Skip', count: true, r: 5, c: 2,
    q: 'This tray has 5 rows of 2 tiles. How many tiles in all? Hop row by row to find out the quick way.',
    hint: 'Touch a row to hop to it.',
    act: 'Hop to the next row',
    reads: ['2', '4', '6', '8', '10'],
    lines: ['First hop: 2.', 'Second hop: 4.', 'Third hop: 6.', 'Fourth hop: 8.', ''],
    retap: 'That row already had its hop. Touch a row that is still plain.',
    resultCap: '2, 4, 6, 8, 10. Five quick hops.',
    say: 'Each row adds 2 tiles, so hopping by 2s counts the whole tray: 2, 4, 6, 8, 10. Five quick hops beat counting ten tiles one by one.' },
  { key: 'compare', name: 'Compare', compare: true, trays: { A: { r: 4, c: 5 }, B: { r: 3, c: 6 } }, answer: 'A',
    q: 'Two trays come out of the maker: tray A with 4 rows of 5 and tray B with 3 rows of 6. Which one do you think holds more tiles?',
    hint: 'Look at both trays with the button, then tap the tray that holds more.',
    act: 'Show tray B', actBack: 'Show tray A',
    reads: { A: '4 × 5 = 20', B: '3 × 6 = 18' },
    lines2: { A: 'Tray A: 4 rows of 5 make 20.', B: 'Tray B: 3 rows of 6 make 18.' },
    wrong: 'Tray B holds 18 tiles and tray A holds 20, so B holds fewer. Tap the tray that holds more.',
    resultCap: 'Tray A holds 20 tiles. More than 18.',
    say: 'Counting by rows settles it: tray A makes 5, 10, 15, 20 tiles and tray B makes 6, 12, 18. Twenty beats eighteen, so tray A holds more.' },
  { key: 'teach', name: 'Teach', teach: true, r: 3, c: 4,
    q: 'Can you tell a friend why 3 rows of 4 and 4 rows of 3 hold the same number of tiles?',
    reveal: 'Turning the tray moves the same tiles to new places. Nothing is added and nothing is taken away, so 3 rows of 4 and 4 rows of 3 both hold 12 tiles.',
    act: 'Show the reason',
    resultCap: 'The same 12 tiles, turned.' }
];

export const STEP_COUNT = steps.length + 1; // 0 cover, 1..7

export function createJourney() {
  return { step: 0, screen: 'ask', placed: 0, lit: {}, litN: 0, tray: 'A', note: null, replayed: false };
}
// screens: ask (the child acts in the scene), result.
export function reduceJourney(s, a) {
  const n = { ...s };
  const st = steps[s.step - 1];
  switch (a.type) {
    case 'reset': return createJourney();
    case 'start': if (s.step === 0) return { ...createJourney(), step: 1 }; return s;
    case 'goto': return { ...createJourney(), step: Math.max(0, Math.min(STEP_COUNT - 1, a.step)) };
    case 'next': if (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') return { ...createJourney(), step: s.step + 1 }; return s;
    case 'back': if (s.step > 1) return { ...createJourney(), step: s.step - 1 }; if (s.step === 1) return createJourney(); return s;
    case 'press': if (s.screen === 'ask' && st && st.stamp && s.placed < st.maxRows) {
      n.placed = s.placed + 1; n.note = null;
    } return n;
    case 'tipOff': if (s.screen === 'ask' && st && st.stamp && s.placed > st.need) {
      n.placed = s.placed - 1; n.note = null;
    } return n;
    case 'check': if (s.screen === 'ask' && st && st.stamp) {
      if (s.placed === st.need) { n.screen = 'result'; n.note = null; }
      else n.note = s.placed < st.need ? st.underCaps[s.placed] : st.overCaps[s.placed];
    } return n;
    case 'count': if (s.screen === 'ask' && st && st.count && typeof a.zone === 'number' && a.zone >= 0 && a.zone < st.r) {
      if (s.lit[a.zone]) { n.note = st.retap; return n; }
      n.lit = { ...s.lit, [a.zone]: s.litN + 1 }; n.litN = s.litN + 1; n.note = null;
      if (n.litN >= st.r) n.screen = 'result';
    } return n;
    case 'countAuto': if (s.screen === 'ask' && st && st.count) {
      let zone = null;
      for (let i = 0; i < st.r; i++) if (!s.lit[i]) { zone = i; break; }
      if (zone == null) return n;
      n.lit = { ...s.lit, [zone]: s.litN + 1 }; n.litN = s.litN + 1; n.note = null;
      if (n.litN >= st.r) n.screen = 'result';
    } return n;
    case 'spin': if (s.screen === 'ask' && st && st.spin) { n.screen = 'result'; n.note = null; } return n;
    case 'swap': if (s.screen === 'ask' && st && st.compare) { n.tray = s.tray === 'A' ? 'B' : 'A'; n.note = null; } return n;
    case 'pick': if (s.screen === 'ask' && st && st.compare) {
      if (s.tray === st.answer) { n.screen = 'result'; n.note = null; } else { n.note = st.wrong; }
    } return n;
    case 'teach': if (s.screen === 'ask' && st && st.teach) { n.screen = 'result'; n.note = null; } return n;
    case 'replay': if (st && s.screen === 'result') {
      return { ...createJourney(), step: s.step, screen: 'ask', replayed: true };
    } return s;
    default: return s;
  }
}
