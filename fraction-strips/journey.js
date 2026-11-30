// Shared journey reducer. screens: ask, watch, retry, result, finish.
export function makeJourney(steps) {
  const STEP_COUNT = steps.length + 1; // 0 cover, 1..N
  function dealChoices() {
    let prev = -1; const used = [0, 0, 0];
    for (const s of steps) {
      if (!s.choices) continue;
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
    }
  }
  const createJourney = () => ({ step: 0, screen: 'ask', frame: 0, guess: null, pick: null, settled: false, replayed: false });
  function reduceJourney(s, a) {
    const n = { ...s }; const st = steps[s.step - 1];
    switch (a.type) {
      case 'reset': return createJourney();
      case 'start': return s.step === 0 ? { ...createJourney(), step: 1 } : s;
      case 'goto': return { ...createJourney(), step: Math.max(1, Math.min(STEP_COUNT - 1, a.step)) };
      case 'next': return (s.step > 0 && s.step < STEP_COUNT - 1 && s.screen === 'result') ? { ...createJourney(), step: s.step + 1 } : s;
      case 'finish': if (s.step === STEP_COUNT - 1 && s.screen === 'result') n.screen = 'finish'; return n;
      case 'back': if (s.screen === 'finish') { n.screen = 'result'; return n; } if (s.step > 1) return { ...createJourney(), step: s.step - 1 }; if (s.step === 1) return createJourney(); return s;
      case 'guess': if (s.screen === 'ask' && st && st.choices && a.choice >= 0 && a.choice < 3) { n.guess = a.choice; n.screen = 'watch'; n.frame = 0; } return n;
      case 'advance': if (s.screen === 'watch' && st && s.frame < st.frames.length - 1) n.frame++; return n;
      case 'seen': if (s.screen === 'watch' && st && s.frame === st.frames.length - 1) n.screen = (s.replayed || s.guess === st.answer) ? 'result' : 'retry'; return n;
      case 'pick': if (s.screen === 'retry' && st && a.choice >= 0 && a.choice < 3) { n.pick = a.choice; n.screen = 'result'; if (a.choice !== st.answer) n.settled = true; } return n;
      case 'teach': if (s.screen === 'ask' && st && st.teach) n.screen = 'result'; return n;
      case 'replay': if (st && (s.screen === 'result' || s.screen === 'retry')) { n.screen = 'watch'; n.frame = 0; n.replayed = true; } return n;
      default: return s;
    }
  }
  return { STEP_COUNT, dealChoices, createJourney, reduceJourney };
}
