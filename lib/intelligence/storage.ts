const STORAGE_PREFIX = 'atlas_os_';

export function saveToLocalStorage(key: string, data: unknown): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
  } catch {
  }
}

export function loadFromLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
  }
  return fallback;
}

export function removeFromLocalStorage(key: string): void {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {
  }
}

export function clearAllLocalStorage(): void {
  try {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(STORAGE_PREFIX));
    keys.forEach(k => localStorage.removeItem(k));
  } catch {
  }
}

interface PersistableStore {
  tasks?: unknown;
  notes?: unknown;
  goals?: unknown;
  projects?: unknown;
  skills?: unknown;
  phases?: unknown;
  activities?: unknown;
  settings?: unknown;
}

export function persistAllStores(data: PersistableStore): void {
  for (const [key, value] of Object.entries(data)) {
    saveToLocalStorage(key, value);
  }
}

export function restoreAllStores(): PersistableStore {
  const keys = ['tasks', 'notes', 'goals', 'projects', 'skills', 'phases', 'activities', 'settings'] as const;
  const result: PersistableStore = {};
  for (const key of keys) {
    const data = loadFromLocalStorage<unknown>(key, null);
    if (data !== null) result[key] = data;
  }
  return result;
}

export function getLocalStorageSize(): string {
  try {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(STORAGE_PREFIX));
    const totalBytes = keys.reduce((sum, k) => sum + (localStorage.getItem(k)?.length || 0), 0);
    return `${(totalBytes / 1024).toFixed(1)} KB`;
  } catch {
    return '0 KB';
  }
}
