/**
 * services/storage.js
 *
 * Local storage layer using AsyncStorage.
 * Structured for easy swap to Supabase or any backend later.
 * All public methods return { data, error } to mirror Supabase API shape.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ENTRIES: '@budget_tracker:entries',
  SETTINGS: '@budget_tracker:settings',
};

// ─── Default Settings ───────────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  targetAmount: 500,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const safeRead = async (key) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

const safeWrite = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
};

// ─── Entries ─────────────────────────────────────────────────────────────────

/**
 * Get all entries, sorted newest first.
 * @returns {{ data: Entry[] | null, error: string | null }}
 */
export const getAllEntries = async () => {
  try {
    const entries = (await safeRead(KEYS.ENTRIES)) || [];
    const sorted = [...entries].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    return { data: sorted, error: null };
  } catch (e) {
    return { data: null, error: e.message };
  }
};

/**
 * Add a new entry.
 * @param {{ date: string, amount: number, notes: string }} entry
 * @returns {{ data: Entry | null, error: string | null }}
 */
export const addEntry = async ({ date, amount, notes }) => {
  try {
    const existing = (await safeRead(KEYS.ENTRIES)) || [];

    const newEntry = {
      id: Date.now().toString(),
      date,           // ISO date string: "YYYY-MM-DD"
      amount: Number(amount),
      notes: notes?.trim() || '',
      createdAt: new Date().toISOString(),
    };

    const updated = [newEntry, ...existing];
    const ok = await safeWrite(KEYS.ENTRIES, updated);

    if (!ok) throw new Error('Failed to save entry');
    return { data: newEntry, error: null };
  } catch (e) {
    return { data: null, error: e.message };
  }
};

/**
 * Delete an entry by id.
 * @param {string} id
 * @returns {{ success: boolean, error: string | null }}
 */
export const deleteEntry = async (id) => {
  try {
    const existing = (await safeRead(KEYS.ENTRIES)) || [];
    const updated = existing.filter((e) => e.id !== id);
    const ok = await safeWrite(KEYS.ENTRIES, updated);

    if (!ok) throw new Error('Failed to delete entry');
    return { success: true, error: null };
  } catch (e) {
    return { success: false, error: e.message };
  }
};

// ─── Settings ─────────────────────────────────────────────────────────────────

/**
 * Get app settings.
 * @returns {{ data: Settings, error: string | null }}
 */
export const getSettings = async () => {
  try {
    const saved = await safeRead(KEYS.SETTINGS);
    return { data: { ...DEFAULT_SETTINGS, ...saved }, error: null };
  } catch (e) {
    return { data: DEFAULT_SETTINGS, error: e.message };
  }
};

/**
 * Update settings (partial update supported).
 * @param {Partial<Settings>} updates
 * @returns {{ data: Settings | null, error: string | null }}
 */
export const updateSettings = async (updates) => {
  try {
    const current = (await safeRead(KEYS.SETTINGS)) || DEFAULT_SETTINGS;
    const merged = { ...current, ...updates };
    const ok = await safeWrite(KEYS.SETTINGS, merged);

    if (!ok) throw new Error('Failed to save settings');
    return { data: merged, error: null };
  } catch (e) {
    return { data: null, error: e.message };
  }
};

// ─── Dev Utility ─────────────────────────────────────────────────────────────

/** Wipe all data. For dev/testing only. */
export const clearAllData = async () => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};
