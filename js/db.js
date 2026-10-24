// Tiny IndexedDB key-value store for voice recordings (Blobs). Stays on the device.
const DB = 'ladove-kralovstvo';
const STORE = 'rec';
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) { reject(e); }
  });
  return dbp;
}

function tx(mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
  }));
}

// Cache of existing keys so games can check synchronously
const keys = new Set();
export async function initDB() {
  try {
    const all = await tx('readonly', (s) => s.getAllKeys());
    (all || []).forEach((k) => keys.add(k));
  } catch { /* IndexedDB unavailable: recordings disabled */ }
}
export const hasRec = (key) => keys.has(key);
export const recKeys = () => [...keys];

export async function putRec(key, blob) {
  await tx('readwrite', (s) => s.put(blob, key));
  keys.add(key);
}
export async function getRec(key) {
  if (!keys.has(key)) return null;
  try { return await tx('readonly', (s) => s.get(key)); } catch { return null; }
}
export async function delRec(key) {
  await tx('readwrite', (s) => s.delete(key));
  keys.delete(key);
}
