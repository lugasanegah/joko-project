import type { CoreStats } from './types';

export const STAT_KEYS = ['uang', 'rakyat', 'kuasa', 'chaos'] as const;
export interface Impact {
  before: CoreStats;
  after: CoreStats;
  delta: CoreStats;
  note: string;
}

export function measureImpact(stats: CoreStats, requested: Partial<CoreStats>): Impact {
  const before = { ...stats };
  const after = { ...stats };
  const delta = { ...stats };
  for (const key of STAT_KEYS) {
    after[key] = Math.min(100, Math.max(0, before[key] + (requested[key] ?? 0)));
    delta[key] = after[key] - before[key];
  }

  // A fully saturated choice spends effort or shifts public pressure.
  let note = '';
  if (STAT_KEYS.every(key => delta[key] === 0)) {
    if ((requested.chaos ?? 0) > 0 || (requested.rakyat ?? 0) < 0) {
      if (before.rakyat > 0) {
        delta.rakyat = -1;
        note = 'Tekanan bertambah. Dukungan warga berkurang.';
      } else if (before.kuasa > 0) {
        delta.kuasa = -1;
        note = 'Tanpa dukungan warga, pengaruh Joko melemah.';
      } else if (before.uang > 0) {
        delta.uang = -1;
        note = 'Joko menanggung biaya pengamanan.';
      } else {
        delta.chaos = before.chaos === 100 ? -1 : 1;
        note = delta.chaos < 0 ? 'Warga turun tangan untuk meredakan ketegangan.' : 'Keadaan kian tegang.';
      }
    } else if (before.chaos > 0) {
      delta.chaos = -Math.min(2, before.chaos);
      note = 'Status utama mencapai batas. Suasana mulai reda.';
    } else if (before.uang > 0) {
      delta.uang = -1;
      note = 'Ada biaya untuk menjalankan keputusan ini.';
    } else {
      delta.chaos = 1;
      note = 'Kas kosong membuat pelaksanaan tersendat.';
    }
    for (const key of STAT_KEYS) after[key] = before[key] + delta[key];
  }
  return { before, after, delta, note };
}
