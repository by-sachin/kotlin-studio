import {
  GITHUB_DATASET_CONFIG,
  type DatasetManifest,
  type DatasetRecord,
} from '../data/database'
import { sanitizeFileName } from './datasetParser'

const SESSION_TOKEN_KEY = 'kotlin_studio_owner_token'
const API_BASE = 'https://api.github.com'

export interface OwnerSession {
  login: string
  avatarUrl?: string
  token: string
}

interface GitHubUserResponse {
  login: string
  avatar_url?: string
}

interface GitHubRepoResponse {
  permissions?: {
    admin?: boolean
    push?: boolean
    pull?: boolean
  }
}

interface GitHubContentsResponse {
  sha: string
  content?: string
  encoding?: string
  download_url?: string
}

const sessionBlobCache = new Map<string, Blob>()

export function cacheSessionBlob(id: string, blob: Blob): void {
  sessionBlobCache.set(id, blob)
}

export function getCachedSessionBlob(id: string): Blob | null {
  return sessionBlobCache.get(id) ?? null
}

export function removeCachedSessionBlob(id: string): void {
  sessionBlobCache.delete(id)
}

export function readStoredOwnerToken(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY)
  } catch {
    return null
  }
}

export function storeOwnerToken(token: string): void {
  try {
    window.sessionStorage.setItem(SESSION_TOKEN_KEY, token)
  } catch {
    // Session storage disabled; caller keeps token in memory
  }
}

export function clearOwnerToken(): void {
  try {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY)
  } catch {
    // Ignore storage error
  }
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

function encodeRepoPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/')
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000
  const chunks: string[] = []
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize)
    chunks.push(String.fromCharCode(...slice))
  }
  return btoa(chunks.join(''))
}

function utf8ToBase64(text: string): string {
  const encoder = new TextEncoder()
  return bytesToBase64(encoder.encode(text))
}

function base64ToUtf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, '')
  const binary = atob(cleaned)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

async function fileToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer()
  return bytesToBase64(new Uint8Array(buffer))
}

function createEmptyManifest(): DatasetManifest {
  return {
    studio: 'KOTLIN STUDIO',
    updatedAt: new Date().toISOString(),
    version: 1,
    datasets: [],
  }
}

function sortByNewest(records: DatasetRecord[]): DatasetRecord[] {
  return [...records].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  )
}

export async function verifyOwnerToken(rawToken: string): Promise<OwnerSession> {
  const token = rawToken.trim()
  if (!token) {
    throw new Error('Please paste your GitHub Personal Access Token.')
  }

  const userRes = await fetch(`${API_BASE}/user`, {
    headers: authHeaders(token),
  })

  if (userRes.status === 401) {
    throw new Error('Invalid or expired GitHub token.')
  }
  if (!userRes.ok) {
    throw new Error(`GitHub authentication failed (${userRes.status}).`)
  }

  const user = (await userRes.json()) as GitHubUserResponse
  const expectedOwner = GITHUB_DATASET_CONFIG.owner.toLowerCase()

  if (user.login.toLowerCase() !== expectedOwner) {
    throw new Error(
      `Access denied. Only repository owner "${GITHUB_DATASET_CONFIG.owner}" can upload datasets (signed in as "${user.login}").`,
    )
  }

  const scopesHeader = userRes.headers.get('x-oauth-scopes')
  if (scopesHeader !== null) {
    const scopes = scopesHeader
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    if (!scopes.includes('repo') && !scopes.includes('public_repo')) {
      throw new Error(
        'This classic GitHub token is missing the "repo" (or "public_repo") scope required to upload datasets.',
      )
    }
  }

  const repoRes = await fetch(
    `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}`,
    { headers: authHeaders(token) },
  )

  if (!repoRes.ok) {
    throw new Error(
      `Token cannot access ${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo} (${repoRes.status}). Make sure the token includes this repository.`,
    )
  }

  const repo = (await repoRes.json()) as GitHubRepoResponse
  if (!repo.permissions?.push && !repo.permissions?.admin) {
    throw new Error(
      'Token does not have write permission (Contents: Read and write) for this repository.',
    )
  }

  return {
    login: user.login,
    avatarUrl: user.avatar_url,
    token,
  }
}

export async function fetchPublicManifest(): Promise<DatasetRecord[]> {
  const cacheBust = `?t=${Date.now()}`
  const response = await fetch(`${GITHUB_DATASET_CONFIG.publicManifestUrl}${cacheBust}`, {
    cache: 'no-store',
  })

  if (response.status === 404) {
    return []
  }

  if (!response.ok) {
    throw new Error(`Could not load dataset manifest (${response.status}).`)
  }

  const payload = (await response.json()) as Partial<DatasetManifest>
  return Array.isArray(payload.datasets) ? sortByNewest(payload.datasets) : []
}

async function fetchManifestWithSha(
  token: string,
): Promise<{ manifest: DatasetManifest; sha: string | null }> {
  const url = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
    GITHUB_DATASET_CONFIG.manifestPath,
  )}?ref=${encodeURIComponent(GITHUB_DATASET_CONFIG.branch)}&t=${Date.now()}`

  const res = await fetch(url, {
    headers: authHeaders(token),
    cache: 'no-store',
  })

  if (res.status === 404) {
    return { manifest: createEmptyManifest(), sha: null }
  }

  if (!res.ok) {
    throw new Error(`Unable to read manifest from GitHub (${res.status}).`)
  }

  const data = (await res.json()) as GitHubContentsResponse
  if (!data.content) {
    return { manifest: createEmptyManifest(), sha: data.sha }
  }

  try {
    const parsed = JSON.parse(base64ToUtf8(data.content)) as Partial<DatasetManifest>
    return {
      manifest: {
        studio: 'KOTLIN STUDIO',
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        version: parsed.version ?? 1,
        datasets: Array.isArray(parsed.datasets) ? parsed.datasets : [],
      },
      sha: data.sha,
    }
  } catch {
    throw new Error('Existing datasets/manifest.json could not be parsed.')
  }
}

export async function fetchOwnerManifest(token: string): Promise<DatasetRecord[]> {
  const { manifest } = await fetchManifestWithSha(token)
  return sortByNewest(manifest.datasets)
}

async function commitManifest(
  token: string,
  manifest: DatasetManifest,
  sha: string | null,
  commitMessage: string,
): Promise<Response> {
  const url = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
    GITHUB_DATASET_CONFIG.manifestPath,
  )}`

  const body: Record<string, unknown> = {
    message: commitMessage,
    content: utf8ToBase64(JSON.stringify(manifest, null, 2)),
    branch: GITHUB_DATASET_CONFIG.branch,
  }
  if (sha) {
    body.sha = sha
  }

  return fetch(url, {
    method: 'PUT',
    headers: {
      ...authHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

async function updateManifestWithRetry(
  token: string,
  commitMessage: string,
  updater: (current: DatasetRecord[]) => DatasetRecord[],
): Promise<DatasetRecord[]> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { manifest, sha } = await fetchManifestWithSha(token)
    const nextDatasets = sortByNewest(updater(manifest.datasets))
    const nextManifest: DatasetManifest = {
      studio: 'KOTLIN STUDIO',
      updatedAt: new Date().toISOString(),
      version: 1,
      datasets: nextDatasets,
    }

    const res = await commitManifest(token, nextManifest, sha, commitMessage)
    if (res.ok) {
      return nextDatasets
    }

    if (res.status === 409 && attempt === 0) {
      continue
    }

    const detail = await readGitHubError(res)
    throw new Error(detail)
  }

  throw new Error('Conflict updating dataset manifest. Please try again.')
}

async function readGitHubError(res: Response): Promise<string> {
  let detail = `GitHub request failed (${res.status}).`
  try {
    const body = (await res.json()) as { message?: string }
    if (body.message) {
      detail = `GitHub error (${res.status}): ${body.message}`
    }
  } catch {
    // Ignore non-JSON error
  }

  if (res.status === 403) {
    return `${detail} Make sure your GitHub token has "Contents: Read and write" permission on ${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo} (or "repo" / "public_repo" scope for a classic token), then update it via Upload (Password) → Update token / password.`
  }
  return detail
}

async function getFileSha(token: string, repoPath: string): Promise<string | null> {
  const url = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
    repoPath,
  )}?ref=${encodeURIComponent(GITHUB_DATASET_CONFIG.branch)}`

  const res = await fetch(url, {
    headers: authHeaders(token),
    cache: 'no-store',
  })
  if (res.status === 404) return null
  if (!res.ok) return null
  const data = (await res.json()) as GitHubContentsResponse
  return data.sha ?? null
}

export async function uploadDatasetToGitHub(
  token: string,
  record: DatasetRecord,
  file: File,
): Promise<{ record: DatasetRecord; manifestDatasets: DatasetRecord[] }> {
  if (file.size > GITHUB_DATASET_CONFIG.maxUploadBytes) {
    throw new Error(
      `File exceeds the 25 MB direct browser upload limit for GitHub Pages storage.`,
    )
  }

  const safeName = sanitizeFileName(file.name).replace(/\s+/g, '-')
  const repoPath = `${GITHUB_DATASET_CONFIG.filesDir}/${record.id}-${safeName}`
  const downloadUrl = `./${repoPath}`

  const existingSha = await getFileSha(token, repoPath)
  const contentBase64 = await fileToBase64(file)

  const putUrl = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
    repoPath,
  )}`

  const body: Record<string, unknown> = {
    message: `dataset: upload ${record.name} (${file.name})`,
    content: contentBase64,
    branch: GITHUB_DATASET_CONFIG.branch,
  }
  if (existingSha) {
    body.sha = existingSha
  }

  const putRes = await fetch(putUrl, {
    method: 'PUT',
    headers: {
      ...authHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!putRes.ok) {
    throw new Error(await readGitHubError(putRes))
  }

  const publishedRecord: DatasetRecord = {
    ...record,
    storage: 'github',
    repoPath,
    downloadUrl,
  }

  cacheSessionBlob(publishedRecord.id, file)

  const manifestDatasets = await updateManifestWithRetry(
    token,
    `dataset: index ${publishedRecord.name} in manifest`,
    (current) => [publishedRecord, ...current.filter((d) => d.id !== publishedRecord.id)],
  )

  return { record: publishedRecord, manifestDatasets }
}

export async function updateDatasetMetadataInGitHub(
  token: string,
  id: string,
  patch: Partial<
    Pick<
      DatasetRecord,
      'name' | 'description' | 'category' | 'tags' | 'version' | 'license' | 'isSample'
    >
  >,
): Promise<{ updated: DatasetRecord | null; manifestDatasets: DatasetRecord[] }> {
  let updated: DatasetRecord | null = null

  const manifestDatasets = await updateManifestWithRetry(
    token,
    `dataset: update metadata for ${patch.name ?? id}`,
    (current) =>
      current.map((ds) => {
        if (ds.id !== id) return ds
        updated = { ...ds, ...patch }
        return updated
      }),
  )

  return { updated, manifestDatasets }
}

export async function deleteDatasetFromGitHub(
  token: string,
  dataset: DatasetRecord,
): Promise<DatasetRecord[]> {
  if (dataset.repoPath) {
    const sha = await getFileSha(token, dataset.repoPath)
    if (sha) {
      const delUrl = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
        dataset.repoPath,
      )}`
      const delRes = await fetch(delUrl, {
        method: 'DELETE',
        headers: {
          ...authHeaders(token),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `dataset: remove ${dataset.name}`,
          sha,
          branch: GITHUB_DATASET_CONFIG.branch,
        }),
      })

      if (!delRes.ok && delRes.status !== 404) {
        throw new Error(await readGitHubError(delRes))
      }
    }
  }

  removeCachedSessionBlob(dataset.id)

  return updateManifestWithRetry(
    token,
    `dataset: remove ${dataset.name} from manifest`,
    (current) => current.filter((d) => d.id !== dataset.id),
  )
}

export async function fetchDatasetBlobPublic(
  dataset: DatasetRecord,
  ownerToken?: string,
): Promise<Blob | null> {
  const cached = getCachedSessionBlob(dataset.id)
  if (cached) return cached

  if (dataset.downloadUrl) {
    try {
      const res = await fetch(dataset.downloadUrl, { cache: 'no-store' })
      if (res.ok) {
        const blob = await res.blob()
        cacheSessionBlob(dataset.id, blob)
        return blob
      }
    } catch {
      // Fallback to raw GitHub / API below
    }
  }

  if (dataset.repoPath) {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/${GITHUB_DATASET_CONFIG.branch}/${encodeRepoPath(
        dataset.repoPath,
      )}`
      const res = await fetch(rawUrl, { cache: 'no-store' })
      if (res.ok) {
        const blob = await res.blob()
        cacheSessionBlob(dataset.id, blob)
        return blob
      }
    } catch {
      // Ignore fallback error
    }
  }

  if (ownerToken && dataset.repoPath) {
    try {
      const apiUrl = `${API_BASE}/repos/${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo}/contents/${encodeRepoPath(
        dataset.repoPath,
      )}?ref=${encodeURIComponent(GITHUB_DATASET_CONFIG.branch)}`
      const res = await fetch(apiUrl, {
        headers: {
          ...authHeaders(ownerToken),
          Accept: 'application/vnd.github.raw',
        },
        cache: 'no-store',
      })
      if (res.ok) {
        const blob = await res.blob()
        cacheSessionBlob(dataset.id, blob)
        return blob
      }
    } catch {
      // Ignore API fallback error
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
