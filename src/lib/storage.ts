// Persistence: app data lives in IndexedDB, and we ask the browser to mark
// the origin's storage as persistent (Storage API) so it isn't evicted.

const DB = "bid-buddy";
const STORE = "kv";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let dbPromise: Promise<IDBDatabase> | null = null;
const db = () => (dbPromise ??= open());

export async function getItem<T>(key: string): Promise<T | undefined> {
  try {
    const d = await db();
    return await new Promise((resolve, reject) => {
      const req = d.transaction(STORE).objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const raw = localStorage.getItem(`${DB}.${key}`);
    return raw ? (JSON.parse(raw) as T) : undefined;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    const d = await db();
    await new Promise<void>((resolve, reject) => {
      const tx = d.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(`${DB}.${key}`, JSON.stringify(value));
  }
}

export type PersistState = "persistent" | "best-effort" | "unsupported";

/** Asks for persistent storage. Browsers may grant it silently (e.g. once installed). */
export async function requestPersistence(): Promise<PersistState> {
  if (!navigator.storage?.persist) return "unsupported";
  if (await navigator.storage.persisted()) return "persistent";
  return (await navigator.storage.persist()) ? "persistent" : "best-effort";
}

export async function persistenceState(): Promise<PersistState> {
  if (!navigator.storage?.persisted) return "unsupported";
  return (await navigator.storage.persisted()) ? "persistent" : "best-effort";
}
