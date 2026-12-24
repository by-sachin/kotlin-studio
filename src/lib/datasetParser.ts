import type { DatasetCategory, DatasetFormat } from '../data/database'

const MAX_PREVIEW_ROWS = 25
const MAX_PREVIEW_CHARS = 8000
const MAX_PARSE_BYTES = 2 * 1024 * 1024
const MAX_COUNT_BYTES = 10 * 1024 * 1024

export interface ParsedDatasetInspection {
  format: DatasetFormat
  category: DatasetCategory
  suggestedName: string
  mimeType: string
  rowCount?: number
  rowCountEstimated?: boolean
  columnCount?: number
  columns?: string[]
  previewRows?: Record<string, string>[]
  previewText?: string
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / Math.pow(1024, exponent)
  return `${value >= 100 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`
}

export function detectFormat(fileName: string, mimeType: string): DatasetFormat {
  const lower = fileName.toLowerCase()
  const mime = mimeType.toLowerCase()

  if (lower.endsWith('.csv') || mime === 'text/csv') return 'csv'
  if (lower.endsWith('.tsv') || mime === 'text/tab-separated-values') return 'tsv'
  if (lower.endsWith('.jsonl') || lower.endsWith('.ndjson') || mime === 'application/x-ndjson') {
    return 'jsonl'
  }
  if (lower.endsWith('.json') || mime === 'application/json') return 'json'
  if (lower.endsWith('.xml') || mime.includes('xml')) return 'xml'
  if (lower.endsWith('.sql')) return 'sql'
  if (lower.endsWith('.parquet')) return 'parquet'
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) return 'xlsx'
  if (lower.endsWith('.pdf') || mime === 'application/pdf') return 'pdf'
  if (
    lower.endsWith('.zip') ||
    lower.endsWith('.tar') ||
    lower.endsWith('.gz') ||
    lower.endsWith('.tgz') ||
    mime.includes('zip') ||
    mime.includes('gzip')
  ) {
    return 'archive'
  }
  if (
    mime.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(lower)
  ) {
    return 'image'
  }
  if (mime.startsWith('audio/') || /\.(wav|mp3|ogg|flac|m4a|aac)$/i.test(lower)) {
    return 'audio'
  }
  if (
    mime.startsWith('text/') ||
    /\.(txt|md|log|yaml|yml|ini|toml|py|kt|ts|js)$/i.test(lower)
  ) {
    return 'txt'
  }

  return 'binary'
}

export function inferCategory(format: DatasetFormat): DatasetCategory {
  switch (format) {
    case 'csv':
    case 'tsv':
    case 'xlsx':
    case 'parquet':
      return 'Tabular & CSV'
    case 'json':
    case 'jsonl':
    case 'xml':
      return 'JSON & Structured'
    case 'sql':
      return 'Code & SQL'
    case 'txt':
    case 'pdf':
      return 'Text & NLP'
    case 'image':
      return 'Image & Media'
    case 'audio':
      return 'Audio & Signal'
    case 'archive':
    case 'binary':
    default:
      return 'Custom / Binary'
  }
}

export function humanizeFileName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '')
  const spaced = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (!spaced) return fileName
  return spaced.replace(/\b\w/g, (char) => char.toUpperCase())
}

function parseDelimitedLine(line: string, delimiter: ',' | '\t'): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseDelimitedDataset(
  text: string,
  delimiter: ',' | '\t',
  isTruncated: boolean,
  totalBytes: number,
  sampleBytes: number,
) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0)
  if (lines.length === 0) {
    return {
      columns: [],
      columnCount: 0,
      rowCount: 0,
      rowCountEstimated: false,
      previewRows: [],
      previewText: '',
    }
  }

  const rawHeaders = parseDelimitedLine(lines[0], delimiter)
  const columns = rawHeaders.map((h, idx) => (h ? h : `column_${idx + 1}`))
  const dataLines = lines.slice(1)
  const previewRows = dataLines.slice(0, MAX_PREVIEW_ROWS).map((line) => {
    const cells = parseDelimitedLine(line, delimiter)
    const row: Record<string, string> = {}
    columns.forEach((col, idx) => {
      row[col] = cells[idx] ?? ''
    })
    return row
  })

  const rawRowCount = dataLines.length
  const estimatedCount =
    isTruncated && sampleBytes > 0
      ? Math.max(rawRowCount, Math.round((rawRowCount / sampleBytes) * totalBytes))
      : rawRowCount

  return {
    columns,
    columnCount: columns.length,
    rowCount: estimatedCount,
    rowCountEstimated: isTruncated,
    previewRows,
    previewText: text.slice(0, MAX_PREVIEW_CHARS),
  }
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function parseJsonDataset(text: string, isTruncated: boolean) {
  const previewText = text.slice(0, MAX_PREVIEW_CHARS)
  if (isTruncated) {
    return { previewText }
  }

  try {
    const parsed: unknown = JSON.parse(text)
    const formatted = JSON.stringify(parsed, null, 2).slice(0, MAX_PREVIEW_CHARS)

    if (Array.isArray(parsed)) {
      const columnSet = new Set<string>()
      const sampleItems = parsed.slice(0, MAX_PREVIEW_ROWS)
      const isObjectArray = sampleItems.every(
        (item) => item !== null && typeof item === 'object' && !Array.isArray(item),
      )

      if (isObjectArray && sampleItems.length > 0) {
        for (const item of sampleItems) {
          for (const key of Object.keys(item as Record<string, unknown>)) {
            columnSet.add(key)
          }
        }
        const columns = Array.from(columnSet)
        const previewRows = sampleItems.map((item) => {
          const obj = item as Record<string, unknown>
          const row: Record<string, string> = {}
          for (const col of columns) {
            row[col] = stringifyCell(obj[col])
          }
          return row
        })
        return {
          columns,
          columnCount: columns.length,
          rowCount: parsed.length,
          rowCountEstimated: false,
          previewRows,
          previewText: formatted,
        }
      }

      return {
        columns: ['index', 'value'],
        columnCount: 2,
        rowCount: parsed.length,
        rowCountEstimated: false,
        previewRows: sampleItems.map((item, idx) => ({
          index: String(idx),
          value: stringifyCell(item),
        })),
        previewText: formatted,
      }
    }

    if (parsed !== null && typeof parsed === 'object') {
      const entries = Object.entries(parsed as Record<string, unknown>)
      return {
        columns: ['key', 'value'],
        columnCount: 2,
        rowCount: entries.length,
        rowCountEstimated: false,
        previewRows: entries.slice(0, MAX_PREVIEW_ROWS).map(([key, value]) => ({
          key,
          value: stringifyCell(value),
        })),
        previewText: formatted,
      }
    }

    return { previewText: formatted, rowCount: 1, rowCountEstimated: false }
  } catch {
    return { previewText }
  }
}

function parseJsonlDataset(
  text: string,
  isTruncated: boolean,
  totalBytes: number,
  sampleBytes: number,
) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0)
  const columnSet = new Set<string>()
  const parsedRows: Record<string, unknown>[] = []

  for (const line of lines.slice(0, MAX_PREVIEW_ROWS)) {
    try {
      const obj: unknown = JSON.parse(line)
      if (obj !== null && typeof obj === 'object' && !Array.isArray(obj)) {
        const record = obj as Record<string, unknown>
        Object.keys(record).forEach((k) => columnSet.add(k))
        parsedRows.push(record)
      }
    } catch {
      // Ignore malformed preview line
    }
  }

  const columns = Array.from(columnSet)
  const previewRows = parsedRows.map((record) => {
    const row: Record<string, string> = {}
    for (const col of columns) {
      row[col] = stringifyCell(record[col])
    }
    return row
  })

  const estimated =
    isTruncated && sampleBytes > 0
      ? Math.max(lines.length, Math.round((lines.length / sampleBytes) * totalBytes))
      : lines.length

  return {
    columns: columns.length > 0 ? columns : undefined,
    columnCount: columns.length > 0 ? columns.length : undefined,
    rowCount: estimated,
    rowCountEstimated: isTruncated,
    previewRows: previewRows.length > 0 ? previewRows : undefined,
    previewText: text.slice(0, MAX_PREVIEW_CHARS),
  }
}

export async function inspectDatasetFile(file: File): Promise<ParsedDatasetInspection> {
  const format = detectFormat(file.name, file.type)
  const category = inferCategory(format)
  const suggestedName = humanizeFileName(file.name)
  const mimeType = file.type || inferFallbackMime(format)

  const base: ParsedDatasetInspection = {
    format,
    category,
    suggestedName,
    mimeType,
  }

  if (
    format === 'csv' ||
    format === 'tsv' ||
    format === 'json' ||
    format === 'jsonl' ||
    format === 'xml' ||
    format === 'sql' ||
    format === 'txt'
  ) {
    const isTruncated = file.size > MAX_PARSE_BYTES
    const slice = isTruncated ? file.slice(0, MAX_PARSE_BYTES) : file
    const text = await slice.text()

    if (format === 'csv' || format === 'tsv') {
      const delimiter: ',' | '\t' = format === 'csv' ? ',' : '\t'
      let rowCountOverride: { count: number; estimated: boolean } | undefined

      if (isTruncated && file.size <= MAX_COUNT_BYTES) {
        const fullText = await file.text()
        const nonEmpty = fullText.split(/\r?\n/).filter((l) => l.trim().length > 0).length
        rowCountOverride = { count: Math.max(0, nonEmpty - 1), estimated: false }
      }

      const parsed = parseDelimitedDataset(text, delimiter, isTruncated, file.size, slice.size)
      return {
        ...base,
        ...parsed,
        rowCount: rowCountOverride?.count ?? parsed.rowCount,
        rowCountEstimated: rowCountOverride?.estimated ?? parsed.rowCountEstimated,
      }
    }

    if (format === 'json') {
      return { ...base, ...parseJsonDataset(text, isTruncated) }
    }

    if (format === 'jsonl') {
      return {
        ...base,
        ...parseJsonlDataset(text, isTruncated, file.size, slice.size),
      }
    }

    const lineCount = text.split(/\r?\n/).length
    return {
      ...base,
      rowCount: isTruncated
        ? Math.round((lineCount / Math.max(1, slice.size)) * file.size)
        : lineCount,
      rowCountEstimated: isTruncated,
      previewText: text.slice(0, MAX_PREVIEW_CHARS),
    }
  }

  return base
}

function inferFallbackMime(format: DatasetFormat): string {
  switch (format) {
    case 'csv':
      return 'text/csv'
    case 'tsv':
      return 'text/tab-separated-values'
    case 'json':
      return 'application/json'
    case 'jsonl':
      return 'application/x-ndjson'
    case 'xml':
      return 'application/xml'
    case 'sql':
      return 'application/sql'
    case 'txt':
      return 'text/plain'
    case 'pdf':
      return 'application/pdf'
    default:
      return 'application/octet-stream'
  }
}

export function sanitizeFileName(name: string): string {
  const cleaned = Array.from(name)
    .map((char) => {
      const code = char.charCodeAt(0)
      if (code < 32 || '<>:"/\\|?*'.includes(char)) {
        return '_'
      }
      return char
    })
    .join('')
    .trim()
  return cleaned || 'dataset'
}
