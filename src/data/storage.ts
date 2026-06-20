// src/data/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RecoveryProfile, CravingEntry, JournalEntry } from './types';
import { encrypt, decrypt } from './encryption';

const KEYS = {
  PROFILES: '@recovery_profiles',
  CRAVINGS: '@cravings',
  JOURNAL: '@journal',
};

// --- Profiles ---

export async function getProfiles(): Promise<RecoveryProfile[]> {
  const raw = await AsyncStorage.getItem(KEYS.PROFILES);
  if (!raw) return [];
  try {
    const decrypted = await decrypt(raw);
    return JSON.parse(decrypted);
  } catch {
    // If decryption fails (e.g. data was written before encryption was added),
    // try parsing as plain JSON for backward compatibility
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
}

export async function saveProfile(profile: RecoveryProfile): Promise<void> {
  const profiles = await getProfiles();
  const idx = profiles.findIndex(p => p.id === profile.id);
  if (idx >= 0) {
    profiles[idx] = profile;
  } else {
    profiles.push(profile);
  }
  const json = JSON.stringify(profiles);
  const encrypted = await encrypt(json);
  await AsyncStorage.setItem(KEYS.PROFILES, encrypted);
}

export async function deleteProfile(id: string): Promise<void> {
  const profiles = await getProfiles().then(p => p.filter(x => x.id !== id));
  const encrypted = await encrypt(JSON.stringify(profiles));
  await AsyncStorage.setItem(KEYS.PROFILES, encrypted);

  // Also clean up related cravings and journal entries
  const cravings = await getCravings().then(c => c.filter(x => x.profileId !== id));
  const journal = await getJournalEntries().then(j => j.filter(x => x.profileId !== id));
  await AsyncStorage.setItem(KEYS.CRAVINGS, await encrypt(JSON.stringify(cravings)));
  await AsyncStorage.setItem(KEYS.JOURNAL, await encrypt(JSON.stringify(journal)));

  // Clean up notification tracking
  await AsyncStorage.removeItem(`@last_notified_${id}`);
}

// --- Cravings ---

export async function getCravings(): Promise<CravingEntry[]> {
  const raw = await AsyncStorage.getItem(KEYS.CRAVINGS);
  if (!raw) return [];
  try {
    const decrypted = await decrypt(raw);
    return JSON.parse(decrypted);
  } catch {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
}

export async function getCravingsForProfile(profileId: string): Promise<CravingEntry[]> {
  const all = await getCravings();
  return all.filter(c => c.profileId === profileId).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export async function saveCraving(entry: CravingEntry): Promise<void> {
  const cravings = await getCravings();
  cravings.push(entry);
  const encrypted = await encrypt(JSON.stringify(cravings));
  await AsyncStorage.setItem(KEYS.CRAVINGS, encrypted);
}

// --- Journal ---

export async function getJournalEntries(): Promise<JournalEntry[]> {
  const raw = await AsyncStorage.getItem(KEYS.JOURNAL);
  if (!raw) return [];
  try {
    const decrypted = await decrypt(raw);
    return JSON.parse(decrypted);
  } catch {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
}

export async function getJournalForProfile(profileId: string): Promise<JournalEntry[]> {
  const all = await getJournalEntries();
  return all.filter(j => j.profileId === profileId).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export async function saveJournalEntry(entry: JournalEntry): Promise<void> {
  const entries = await getJournalEntries();
  entries.push(entry);
  const encrypted = await encrypt(JSON.stringify(entries));
  await AsyncStorage.setItem(KEYS.JOURNAL, encrypted);
}

// --- Streak calculation ---

export function getStreakDays(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getStreakHours(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60));
}

export function getStreakMinutes(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60));
}

export function formatStreak(startDate: string): string {
  const start = new Date(startDate);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  } else {
    return `${minutes}m ${seconds}s`;
  }
}
