import {
  GITHUB_DATASET_CONFIG,
  type DatasetManifest,
  type DatasetRecord,
} from '../data/database'

const DB_NAME = 'kotlin_studio_datasets_v2'
const DB_VERSION = 1
const STORE_DATASETS = 'datasets'
const STORE_BLOBS = 'blobs'

const PASSWORD_HASH_KEY = 'kotlin_studio_upload_pw_hash'
const SESSION_UNLOCK_KEY = 'kotlin_studio_upload_unlocked'

const memoryRecords = new Map<string, DatasetRecord>()
const memoryBlobs = new Map<string, Blob>()

function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined'
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_DATASETS)) {
        db.createObjectStore(STORE_DATASETS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Unable to open IndexedDB.'))
  })
}

function reqPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'))
  })
}

function waitTx(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'))
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'))
  })
}

function sortByNewest(records: DatasetRecord[]): DatasetRecord[] {
  return [...records].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  )
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`kotlin-studio::${password}`)
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable (e.g. insecure HTTP)
  let h = 2166136261
  for (let i = 0; i < data.length; i++) {
    h ^= data[i]
    h = Math.imul(h, 16777619)
  }
  return `fnv-${(h >>> 0).toString(16)}`
}

export function hasUploadPassword(): boolean {
  try {
    return Boolean(window.localStorage.getItem(PASSWORD_HASH_KEY))
  } catch {
    return false
  }
}

export async function setUploadPassword(password: string): Promise<void> {
  const hash = await hashPassword(password)
  try {
    window.localStorage.setItem(PASSWORD_HASH_KEY, hash)
    window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1')
  } catch {
    // Ignore restricted storage
  }
}

const DOWNLOAD_PASSWORD_HASH =
  'b57b0c1b33a66b9929922b7cbc53f5f6831cd09f1a8ea14809da77bb6dc9c951'

export async function verifyDownloadPassword(password: string): Promise<boolean> {
  const data = new TextEncoder().encode(`kotlin-studio-download::${password}`)
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', data)
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
    return hex === DOWNLOAD_PASSWORD_HASH
  }
  return false
}

export async function verifyUploadPassword(password: string): Promise<boolean> {
  try {
    const saved = window.localStorage.getItem(PASSWORD_HASH_KEY)
    if (!saved) return false
    const candidate = await hashPassword(password)
    const ok = candidate === saved
    if (ok) {
      window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1')
    }
    return ok
  } catch {
    return false
  }
}

export function isSessionUnlocked(): boolean {
  try {
    return (
      hasUploadPassword() &&
      window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1'
    )
  } catch {
    return false
  }
}

export function lockUploadSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_UNLOCK_KEY)
  } catch {
    // Ignore
  }
}

export function resetUploadPassword(): void {
  try {
    window.localStorage.removeItem(PASSWORD_HASH_KEY)
    window.sessionStorage.removeItem(SESSION_UNLOCK_KEY)
  } catch {
    // Ignore
  }
}

export async function loadAllDatasets(): Promise<DatasetRecord[]> {
  let publicRecords: DatasetRecord[] = []
  try {
    const res = await fetch(
      `${GITHUB_DATASET_CONFIG.publicManifestUrl}?t=${Date.now()}`,
      { cache: 'no-store' },
    )
    if (res.ok) {
      const payload = (await res.json()) as Partial<DatasetManifest>
      if (Array.isArray(payload.datasets)) {
        publicRecords = payload.datasets
      }
    }
  } catch {
    // Public manifest optional/offline
  }

  let localRecords: DatasetRecord[] = Array.from(memoryRecords.values())
  if (isIndexedDbAvailable()) {
    try {
      const db = await openDatabase()
      const tx = db.transaction(STORE_DATASETS, 'readonly')
      const stored = await reqPromise<DatasetRecord[]>(
        tx.objectStore(STORE_DATASETS).getAll(),
      )
      await waitTx(tx)
      db.close()
      localRecords = stored
    } catch {
      // Fallback to memory records
    }
  }

  const byId = new Map<string, DatasetRecord>()
  for (const r of publicRecords) byId.set(r.id, r)
  for (const r of localRecords) byId.set(r.id, r)
  return sortByNewest(Array.from(byId.values()))
}

export async function saveLocalDataset(
  record: DatasetRecord,
  blob: Blob,
): Promise<DatasetRecord> {
  if (!isIndexedDbAvailable()) {
    const mem: DatasetRecord = { ...record, storage: 'memory' }
    memoryRecords.set(mem.id, mem)
    memoryBlobs.set(mem.id, blob)
    return mem
  }

  try {
    const stored: DatasetRecord = { ...record, storage: 'indexeddb' }
    const db = await openDatabase()
    const tx = db.transaction([STORE_DATASETS, STORE_BLOBS], 'readwrite')
    tx.objectStore(STORE_DATASETS).put(stored)
    tx.objectStore(STORE_BLOBS).put({ id: stored.id, blob })
    await waitTx(tx)
    db.close()
    return stored
  } catch {
    const mem: DatasetRecord = { ...record, storage: 'memory' }
    memoryRecords.set(mem.id, mem)
    memoryBlobs.set(mem.id, blob)
    return mem
  }
}

export async function updateLocalDatasetMetadata(
  id: string,
  patch: Partial<
    Pick<
      DatasetRecord,
      'name' | 'description' | 'category' | 'tags' | 'version' | 'license' | 'isSample'
    >
  >,
): Promise<DatasetRecord | null> {
  if (!isIndexedDbAvailable()) {
    const existing = memoryRecords.get(id)
    if (!existing) return null
    const updated: DatasetRecord = { ...existing, ...patch }
    memoryRecords.set(id, updated)
    return updated
  }

  try {
    const db = await openDatabase()
    const tx = db.transaction(STORE_DATASETS, 'readwrite')
    const store = tx.objectStore(STORE_DATASETS)
    const existing = await reqPromise<DatasetRecord | undefined>(store.get(id))
    if (!existing) {
      await waitTx(tx)
      db.close()
      return null
    }
    const updated: DatasetRecord = { ...existing, ...patch }
    store.put(updated)
    await waitTx(tx)
    db.close()
    return updated
  } catch {
    const existing = memoryRecords.get(id)
    if (!existing) return null
    const updated: DatasetRecord = { ...existing, ...patch }
    memoryRecords.set(id, updated)
    return updated
  }
}

export async function deleteLocalDataset(id: string): Promise<void> {
  memoryRecords.delete(id)
  memoryBlobs.delete(id)

  if (!isIndexedDbAvailable()) return

  try {
    const db = await openDatabase()
    const tx = db.transaction([STORE_DATASETS, STORE_BLOBS], 'readwrite')
    tx.objectStore(STORE_DATASETS).delete(id)
    tx.objectStore(STORE_BLOBS).delete(id)
    await waitTx(tx)
    db.close()
  } catch {
    // Already removed from memory
  }
}

export async function getDatasetBlob(dataset: DatasetRecord): Promise<Blob | null> {
  if (memoryBlobs.has(dataset.id)) {
    return memoryBlobs.get(dataset.id) ?? null
  }

  if (isIndexedDbAvailable()) {
    try {
      const db = await openDatabase()
      const tx = db.transaction(STORE_BLOBS, 'readonly')
      const entry = await reqPromise<{ id: string; blob: Blob } | undefined>(
        tx.objectStore(STORE_BLOBS).get(dataset.id),
      )
      await waitTx(tx)
      db.close()
      if (entry?.blob) return entry.blob
    } catch {
      // Fall through to remote fetch
    }
  }

  if (dataset.downloadUrl) {
    try {
      const res = await fetch(dataset.downloadUrl, { cache: 'no-store' })
      if (res.ok) return await res.blob()
    } catch {
      // Ignore network error
    }
  }

  return null
}

export function createDatasetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ds-${crypto.randomUUID().slice(0, 12)}`
  }
  return `ds-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function exportManifestJson(datasets: DatasetRecord[]): string {
  const sanitized = datasets.map(({ previewRows, previewText, ...meta }) => ({
    ...meta,
    hasInlinePreview: Boolean(previewRows?.length || previewText),
  }))
  return JSON.stringify(
    {
      studio: 'KOTLIN STUDIO',
      exportedAt: new Date().toISOString(),
      datasetCount: sanitized.length,
      datasets: sanitized,
    },
    null,
    2,
  )
}
