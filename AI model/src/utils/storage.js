// All keys are prefixed so we never collide with other apps on localhost.
const PREFIX = 'sms_';

/**
 * Read and parse a JSON value from LocalStorage.
 * Returns `fallback` when the key is missing or the value is corrupted.
 */
export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Serialize and save a value to LocalStorage. */
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (error) {
    // Storage can fail when it is full or disabled (e.g. private mode).
    console.warn(`Could not save "${key}" to LocalStorage`, error);
  }
}
