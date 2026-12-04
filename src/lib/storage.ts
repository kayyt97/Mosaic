const PREFIX = "mosaic.v1.";

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore quota / private mode failures; the UI still works in-session.
  }
}

export function clearKey(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

export function hasKey(key: string): boolean {
  try {
    return localStorage.getItem(PREFIX + key) != null;
  } catch {
    return false;
  }
}
