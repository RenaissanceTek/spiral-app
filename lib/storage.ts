import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Factor } from './factors';

export type DailyEntry = {
  date: string;
  values: Record<string, number | boolean>;
};

const KEYS = {
  onboarded: 'spiral:v1:onboarded',
  factors: 'spiral:v1:factors',
  entries: 'spiral:v1:entries',
};

export async function getOnboarded(): Promise<boolean> {
  const v = await AsyncStorage.getItem(KEYS.onboarded);
  return v === '1';
}

export async function setOnboarded(v: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboarded, v ? '1' : '0');
}

export async function getFactors(): Promise<Factor[]> {
  const raw = await AsyncStorage.getItem(KEYS.factors);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Factor[];
  } catch {
    return [];
  }
}

export async function setFactors(factors: Factor[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.factors, JSON.stringify(factors));
}

export async function getEntries(): Promise<DailyEntry[]> {
  const raw = await AsyncStorage.getItem(KEYS.entries);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DailyEntry[];
  } catch {
    return [];
  }
}

export async function setEntries(entries: DailyEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.entries, JSON.stringify(entries));
}

export async function upsertEntry(entry: DailyEntry): Promise<void> {
  const entries = await getEntries();
  const idx = entries.findIndex((e) => e.date === entry.date);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  entries.sort((a, b) => (a.date < b.date ? -1 : 1));
  await setEntries(entries);
}

export async function resetAll(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.onboarded, KEYS.factors, KEYS.entries]);
}

export async function exportJson(): Promise<string> {
  const [onboarded, factors, entries] = await Promise.all([
    getOnboarded(),
    getFactors(),
    getEntries(),
  ]);
  return JSON.stringify({ onboarded, factors, entries }, null, 2);
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function last30DatesIso(): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    out.push(`${y}-${m}-${day}`);
  }
  return out;
}
