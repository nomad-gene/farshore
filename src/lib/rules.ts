// Game rules, tunable by env so the demo can use short waves.
const num = (v: string | undefined, d: number) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);

export const RULES = {
  maxBody: 500,
  maxNote: 100,
  maxReaders: 5,
  pickupsPerDay: num(process.env.PICKUPS_PER_DAY, 3),
  floatsPerDay: num(process.env.FLOATS_PER_DAY, 3),
  waveMinSec: num(process.env.WAVE_MIN_SEC, 10 * 60),
  waveMaxSec: num(process.env.WAVE_MAX_SEC, 3 * 60 * 60),
  // A held bottle the reader walked away from drifts again after this long.
  holdTimeoutSec: num(process.env.HOLD_TIMEOUT_SEC, 60 * 60),
  lighthouseAfterSec: num(process.env.LIGHTHOUSE_AFTER_SEC, 48 * 60 * 60),
  reportsToHide: 3,
};

export function waveSeconds() {
  const { waveMinSec: a, waveMaxSec: b } = RULES;
  return Math.round(a + Math.random() * Math.max(0, b - a));
}

export function detectLang(text: string): string {
  if (/[\uac00-\ud7a3]/.test(text)) return "ko";
  if (/[\u3040-\u30ff]/.test(text)) return "ja";
  if (/[\u4e00-\u9fff]/.test(text)) return "zh";
  if (/[\u0400-\u04ff]/.test(text)) return "ru";
  if (/[\u0600-\u06ff]/.test(text)) return "ar";
  return "en";
}
