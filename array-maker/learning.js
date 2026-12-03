// Journey for Array Maker. Socratic order: question first, then touch the
// stamper and watch, then a kind repair or the result. Chips are dealt in a fresh
// order; the right chip is never the shortest or the longest.
// A frame: r rows, c tiles per row, placed rows, turn (quarter turn), hlRow (row being counted), read (plaque text).
export const steps = [
  { key: 'rows', name: 'Rows',
    q: 'The stamper presses one row of 4 tiles each time. You press it 3 times. What do you think the tray will hold?',
    choices: ['A grid, 3 rows with 4 tiles in each.', 'One long line made of 4 tiles in all.', 'A pile of 3 loose tiles.'],
    answer: 0,
    why: [
      'Each press of the stamper fills one row of the tray. Three presses make three rows, one under the other, so the tiles build a grid with 4 tiles in every row.',
      'One line would come from a single press. Watch again: each new press adds another row of 4 below the last, so the tiles build a grid.',
      'The tiles do not pile up. Watch again: each press sets 4 tiles in a neat row, and three presses give three rows, not 3 loose tiles.'
    ],
    act: 'Press the stamper', done: 'I saw it',
    frames: [
      { r: 3, c: 4, placed: 0, cap: 'An empty tray. One press makes a row of 4.' },
      { r: 3, c: 4, placed: 1, read: '1 row', cap: 'Press one: a row of 4 tiles.' },
      { r: 3, c: 4, placed: 2, read: '2 rows', cap: 'Press two: another row of 4.' },
      { r: 3, c: 4, placed: 3, read: '3 rows', cap: 'Press three: 3 rows of 4. A grid, called an array.' }
    ] },
  { key: 'count', name: 'Count',
    q: 'The tray has 3 rows of 4 tiles. How do you think we find the total without counting every tile?',
    choices: ['Add 3 and 4 to get 7.', 'Add the rows: 4 and 4 and 4 makes 12.', 'Count only the first row and stop there.'],
    answer: 1,
    why: [
      'Adding 3 and 4 gives 7, but there are more tiles than that. Watch again: each row has 4, so add 4 once for every row.',
      'Every row has 4 tiles. Count row by row and add: 4, then 8, then 12. Each row adds 4 more, so the tray holds 12 tiles in all.',
      'One row is only part of the tray. Watch again: every row holds 4 tiles, so we add all three rows, not just the first.'
    ],
    act: 'Count the next row', done: 'I saw it',
    frames: [
      { r: 3, c: 4, hlRow: 0, read: '4', cap: 'The first row has 4 tiles.' },
      { r: 3, c: 4, hlRow: 1, read: '4 + 4 = 8', cap: 'Add the second row: 8 tiles.' },
      { r: 3, c: 4, hlRow: 2, read: '4+4+4=12', cap: 'Add the third row: 12 tiles in all.' }
    ] },
  { key: 'times', name: 'Times',
    q: 'Three rows of 4 is written 3 \u00d7 4. What do you think the \u00d7 sign means here?',
    choices: ['Take away: 4 take away 3, so 1 is left.', 'Groups of: 3 groups of 4 tiles.', 'Add them together: 3 plus 4.'],
    answer: 1,
    why: [
      'Taking away makes a number smaller, and the tray did not lose a tile. Watch again: the sign tells us how many rows of tiles there are.',
      'The sign \u00d7 means groups of. Here 3 \u00d7 4 means 3 groups with 4 tiles in each, and every row of the tray is one group.',
      'Adding 3 and 4 would only give 7. Watch again: the sign means 3 groups with 4 tiles in each, and that makes 12.'
    ],
    act: 'Read the sign', done: 'I saw it',
    frames: [
      { r: 3, c: 4, read: '3 \u00d7 4', cap: '3 groups of 4. We write 3 \u00d7 4.' },
      { r: 3, c: 4, read: '3 \u00d7 4 = 12', cap: '3 groups of 4 make 12 tiles.' }
    ] },
  { key: 'turn', name: 'Turn',
    q: 'Now turn the tray a quarter turn, so it has 4 rows of 3. Do you think the number of tiles changes?',
    choices: ['Yes, turning adds some new tiles.', 'No, the same tiles are just turned.', 'Yes, turning takes some tiles away from it.'],
    answer: 1,
    why: [
      'Nothing new gets added by turning. Watch again: every tile is still on the tray, only its place has moved, so the total stays 12.',
      'Turning the tray moves the tiles but adds none and takes none. 3 rows of 4 becomes 4 rows of 3, and both make 12 tiles.',
      'No tile falls off when we turn. Watch again: the same 12 tiles are on the tray, now in 4 rows of 3.'
    ],
    act: 'Turn the tray', done: 'I saw it',
    frames: [
      { r: 3, c: 4, read: '3 \u00d7 4 = 12', cap: '3 rows of 4. That is 12 tiles.' },
      { r: 3, c: 4, turn: true, read: '4 \u00d7 3 = 12', cap: 'Turned: 4 rows of 3. Still 12 tiles.' }
    ] },
  { key: 'skip', name: 'Skip',
    q: 'A tray has 5 rows of 2 tiles. What do you think helps us count the tiles quickly?',
    choices: ['Count by 5s, once for each row.', 'Skip count by 2s, once for each row.', 'Count by 1s, once for every single tile.'],
    answer: 1,
    why: [
      'Counting by 5s would not match these rows, because each row has only 2 tiles. Watch again: we count by 2s, once for every row.',
      'Each row adds 2 tiles to the count. After one row there are 2, then 4, 6, 8 and 10. Counting by 2 gives the total of all the rows.',
      'Counting by 1s works but is slow. Watch again: each row has 2, so we hop by 2s and say 2, 4, 6, 8, 10 in five hops.'
    ],
    act: 'Hop to the next row', done: 'I saw it',
    frames: [
      { r: 5, c: 2, hlRow: 0, read: '2', cap: 'Row one: 2.' },
      { r: 5, c: 2, hlRow: 1, read: '4', cap: 'Row two: 4.' },
      { r: 5, c: 2, hlRow: 2, read: '6', cap: 'Row three: 6.' },
      { r: 5, c: 2, hlRow: 3, read: '8', cap: 'Row four: 8.' },
      { r: 5, c: 2, hlRow: 4, read: '10', cap: 'Row five: 10 tiles in all.' }
    ] },
  { key: 'compare', name: 'Compare',
    q: 'Tray A has 4 rows of 5 tiles. Tray B has 3 rows of 6 tiles. Which tray do you think holds more?',
    choices: ['Tray B, because its rows are longer.', 'Tray A, because 20 tiles beats 18.', 'Both trays hold exactly the same.'],
    answer: 1,
    why: [
      'Longer rows help, but tray B has fewer of them. Watch again: B holds 3 rows of 6, and that is 18 tiles, less than A.',
      'Count each tray by its rows. 4 rows of 5 gives 5, 10, 15, 20 tiles. 3 rows of 6 gives 6, 12, 18 tiles. 20 is more than 18.',
      'They look alike but the counts differ. Watch again: A makes 20 tiles and B makes 18, so the trays are not the same.'
    ],
    act: 'Show tray B', done: 'I saw it',
    frames: [
      { r: 4, c: 5, read: '4 \u00d7 5 = 20', cap: 'Tray A: 4 rows of 5 make 20.' },
      { r: 3, c: 6, read: '3 \u00d7 6 = 18', cap: 'Tray B: 3 rows of 6 make 18. Fewer than A.' }
    ] },
  { key: 'teach', name: 'Teach', teach: true,
    q: 'Say it to a friend: can you explain why 3 rows of 4 and 4 rows of 3 hold the same number of tiles?',
    reveal: 'Turning the tray moves the same tiles to new places. Nothing is added and nothing is taken away, so 3 rows of 4 and 4 rows of 3 both hold 12 tiles.',
    act: 'Show the reason',
    frames: [{ r: 3, c: 4, turn: true, read: '4 \u00d7 3 = 12', cap: 'The same 12 tiles, turned.' }]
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
