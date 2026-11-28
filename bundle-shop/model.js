// Pure place-value model for the Bundle Shop. Seed i lives in stick floor(i/10)
// while i < 10*tens, otherwise in the ones grid. Heap mode scatters all seeds.
export const MAX_SEEDS = 40;
export function seedPos(i, f, scatter) {
  if (f.mode === 'heap') return scatter[i];
  const t = f.t * 10;
  if (i < t) return { x: 26 + Math.floor(i / 10) * 30, y: 184 - (i % 10) * 12.6 };
  const k = i - t;
  return { x: 226 + (k % 4) * 25, y: 174 - Math.floor(k / 4) * 24 };
}
export const total = (f) => f.t * 10 + f.o;
export function makeScatter(n = MAX_SEEDS) {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let i = 0; i < n; i++) { const x = 28 + r() * 264; out.push({ x, y: (x > 114 && x < 206 ? 176 : 158) + r() * 16 }); }
  return out;
}
export const digits = (f) => ({ tens: f.t, ones: f.o >= 10 ? f.o : f.o });

export const cat = (i, f) => { if (f.mode === 'heap') return 'h'; const t = f.t * 10; if (i < t) return 't' + Math.floor(i / 10); return 'o'; };
