import {
  DATASET_ENDPOINT,
  SAMPLE_DATASETS,
  type DatasetRecord,
} from '../data/database'

const DB_NAME = 'kotlin_studio_datasets'
const DB_VERSION = 1
const STORE_DATASETS = 'datasets'
const STORE_BLOBS = 'blobs'
const STORE_META = 'meta'

const memoryRecords = new Map<string, DatasetRecord>()
const memoryBlobs = new Map<string, Blob>()
let memorySeeded = false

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
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Unable to open IndexedDB.'))
  })
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'))
  })
}

function waitForTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'))
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'))
  })
}

async function seedIfNeeded(db: IDBDatabase): Promise<void> {
  const metaTx = db.transaction(STORE_META, 'readonly')
  const seededFlag = await requestToPromise<{ key: string; value: boolean } | undefined>(
    metaTx.objectStore(STORE_META).get('seeded'),
  )
  await waitForTransaction(metaTx)

  if (seededFlag?.value) return

  const tx = db.transaction([STORE_DATASETS, STORE_BLOBS, STORE_META], 'readwrite')
  const datasetsStore = tx.objectStore(STORE_DATASETS)
  const blobsStore = tx.objectStore(STORE_BLOBS)
  const metaStore = tx.objectStore(STORE_META)

  for (const sample of SAMPLE_DATASETS) {
    const blob = new Blob([sample.content], { type: sample.record.mimeType })
    const record: DatasetRecord = {
      ...sample.record,
      sizeBytes: blob.size,
      storage: 'indexeddb',
    }
    datasetsStore.put(record)
    blobsStore.put({ id: record.id, blob })
  }

  metaStore.put({ key: 'seeded', value: true })
  await waitForTransaction(tx)
}

function ensureMemorySeeded(): void {
  if (memorySeeded) return
  memorySeeded = true
  for (const sample of SAMPLE_DATASETS) {
    const blob = new Blob([sample.content], { type: sample.record.mimeType })
    const record: DatasetRecord = {
      ...sample.record,
      sizeBytes: blob.size,
      storage: 'memory',
    }
    memoryRecords.set(record.id, record)
    memoryBlobs.set(record.id, blob)
  }
}

export interface LoadDatasetsResult {
  datasets: DatasetRecord[]
  mode: 'indexeddb' | 'memory'
}

export async function listDatasets(): Promise<LoadDatasetsResult> {
  if (!isIndexedDbAvailable()) {
    ensureMemorySeeded()
    return {
      datasets: sortByNewest(Array.from(memoryRecords.values())),
      mode: 'memory',
    }
  }

  try {
    const db = await openDatabase()
    await seedIfNeeded(db)
    const tx = db.transaction(STORE_DATASETS, 'readonly')
    const records = await requestToPromise<DatasetRecord[]>(
      tx.objectStore(STORE_DATASETS).getAll(),
    )
    await waitForTransaction(tx)
    db.close()
    return { datasets: sortByNewest(records), mode: 'indexeddb' }
  } catch {
    ensureMemorySeeded()
    return {
      datasets: sortByNewest(Array.from(memoryRecords.values())),
      mode: 'memory',
    }
  }
}

function sortByNewest(records: DatasetRecord[]): DatasetRecord[] {
  return [...records].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  )
}

export async function saveDataset(
  record: DatasetRecord,
  blob: Blob,
): Promise<DatasetRecord> {
  if (!isIndexedDbAvailable()) {
    const stored: DatasetRecord = { ...record, storage: 'memory' }
    memoryRecords.set(stored.id, stored)
    memoryBlobs.set(stored.id, blob)
    return stored
  }

  try {
    const db = await openDatabase()
    const tx = db.transaction([STORE_DATASETS, STORE_BLOBS], 'readwrite')
    tx.objectStore(STORE_DATASETS).put(record)
    tx.objectStore(STORE_BLOBS).put({ id: record.id, blob })
    await waitForTransaction(tx)
    db.close()
    return record
  } catch {
    const stored: DatasetRecord = { ...record, storage: 'memory' }
    memoryRecords.set(stored.id, stored)
    memoryBlobs.set(stored.id, blob)
    return stored
  }
}

export async function updateDatasetMetadata(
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
    const existing = await requestToPromise<DatasetRecord | undefined>(store.get(id))
    if (!existing) {
      await waitForTransaction(tx)
      db.close()
      return null
    }
    const updated: DatasetRecord = { ...existing, ...patch }
    store.put(updated)
    await waitForTransaction(tx)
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

export async function getDatasetBlob(id: string): Promise<Blob | null> {
  if (!isIndexedDbAvailable()) {
    return memoryBlobs.get(id) ?? null
  }

  try {
    const db = await openDatabase()
    const tx = db.transaction(STORE_BLOBS, 'readonly')
    const entry = await requestToPromise<{ id: string; blob: Blob } | undefined>(
      tx.objectStore(STORE_BLOBS).get(id),
    )
    await waitForTransaction(tx)
    db.close()
    return entry?.blob ?? memoryBlobs.get(id) ?? null
  } catch {
    return memoryBlobs.get(id) ?? null
  }
}

export async function deleteDataset(id: string): Promise<void> {
  memoryRecords.delete(id)
  memoryBlobs.delete(id)

  if (!isIndexedDbAvailable()) return

  try {
    const db = await openDatabase()
    const tx = db.transaction([STORE_DATASETS, STORE_BLOBS], 'readwrite')
    tx.objectStore(STORE_DATASETS).delete(id)
    tx.objectStore(STORE_BLOBS).delete(id)
    await waitForTransaction(tx)
    db.close()
  } catch {
    // Already removed from memory map
  }
}

export async function getStorageEstimate(): Promise<{
  usage: number
  quota: number
} | null> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.estimate !== 'function'
  ) {
    return null
  }
  try {
    const estimate = await navigator.storage.estimate()
    return {
      usage: estimate.usage ?? 0,
      quota: estimate.quota ?? 0,
    }
  } catch {
    return null
  }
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

export async function uploadDatasetToRemote(
  record: DatasetRecord,
  file: File,
): Promise<{ remoteUrl?: string }> {
  if (!DATASET_ENDPOINT) {
    throw new Error('Remote dataset endpoint is not configured.')
  }

  const formData = new FormData()
  formData.append('file', file, file.name)
  formData.append(
    'metadata',
    JSON.stringify({
      id: record.id,
      name: record.name,
      description: record.description,
      category: record.category,
      format: record.format,
      version: record.version,
      license: record.license,
      tags: record.tags,
      rowCount: record.rowCount,
      columnCount: record.columnCount,
      columns: record.columns,
    }),
  )

  const response = await fetch(DATASET_ENDPOINT, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error(`Remote upload failed with status ${response.status}.`)
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    const payload = (await response.json()) as { url?: string; remoteUrl?: string }
    return { remoteUrl: payload.remoteUrl || payload.url }
  }

  return {}
}

export function createDatasetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ds-${crypto.randomUUID()}`
  }
  return `ds-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
