import { createSeedData } from '../data/seed.js';
import { migrate, normalizeSettings, sanitizeState, schemaVersion } from './schema.js';

export const storageKey = 'ledgerly:data';
const corruptKey = 'ledgerly:corrupt-backup';

function seedState(settings) {
  return { settings: normalizeSettings(settings), ...createSeedData() };
}

function safeStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadState() {
  const storage = safeStorage();
  const raw = storage?.getItem(storageKey);
  if (!raw) return { state: seedState(), notice: null };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Unexpected shape');
    const { state, dropped } = sanitizeState(migrate(parsed));
    return {
      state,
      notice: dropped > 0 ? `Recovered your data. ${dropped} damaged record${dropped === 1 ? ' was' : 's were'} skipped.` : null,
    };
  } catch {
    try {
      storage?.setItem(corruptKey, raw);
    } catch {
      /* storage full: the corrupt copy is not essential */
    }
    return { state: seedState(), notice: 'Saved data was unreadable, so demo data was loaded. A copy of the damaged data was kept.' };
  }
}

export function saveState(state) {
  const storage = safeStorage();
  if (!storage) return false;
  try {
    storage.setItem(storageKey, JSON.stringify({ version: schemaVersion, ...state, updatedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function createDemoState(settings) {
  return seedState(settings);
}
