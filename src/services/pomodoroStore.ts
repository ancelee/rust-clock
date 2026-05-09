import type { PomodoroRecord } from '@/types/pomodoro';

const STORE_KEY = 'pomodoro_records';

let isTauriAvailable = false;

try {
  isTauriAvailable = typeof window !== 'undefined' && !!(window as any).__TAURI__;
} catch {
  isTauriAvailable = false;
}

async function getRecordsFromStorage(): Promise<PomodoroRecord[]> {
  if (isTauriAvailable) {
    const { Store } = await import('@tauri-apps/plugin-store');
    const store = await Store.load('pomodoro_records.json');
    const records = await store.get<PomodoroRecord[]>(STORE_KEY);
    return records || [];
  } else {
    const data = localStorage.getItem(STORE_KEY);
    return data ? JSON.parse(data) : [];
  }
}

async function saveRecordsToStorage(records: PomodoroRecord[]): Promise<void> {
  if (isTauriAvailable) {
    const { Store } = await import('@tauri-apps/plugin-store');
    const store = await Store.load('pomodoro_records.json');
    await store.set(STORE_KEY, records);
    await store.save();
  } else {
    localStorage.setItem(STORE_KEY, JSON.stringify(records));
  }
}

export async function getRecords(): Promise<PomodoroRecord[]> {
  return await getRecordsFromStorage();
}

export async function addRecord(record: Omit<PomodoroRecord, 'id'>): Promise<PomodoroRecord> {
  const records = await getRecordsFromStorage();
  
  const newRecord: PomodoroRecord = {
    ...record,
    id: Date.now().toString(),
  };
  
  records.push(newRecord);
  await saveRecordsToStorage(records);
  
  return newRecord;
}

export async function updateRecord(id: string, updates: Partial<PomodoroRecord>): Promise<PomodoroRecord | null> {
  const records = await getRecordsFromStorage();
  
  const index = records.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  records[index] = { ...records[index], ...updates };
  await saveRecordsToStorage(records);
  
  return records[index];
}

export async function deleteRecord(id: string): Promise<boolean> {
  const records = await getRecordsFromStorage();
  
  const initialLength = records.length;
  const filtered = records.filter(r => r.id !== id);
  
  if (filtered.length === initialLength) return false;
  
  await saveRecordsToStorage(filtered);
  
  return true;
}

export async function clearRecords(): Promise<void> {
  await saveRecordsToStorage([]);
}
