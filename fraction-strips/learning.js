// Fraction Strips. Frame: rows [{n parts, k shaded, lab}], line (fraction 0..1 for a dashed guide), read, cap.
const R = (n, k, lab) => ({ n, k, lab: lab === undefined ? (k ? `${k}/${n}` : `${n}`) : lab });
export const steps = [
  { key: 'quarters', name: 'Parts',
    q: 'A strip is cut into four equal parts and one part is shaded. What fraction of the strip is shaded?',
    choices: ['1/4', '1/3', '4/1'], answer: 0,
    why: [
      'The strip has 4 equal parts and 1 is shaded, so 1/4 is shaded. The bottom number counts all the equal parts, the top number counts the shaded ones.',
      'Thirds would mean 3 equal parts. This strip has 4, so the shaded part is 1/4.',
      'The bottom number counts the equal parts in the whole strip, which is 4. One shaded part out of 4 is 1/4.'
    ],
    act: 'Cut the strip', done: 'I saw it',
    askFrame: { rows: [R(1, 0, 'whole'), R(2, 0, '2 parts'), R(4, 1, '4 parts')], read: '3 strips' },
    /* the cut happens on the strip where it sits in the rack: the rack stays, the bottom strip
       splits into four, so the child watches the same object the question showed */
    frames: [
      { rows: [R(1, 0, 'whole'), R(2, 0, '2 parts'), R(1, 0, 'one strip')], read: '3 strips', cap: 'Three strips, all the same length.' },
      { rows: [R(1, 0, 'whole'), R(2, 0, '2 parts'), R(4, 0, '4 parts')], read: '4 equal parts', cap: 'The bottom strip is cut into 4 equal parts.' },
      { rows: [R(1, 0, 'whole'), R(2, 0, '2 parts'), R(4, 1)], read: '1/4 shaded', cap: 'One of the 4 parts is shaded: 1/4.' }
    ] },
  { key: 'eighths', name: 'Compare',
    q: 'Two strips are cut into eighths. One has 3 parts shaded and the other has 5. Which shaded part is longer?',
    choices: ['5/8', '3/8', 'They are the same length'], answer: 0,
    why: [
      'Both strips have parts of the same size, so more shaded parts means a longer shaded part. 5/8 is longer than 3/8.',
      'The strips have the same size parts, so the one with fewer shaded parts is shorter. 3/8 is the shorter one.',
      'The shaded parts are different lengths. 5 parts reach further than 3 parts, so 5/8 is longer.'
    ],
    act: 'Shade the parts', done: 'I saw it',
    askFrame: { rows: [R(8, 3, '8 parts'), R(8, 5, '8 parts')], read: '8 parts' },
    frames: [
      { rows: [R(8, 0, '8 parts'), R(8, 0, '8 parts')], read: 'Same size parts', cap: 'Two strips, both in eighths.' },
      { rows: [R(8, 3), R(8, 0, '8 parts')], line: 3 / 8, read: '3/8 shaded', cap: 'The top strip has 3 parts shaded.' },
      { rows: [R(8, 3), R(8, 5)], line: 5 / 8, read: '5/8 is longer', cap: '5 parts reach further than 3 parts.' }
    ] },
  { key: 'turn', name: 'Same size',
    q: 'Which is more of the strip, 3/4 or 5/8?',
    choices: ['3/4', '5/8', 'They are equal'], answer: 0,
    why: [
      'Turn 3/4 into eighths: each quarter is 2 eighths, so 3/4 is 6/8. Six eighths is more than 5/8.',
      'The parts are different sizes, so compare in eighths. 3/4 is 6/8, which is more than 5/8.',
      'In eighths, 3/4 is 6/8 and the other is 5/8. Six is not equal to five, so 3/4 is more.'
    ],
    act: 'Cut into eighths', done: 'I saw it',
    askFrame: { rows: [R(4, 3, '3/4'), R(8, 5, '5/8')], read: '3/4 and 5/8' },
    frames: [
      { rows: [R(4, 3), R(8, 5)], read: '3/4 and 5/8', cap: 'The parts are different sizes.' },
      { rows: [R(8, 6, '3/4'), R(8, 5)], line: 6 / 8, read: '3/4 is 6/8', cap: 'Each quarter is cut in two: 3/4 is 6/8.' },
      { rows: [R(8, 6, '6/8'), R(8, 5, '5/8')], line: 6 / 8, read: '6/8 is more', cap: '6/8 is more than 5/8.' }
    ] },
  { key: 'same', name: 'Equal',
    q: 'Which fraction is the same length as 1/2?',
    choices: ['2/4', '1/4', '3/4'], answer: 0,
    why: [
      '1/2 and 2/4 line up exactly. Two quarters fill the same length as one half.',
      'One quarter is only half as long as 1/2. Two quarters match it.',
      'Three quarters is longer than 1/2. Two quarters match it.'
    ],
    act: 'Line them up', done: 'I saw it',
    askFrame: { rows: [R(2, 1, '1/2'), R(4, 0, '4 parts')], read: '1/2 and 4 parts' },
    frames: [
      { rows: [R(2, 1), R(4, 0, '4 parts')], read: '1/2', cap: 'A strip in halves and a strip in quarters.' },
      { rows: [R(2, 1), R(4, 1)], line: 0.25, read: '1/4 is shorter', cap: 'One quarter is shorter than 1/2.' },
      { rows: [R(2, 1), R(4, 2)], line: 0.5, read: '1/2 = 2/4', cap: 'Two quarters end at the same line as 1/2.' }
    ] },
  { key: 'half8', name: 'Eighths',
    q: 'How many eighths are the same length as 1/2?',
    choices: ['4/8', '2/8', '8/4'], answer: 0,
    why: [
      'Four eighths end at the middle of the strip, the same line as 1/2.',
      'Two eighths is the same length as one quarter, which is shorter than 1/2. Four eighths match 1/2.',
      '8/4 would be more than the whole strip. Eighths come 8 to a whole, so 4 of them make a half.'
    ],
    act: 'Shade eighths', done: 'I saw it',
    askFrame: { rows: [R(2, 1, '1/2'), R(8, 0, '8 parts')], read: '1/2 and 8 parts' },
    frames: [
      { rows: [R(2, 1), R(8, 0, '8 parts')], read: '1/2', cap: 'A strip in halves and a strip in eighths.' },
      { rows: [R(2, 1), R(8, 2)], line: 0.25, read: '2/8 is shorter', cap: 'Two eighths stop short of 1/2.' },
      { rows: [R(2, 1), R(8, 4)], line: 0.5, read: '1/2 = 4/8', cap: 'Four eighths end at the same line.' }
    ] },
  { key: 'teach', name: 'Say it', teach: true,
    q: 'Why are 1/2 and 2/4 the same length? Say it out loud, then tap to hear one way to say it.',
    act: 'Show one way',
    reveal: 'A half is one of 2 equal parts. Cutting each half in two gives 4 equal parts, and the shaded length has not changed. So 1/2 is 2/4.',
    askFrame: { rows: [R(2, 1, '1/2'), R(4, 2, '2/4')], line: 0.5, read: '1/2 and 2/4' },
    frames: [ { rows: [R(2, 1), R(4, 2)], line: 0.5, read: '1/2 = 2/4', cap: 'The shaded lengths end at the same line.' } ] }
];
export const copy = {
  welcome: 'These strips are all the same length. One is cut in 2, one in 4. Which single piece is bigger, and why?',
  start: 'Start cutting',
  coverFrame: { rows: [R(1, 0, 'whole'), R(2, 0, '2 parts'), R(4, 0, '4 parts')], read: '3 strips' },
  finishFrame: { rows: [R(2, 1), R(4, 2), R(8, 4)], line: 0.5, read: '' },
  watchTitle: 'Watch the strips.',
  retryTitle: 'Have another look.',
  teachTitle: 'One good way to say it.',
  settledTitle: 'Here is the one that fits.',
  rightTitle: 'Yes, you got it.',
  seenTitle: 'Now you have seen it.',
  finishLabel: 'Finish',
  doneTitle: '✦ Every part is yours ✦',
  doneLine: 'You cut strips, compared them and matched fractions that look different.',
  primaryDone: 'Pick a topic'
};
