import type { Store } from '../model/types';
import { seed } from '../model/demo';
export const financeStorageKey = 'mynance-demo-v1';
export const explorationStorageKey = 'mynance-exploring';
export function loadFinance(): Store {
  try {
    const value = localStorage.getItem(financeStorageKey);
    return value ? JSON.parse(value) : seed();
  } catch {
    return seed();
  }
}
export function saveFinance(data: Store) {
  localStorage.setItem(financeStorageKey, JSON.stringify(data));
}
export function hasFinance() {
  return !!localStorage.getItem(financeStorageKey);
}
export function isExploring() {
  return !!localStorage.getItem(explorationStorageKey);
}
export function exploreDemo() {
  localStorage.setItem(explorationStorageKey, 'true');
}
