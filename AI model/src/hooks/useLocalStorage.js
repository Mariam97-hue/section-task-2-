import { useEffect, useState } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

/**
 * Works like useState, but the value is saved to LocalStorage on every change
 * and restored after a page refresh.
 *
 * @param {string} key  storage key
 * @param {*|function} initialValue  value (or function returning it) used when nothing is stored yet
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = loadFromStorage(key, undefined);
    if (stored !== undefined) return stored;
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  useEffect(() => {
    saveToStorage(key, value);
  }, [key, value]);

  return [value, setValue];
}
