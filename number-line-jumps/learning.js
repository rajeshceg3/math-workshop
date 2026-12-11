// Number Line Jumps. Question first, then watch the marker jump, then a kind repair or the result.
// Frame: lo/hi window, label (label every n), at (marker), hops [[from,to,text]], mark [values], read (banner), cap (caption).
const W = (lo, hi, label) => ({ lo, hi, label });
export const steps = [
  { key: 'tens', name: 'Tens',
    q: 'The marker is on 46. It jumps ten, then ten, then ten. Where do you think it lands?',
    choices: ['76', '49', '60'], answer: 0,
    why: [
      '46 plus 10 is 56, plus 10 is 66, plus 10 is 76. Each jump of ten adds one to the tens digit and leaves the ones digit alone.',
      'Each jump is ten, not one. Watch again: 46 goes to 56, then 66, then 76.',
      'Sixty is the next ten after 46, but the jumps start from 46 itself. Watch again: each jump adds ten to where the marker stands, so the ones digit stays 6.'
    ],
    act: 'Make the next jump', done: 'I saw it',
    frames: [
      { ...W(40, 80, 10), at: 46, read: 'On 46', cap: 'The marker starts on 46.' },
      { ...W(40, 80, 10), at: 56, hops: [[46, 56, '+10']], read: 'On 56', cap: 'One jump of ten lands on 56.' },
      { ...W(40, 80, 10), at: 66, hops: [[46, 56, '+10'], [56, 66, '+10']], read: 'On 66', cap: 'Two jumps land on 66.' },
      { ...W(40, 80, 10), at: 76, hops: [[46, 56, '+10'], [56, 66, '+10'], [66, 76, '+10']], read: 'On 76', cap: 'Three jumps of ten land on 76.' }
    ] },
  { key: 'addtens', name: 'Add tens',
    q: 'The marker starts on 38 and 40 is added. Where do you think it lands?',
    choices: ['78', '42', '138'], answer: 0,
    why: [
      'Forty is four tens, so the marker jumps ten four times: 48, 58, 68, 78.',
      'Forty is not four ones. It is four tens. Watch again: 38 jumps to 48, 58, 68, then 78.',
      'One hundred thirty eight would mean adding a hundred. Forty is only four tens, so the marker lands on 78.'
    ],
    act: 'Make the jumps', done: 'I saw it',
    frames: [
      { ...W(30, 90, 10), at: 38, read: 'On 38', cap: 'The marker starts on 38.' },
      { ...W(30, 90, 10), at: 58, hops: [[38, 48, '+10'], [48, 58, '+10']], read: 'On 58', cap: 'Two jumps of ten land on 58.' },
      { ...W(30, 90, 10), at: 78, hops: [[38, 48, '+10'], [48, 58, '+10'], [58, 68, '+10'], [68, 78, '+10']], read: 'On 78', cap: 'Four jumps of ten, which is 40, land on 78.' }
    ] },
  { key: 'split', name: 'Split',
    q: '26 can be split into 20 and 6. The marker starts on 47 and adds both parts. Where do you think it lands?',
    choices: ['73', '67', '83'], answer: 0,
    why: [
      'The 20 takes 47 to 67. Then the 6 takes 67 to 73. Splitting a number into tens and ones lets you add the tens first, then the ones.',
      'The jump of 20 lands on 67, but the 6 is still to come. Watch again: 67 plus 6 is 73.',
      'The two parts, 20 and 6, make 26, not 36. Watch again: 47 jumps to 67, then to 73.'
    ],
    act: 'Add the tens', done: 'I saw it',
    frames: [
      { ...W(40, 80, 10), at: 47, read: 'On 47', cap: 'The marker starts on 47.' },
      { ...W(40, 80, 10), at: 67, hops: [[47, 67, '+20']], read: 'On 67', cap: 'The tens part, 20, lands on 67.' },
      { ...W(40, 80, 10), at: 73, hops: [[47, 67, '+20'], [67, 73, '+6']], read: 'On 73', cap: 'The ones part, 6, lands on 73.' }
    ] },
  { key: 'round', name: 'Round',
    q: 'The marker is on 63. Which ten is it nearest to?',
    choices: ['60, it is closer', '70, it is closer', 'Both are the same distance'], answer: 0,
    why: [
      '63 is 3 steps from 60 and 7 steps from 70, so it is nearer to 60. Rounding 63 to the nearest ten gives 60.',
      '70 is 7 steps away and 60 is only 3. Watch again: count the steps each way from 63.',
      'The distances are 3 and 7, so they are not the same. They would match only on 65.'
    ],
    act: 'Count the steps', done: 'I saw it',
    frames: [
      { ...W(55, 75, 5), at: 63, mark: [60, 70], read: 'On 63', cap: 'The two nearest tens are 60 and 70.' },
      { ...W(55, 75, 5), at: 63, mark: [60, 70], hops: [[63, 60, '3 back']], read: '3 from 60', cap: 'Back to 60 is 3 steps.' },
      { ...W(55, 75, 5), at: 63, mark: [60, 70], hops: [[63, 60, '3 back'], [63, 70, '7 on']], read: '60 is nearer', cap: 'On to 70 is 7 steps. So 63 is nearer to 60.' }
    ] },
  { key: 'halfway', name: 'Halfway',
    q: 'The marker is on 35, exactly halfway between 30 and 40. Which ten does 35 round to?',
    choices: ['40, halves round up', '30, halves round down', '35, it stays']
    , answer: 0,
    why: [
      'Halfway numbers round up, so 35 rounds to 40. This is a shared rule, so everyone gets the same answer.',
      'Both tens are 5 steps away, so distance cannot decide. The shared rule is that halfway rounds up, to 40.',
      'Rounding always lands on a ten, and 35 is not one. By the shared rule it moves up to 40.'
    ],
    act: 'Count the steps', done: 'I saw it',
    frames: [
      { ...W(25, 45, 5), at: 35, mark: [30, 40], read: 'On 35', cap: 'The marker sits halfway between 30 and 40.' },
      { ...W(25, 45, 5), at: 35, mark: [30, 40], hops: [[35, 30, '5 back'], [35, 40, '5 on']], read: 'Same distance', cap: 'Both tens are 5 steps away.' },
      { ...W(25, 45, 5), at: 40, mark: [30, 40], hops: [[35, 40, 'rounds up']], read: 'Rounds to 40', cap: 'The rule for halfway: round up, to 40.' }
    ] },
  { key: 'estimate', name: 'Estimate',
    q: 'About how much is 48 plus 31? Round each number to the nearest ten first.',
    choices: ['About 80', 'About 70', 'About 90'], answer: 0,
    why: [
      '48 rounds to 50 and 31 rounds to 30. 50 plus 30 is 80, so the sum is about 80. The exact sum, 79, is very close.',
      'Seventy comes from rounding 48 down to 40, but 48 is closer to 50. Watch again: 48 rounds to 50.',
      'Ninety comes from rounding 31 up to 40, but 31 is closer to 30. Watch again: 31 rounds to 30.'
    ],
    act: 'Round the first number', done: 'I saw it',
    frames: [
      { ...W(20, 90, 10), at: 48, read: 'On 48', cap: 'The marker starts on 48.' },
      { ...W(20, 90, 10), at: 50, hops: [[48, 50, 'round']], read: 'Rounds to 50', cap: '48 rounds to 50, and 31 rounds to 30.' },
      { ...W(20, 90, 10), at: 80, hops: [[48, 50, 'round'], [50, 80, '+30']], read: 'About 80', cap: '50 plus 30 is 80. The exact sum, 79, is close.' }
    ] },
  { key: 'teach', name: 'Say it', teach: true,
    q: 'Why does 63 round to 60 and not to 70? Say it out loud, then tap to hear one way to say it.',
    act: 'Show one way',
    reveal: 'On the line, 63 is 3 steps from 60 and 7 steps from 70. Rounding picks the nearer ten, so 63 rounds to 60.',
    frames: [
      { ...W(55, 75, 5), at: 63, mark: [60, 70], hops: [[63, 60, '3 back'], [63, 70, '7 on']], read: 'Nearer: 60', cap: '3 steps to 60, 7 steps to 70.' }
    ] }
];
export const copy = {
  welcome: 'The marker sits on 46 and has to reach 76. What jump would take it there?',
  start: 'Start jumping',
  coverFrame: { lo: 40, hi: 80, label: 10, at: 46, read: 'On 46' },
  finishFrame: { lo: 30, hi: 90, label: 10, at: 78, hops: [[38, 48, ''], [48, 58, ''], [58, 68, ''], [68, 78, '']], read: '' },
  watchTitle: 'Your turn on the line.',
  retryTitle: 'Have another look.',
  teachTitle: 'One good way to say it.',
  settledTitle: 'Here is the one that fits.',
  rightTitle: 'Yes, you got it.',
  seenTitle: 'Now you have seen it.',
  finishLabel: 'Finish',
  doneTitle: '✦ Every hop is yours ✦',
  doneLine: 'You added tens, split numbers, rounded and estimated, all on one line.',
  primaryDone: 'Pick a topic'
};
