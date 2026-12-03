export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, value) => clamp((value - a) / (b - a), 0, 1);
export const smoothstep = (t) => t * t * (3 - 2 * t);
export const positiveModulo = (value, length) => ((value % length) + length) % length;

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--.---';
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  return `${minutes}:${rest.toFixed(3).padStart(6, '0')}`;
}

export function formatGap(seconds) {
  if (!Number.isFinite(seconds)) return '--';
  if (Math.abs(seconds) < 0.05) return '±0.0';
  return `${seconds > 0 ? '+' : '−'}${Math.abs(seconds).toFixed(1)}`;
}

export function createSeededRandom(seedText) {
  let seed = 2166136261;
  for (const char of String(seedText)) {
    seed ^= char.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }
  return () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash01(text) {
  return createSeededRandom(text)();
}

export function chooseSeeded(random, items) {
  return items[Math.floor(random() * items.length) % items.length];
}
