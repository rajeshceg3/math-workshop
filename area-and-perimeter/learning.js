// Area and Perimeter. Frame: rects [{w,h,fill,fence,lab}], read, cap. fill = tiles laid (default none), fence = fence drawn.
const G = (w, h, o = {}) => ({ w, h, fill: 0, fence: false, lab: '', ...o });
export const steps = [
  { key: 'area', name: 'Area',
    q: 'A garden is 4 tiles wide and 3 tiles tall. Area is how many tiles cover it. How many tiles cover this garden?',
    choices: ['12', '7', '14'], answer: 0,
    why: [
      '4 tiles in each row and 3 rows make 4 times 3, which is 12 tiles.',
      '7 is 4 plus 3. Tiles fill the whole garden, not just two edges. There are 3 rows of 4, so 12 tiles.',
      '14 counts the tiles along the edge, not the ones that cover the garden. Three rows of 4 make 12.'
    ],
    act: 'Lay a row', done: 'I saw it',
    frames: [
      { rects: [G(4, 3)], read: '4 wide, 3 tall', cap: 'An empty garden, 4 wide and 3 tall.' },
      { rects: [G(4, 3, { fill: 4 })], read: '1 row is 4', cap: 'One row takes 4 tiles.' },
      { rects: [G(4, 3, { fill: 12 })], read: '3 rows is 12', cap: 'Three rows of 4 cover the garden: 12 tiles.' }
    ] },
  { key: 'perimeter', name: 'Perimeter',
    q: 'A fence goes all the way around the 4 by 3 garden. Perimeter is the length of the fence. How many tile sides long is it?',
    choices: ['14', '12', '7'], answer: 0,
    why: [
      'The fence runs 4 along the top, 3 down, 4 along the bottom and 3 up. 4 plus 3 plus 4 plus 3 is 14.',
      '12 is the number of tiles inside. The fence goes around the edge: 4 plus 3 plus 4 plus 3 is 14.',
      '7 is only two sides. The fence goes all the way around, so add all four sides: 14.'
    ],
    act: 'Build the fence', done: 'I saw it',
    frames: [
      { rects: [G(4, 3, { fill: 12 })], read: 'Area is 12', cap: 'The tiles cover the garden.' },
      { rects: [G(4, 3, { fill: 12, fence: true })], read: 'Fence all round', cap: 'The fence goes around the edge.' },
      { rects: [G(4, 3, { fill: 12, fence: true, lab: '4+3+4+3' })], read: 'Fence is 14', cap: '4 plus 3 plus 4 plus 3 is 14.' }
    ] },
  { key: 'area2', name: 'Another garden',
    q: 'This garden is 5 tiles wide and 2 tiles tall. What is its area?',
    choices: ['10', '14', '7'], answer: 0,
    why: [
      '2 rows of 5 tiles make 10 tiles, so the area is 10.',
      '14 is how long the fence is. Area counts tiles: 2 rows of 5 is 10.',
      '7 is 5 plus 2. Area is width times height: 5 times 2 is 10.'
    ],
    act: 'Lay the tiles', done: 'I saw it',
    frames: [
      { rects: [G(5, 2)], read: '5 wide, 2 tall', cap: 'An empty garden, 5 wide and 2 tall.' },
      { rects: [G(5, 2, { fill: 5 })], read: '1 row is 5', cap: 'One row takes 5 tiles.' },
      { rects: [G(5, 2, { fill: 10 })], read: 'Area is 10', cap: 'Two rows of 5 make 10 tiles.' }
    ] },
  { key: 'same', name: 'Same area',
    q: 'Both gardens are covered by 12 tiles. One is 4 by 3 and the other is 6 by 2. Which needs the longer fence?',
    choices: ['6 by 2', '4 by 3', 'The same'], answer: 0,
    why: [
      '6 by 2 needs 6 plus 2 plus 6 plus 2, which is 16. The 4 by 3 garden needs 14. A long thin shape has a longer edge.',
      '4 by 3 needs 14, and 6 by 2 needs 16. The long thin garden needs more fence.',
      'Same area does not mean same fence. 4 by 3 needs 14 and 6 by 2 needs 16.'
    ],
    act: 'Fence both', done: 'I saw it',
    frames: [
      { rects: [G(4, 3, { fill: 12 }), G(6, 2, { fill: 12 })], read: 'Both are 12 tiles', cap: 'Two gardens with the same area.' },
      { rects: [G(4, 3, { fill: 12, fence: true, lab: '14' }), G(6, 2, { fill: 12, fence: true, lab: '16' })], read: '14 and 16', cap: 'The fences are 14 and 16.' }
    ] },
  { key: 'missing', name: 'Missing side',
    q: 'A garden is covered by 12 tiles and is 3 tiles tall. How many tiles wide is it?',
    choices: ['4', '9', '15'], answer: 0,
    why: [
      '12 tiles in rows of 4 make 3 rows, so it is 4 wide. 12 divided by 3 is 4.',
      '9 is 12 minus 3. Each row holds the same number of tiles, so share 12 across 3 rows: 4 each.',
      '15 is 12 plus 3. Share 12 tiles across 3 rows instead: 4 in each row.'
    ],
    act: 'Share the tiles', done: 'I saw it',
    frames: [
      { rects: [G(4, 3, { fill: 12, lab: '3 tall' })], read: '12 tiles, 3 rows', cap: '12 tiles are shared into 3 rows.' },
      { rects: [G(4, 3, { fill: 12, lab: '4 wide' })], read: '4 in each row', cap: 'Each row gets 4 tiles, so the garden is 4 wide.' }
    ] },
  { key: 'teach', name: 'Say it', teach: true,
    q: 'Why can two gardens have the same area but different fences? Say it out loud, then tap to hear one way to say it.',
    act: 'Show one way',
    reveal: 'Area counts the tiles inside. The fence counts the sides on the edge. A long thin garden has more edge for the same tiles.',
    frames: [ { rects: [G(4, 3, { fill: 12, fence: true, lab: '14' }), G(6, 2, { fill: 12, fence: true, lab: '16' })], read: '14 and 16', cap: 'Same 12 tiles, different edges.' } ] }
];
export const copy = {
  welcome: 'A garden is 4 tiles wide and 3 tiles tall. Which takes more, the tiles that cover it or the fence pieces around it?',
  start: 'Start building',
  coverFrame: { rects: [G(4, 3, { fill: 12 })], read: '4 wide, 3 tall' },
  finishFrame: { rects: [G(4, 3, { fill: 12, fence: true }), G(6, 2, { fill: 12, fence: true })], read: '' },
  watchTitle: 'Watch the garden.',
  retryTitle: 'Have another look.',
  teachTitle: 'One good way to say it.',
  settledTitle: 'Here is the one that fits.',
  rightTitle: 'Yes, you got it.',
  seenTitle: 'Now you have seen it.',
  finishLabel: 'Finish',
  doneTitle: '✦ Every tile is yours ✦',
  doneLine: 'You counted tiles, walked fences and saw why the same area can need different fences.',
  primaryDone: 'Pick a topic'
};
