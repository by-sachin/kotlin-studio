export type DatasetFormat =
  | 'csv'
  | 'tsv'
  | 'json'
  | 'jsonl'
  | 'xml'
  | 'sql'
  | 'txt'
  | 'parquet'
  | 'xlsx'
  | 'image'
  | 'audio'
  | 'archive'
  | 'pdf'
  | 'binary'

export type DatasetCategory =
  | 'Tabular & CSV'
  | 'JSON & Structured'
  | 'Text & NLP'
  | 'Code & SQL'
  | 'Image & Media'
  | 'Audio & Signal'
  | 'Custom / Binary'

export interface DatasetRecord {
  id: string
  name: string
  description: string
  category: DatasetCategory
  format: DatasetFormat
  fileName: string
  mimeType: string
  sizeBytes: number
  rowCount?: number
  rowCountEstimated?: boolean
  columnCount?: number
  columns?: string[]
  previewRows?: Record<string, string>[]
  previewText?: string
  tags: string[]
  version: string
  license: string
  uploadedAt: string
  storage: 'github' | 'indexeddb' | 'remote' | 'memory'
  /** Repository path inside the GitHub branch (e.g. "datasets/files/...") */
  repoPath?: string
  /** Public relative or remote URL for downloading/previewing the dataset file */
  downloadUrl?: string
  remoteUrl?: string
  isSample?: boolean
}

export interface DatasetManifest {
  studio: string
  updatedAt: string
  version: number
  datasets: DatasetRecord[]
}

export const GITHUB_DATASET_CONFIG = {
  owner: 'by-sachin',
  repo: 'kotlin-studio',
  branch: 'gh-pages',
  baseDir: 'datasets',
  filesDir: 'datasets/files',
  manifestPath: 'datasets/manifest.json',
  publicManifestUrl: './datasets/manifest.json',
  /** Safe browser limit for GitHub Contents API base64 PUT (GitHub hard cap is 100 MB). */
  maxUploadBytes: 25 * 1024 * 1024,
} as const

export const DATASET_CATEGORIES: DatasetCategory[] = [
  'Tabular & CSV',
  'JSON & Structured',
  'Text & NLP',
  'Code & SQL',
  'Image & Media',
  'Audio & Signal',
  'Custom / Binary',
]

export const DATASET_LICENSE_OPTIONS = [
  'Internal / Private',
  'MIT',
  'CC BY 4.0',
  'CC0 1.0 (Public Domain)',
  'Apache-2.0',
  'Custom',
] as const

export const ACCEPTED_DATASET_EXTENSIONS = [
  '.csv',
  '.tsv',
  '.json',
  '.jsonl',
  '.ndjson',
  '.xml',
  '.sql',
  '.txt',
  '.md',
  '.parquet',
  '.xlsx',
  '.xls',
  '.zip',
  '.tar',
  '.gz',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
  '.wav',
  '.mp3',
  '.ogg',
  '.flac',
] as const

export const FORMAT_LABELS: Record<DatasetFormat, string> = {
  csv: 'CSV',
  tsv: 'TSV',
  json: 'JSON',
  jsonl: 'JSONL',
  xml: 'XML',
  sql: 'SQL',
  txt: 'TXT',
  parquet: 'PARQUET',
  xlsx: 'XLSX',
  image: 'IMAGE',
  audio: 'AUDIO',
  archive: 'ARCHIVE',
  pdf: 'PDF',
  binary: 'BINARY',
}

export const DATASET_ENDPOINT = import.meta.env.VITE_DATASET_ENDPOINT?.trim() || ''
