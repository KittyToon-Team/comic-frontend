// Cài đặt hiển thị khi đọc, lưu trên trình duyệt.
const KEY = "kittytoon-reader-settings";
const DEFAULTS = { brightness: 100, warmth: 0 };

const clamp = (value, min, max, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function loadReaderSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      brightness: clamp(saved.brightness, 40, 120, DEFAULTS.brightness),
      warmth: clamp(saved.warmth, 0, 60, DEFAULTS.warmth),
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveReaderSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Trình duyệt chặn lưu trữ: bỏ qua
  }
}
