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
  storage: 'indexeddb' | 'remote' | 'memory'
  remoteUrl?: string
  isSample?: boolean
}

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

export interface SeedDatasetDefinition {
  record: DatasetRecord
  content: string
}

export const SAMPLE_DATASETS: SeedDatasetDefinition[] = [
  {
    record: {
      id: 'sample-benchmark-csv',
      name: 'Sample — Model Latency Benchmarks',
      description:
        'Demo CSV dataset illustrating automatic column detection, row counting, and inline table previews. Safe to inspect, download, or delete.',
      category: 'Tabular & CSV',
      format: 'csv',
      fileName: 'model-latency-benchmarks.csv',
      mimeType: 'text/csv',
      sizeBytes: 0,
      rowCount: 6,
      columnCount: 5,
      columns: ['model', 'runtime', 'quantization', 'tokens_per_sec', 'memory_mb'],
      previewRows: [
        {
          model: 'gemma-3-1b',
          runtime: 'litert-gpu',
          quantization: 'int4',
          tokens_per_sec: '48.2',
          memory_mb: '790',
        },
        {
          model: 'gemma-3-1b',
          runtime: 'litert-cpu',
          quantization: 'int8',
          tokens_per_sec: '21.7',
          memory_mb: '1040',
        },
        {
          model: 'qwen-2.5-1.5b',
          runtime: 'litert-gpu',
          quantization: 'int4',
          tokens_per_sec: '39.4',
          memory_mb: '1120',
        },
        {
          model: 'llama-3.2-1b',
          runtime: 'litert-cpu',
          quantization: 'int4',
          tokens_per_sec: '29.8',
          memory_mb: '860',
        },
        {
          model: 'phi-3.5-mini',
          runtime: 'litert-gpu',
          quantization: 'fp16',
          tokens_per_sec: '18.6',
          memory_mb: '2340',
        },
        {
          model: 'smollm2-360m',
          runtime: 'litert-cpu',
          quantization: 'int8',
          tokens_per_sec: '64.5',
          memory_mb: '420',
        },
      ],
      tags: ['sample', 'benchmarks', 'on-device', 'ml'],
      version: '1.0.0',
      license: 'CC0 1.0 (Public Domain)',
      uploadedAt: '2026-01-12T10:00:00.000Z',
      storage: 'indexeddb',
      isSample: true,
    },
    content: [
      'model,runtime,quantization,tokens_per_sec,memory_mb',
      'gemma-3-1b,litert-gpu,int4,48.2,790',
      'gemma-3-1b,litert-cpu,int8,21.7,1040',
      'qwen-2.5-1.5b,litert-gpu,int4,39.4,1120',
      'llama-3.2-1b,litert-cpu,int4,29.8,860',
      'phi-3.5-mini,litert-gpu,fp16,18.6,2340',
      'smollm2-360m,litert-cpu,int8,64.5,420',
    ].join('\n'),
  },
  {
    record: {
      id: 'sample-intents-jsonl',
      name: 'Sample — Evaluation Prompts (JSONL)',
      description:
        'Demo JSONL corpus demonstrating structured record extraction for NLP evaluation and prompt testing workflows.',
      category: 'JSON & Structured',
      format: 'jsonl',
      fileName: 'eval-prompts.jsonl',
      mimeType: 'application/x-ndjson',
      sizeBytes: 0,
      rowCount: 4,
      columnCount: 4,
      columns: ['id', 'domain', 'prompt', 'expected_format'],
      previewRows: [
        {
          id: 'eval-001',
          domain: 'android',
          prompt: 'Summarize lifecycle-safe Flow collection in Compose.',
          expected_format: 'markdown',
        },
        {
          id: 'eval-002',
          domain: 'data',
          prompt: 'Normalize mixed ISO date strings to UTC.',
          expected_format: 'json',
        },
        {
          id: 'eval-003',
          domain: 'ui',
          prompt: 'Audit contrast ratio for obsidian and alabaster tokens.',
          expected_format: 'checklist',
        },
        {
          id: 'eval-004',
          domain: 'automation',
          prompt: 'Draft retry policy with exponential backoff.',
          expected_format: 'kotlin',
        },
      ],
      tags: ['sample', 'nlp', 'jsonl', 'eval'],
      version: '1.0.0',
      license: 'MIT',
      uploadedAt: '2026-02-04T14:30:00.000Z',
      storage: 'indexeddb',
      isSample: true,
    },
    content: [
      '{"id":"eval-001","domain":"android","prompt":"Summarize lifecycle-safe Flow collection in Compose.","expected_format":"markdown"}',
      '{"id":"eval-002","domain":"data","prompt":"Normalize mixed ISO date strings to UTC.","expected_format":"json"}',
      '{"id":"eval-003","domain":"ui","prompt":"Audit contrast ratio for obsidian and alabaster tokens.","expected_format":"checklist"}',
      '{"id":"eval-004","domain":"automation","prompt":"Draft retry policy with exponential backoff.","expected_format":"kotlin"}',
    ].join('\n'),
  },
]
