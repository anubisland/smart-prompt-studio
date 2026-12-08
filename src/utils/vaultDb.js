const DB_NAME = 'anubisland_smart_vault_v1';
const DB_VERSION = 1;
const STORE_META = 'meta';
const STORE_PAYLOAD = 'payloads';
const LEGACY_KEY = 'anubisland_smart_prompt_history_v1';
const MIGRATED_FLAG = 'anubisland_vault_migrated_v1';

function openVaultDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_META)) {
        const metaStore = db.createObjectStore(STORE_META, { keyPath: 'id' });
        metaStore.createIndex('workflowId', 'workflowId', { unique: false });
        metaStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_PAYLOAD)) {
        db.createObjectStore(STORE_PAYLOAD, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function makeSnippet(text = '') {
  return text
    .replace(/\[LAYOUT:[^\]]+\]/g, '')
    .replace(/[#>*`|_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export async function migrateLegacyHistory() {
  try {
    if (localStorage.getItem(MIGRATED_FLAG)) return;
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const items = JSON.parse(raw);
      if (Array.isArray(items) && items.length > 0) {
        for (const item of items) {
          await saveVaultItem({
            id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            workflowId: item.workflowId || 'lectures',
            title: item.title || 'عمل محفوظ',
            response: item.response || '',
            viewMode: item.viewMode || 'document',
            designConfig: item.designConfig || null,
            starred: Boolean(item.starred),
            createdAtLabel: item.createdAt || ''
          });
        }
      }
    }
    localStorage.setItem(MIGRATED_FLAG, '1');
  } catch {
    // ignore migration errors gracefully
  }
}

export async function listVaultMeta() {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const store = tx.objectStore(STORE_META);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getVaultPayload(id) {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PAYLOAD, 'readonly');
    const req = tx.objectStore(STORE_PAYLOAD).get(id);
    req.onsuccess = () => resolve(req.result?.response || '');
    req.onerror = () => reject(req.error);
  });
}

export async function saveVaultItem({
  id,
  workflowId,
  title,
  response,
  viewMode,
  designConfig,
  starred = false,
  createdAtLabel = ''
}) {
  const db = await openVaultDb();
  const now = Date.now();
  const itemId = id || `${now}-${Math.random().toString(36).slice(2, 7)}`;
  const safeResponse = response || '';
  const sizeBytes = new Blob([safeResponse]).size;

  const metaRecord = {
    id: itemId,
    workflowId,
    title: (title || '').trim() || 'Untitled',
    snippet: makeSnippet(safeResponse),
    viewMode: viewMode || 'document',
    designConfig: designConfig || null,
    starred: Boolean(starred),
    createdAt: now,
    updatedAt: now,
    createdAtLabel,
    sizeBytes
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_PAYLOAD], 'readwrite');
    tx.objectStore(STORE_META).put(metaRecord);
    tx.objectStore(STORE_PAYLOAD).put({ id: itemId, response: safeResponse });
    tx.oncomplete = () => resolve(metaRecord);
    tx.onerror = () => reject(tx.error);
  });
}

export async function toggleVaultStar(id) {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    const store = tx.objectStore(STORE_META);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      if (!rec) {
        resolve(null);
        return;
      }
      rec.starred = !rec.starred;
      store.put(rec);
      tx.oncomplete = () => resolve(rec);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function renameVaultItem(id, newTitle) {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    const store = tx.objectStore(STORE_META);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      if (!rec) {
        resolve(null);
        return;
      }
      rec.title = newTitle.trim() || rec.title;
      rec.updatedAt = Date.now();
      store.put(rec);
      tx.oncomplete = () => resolve(rec);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function deleteVaultItem(id) {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_PAYLOAD], 'readwrite');
    tx.objectStore(STORE_META).delete(id);
    tx.objectStore(STORE_PAYLOAD).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function exportVaultBackup() {
  const db = await openVaultDb();
  const [metas, payloads] = await Promise.all([
    new Promise((resolve, reject) => {
      const req = db.transaction(STORE_META, 'readonly').objectStore(STORE_META).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    }),
    new Promise((resolve, reject) => {
      const req = db.transaction(STORE_PAYLOAD, 'readonly').objectStore(STORE_PAYLOAD).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    })
  ]);

  const payloadMap = new Map(payloads.map((p) => [p.id, p.response]));
  const items = metas.map((m) => ({
    ...m,
    response: payloadMap.get(m.id) || ''
  }));

  return {
    app: 'Anubisland Smart Prompt Bridge',
    version: 1,
    exportedAt: new Date().toISOString(),
    count: items.length,
    items
  };
}

export async function importVaultBackup(backupObj) {
  if (!backupObj || !Array.isArray(backupObj.items)) {
    throw new Error('INVALID_BACKUP');
  }
  let importedCount = 0;
  for (const item of backupObj.items) {
    if (!item || !item.response) continue;
    await saveVaultItem({
      id: item.id,
      workflowId: item.workflowId || 'lectures',
      title: item.title || 'Imported Work',
      response: item.response,
      viewMode: item.viewMode || 'document',
      designConfig: item.designConfig || null,
      starred: Boolean(item.starred),
      createdAtLabel: item.createdAtLabel || ''
    });
    importedCount++;
  }
  return importedCount;
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
