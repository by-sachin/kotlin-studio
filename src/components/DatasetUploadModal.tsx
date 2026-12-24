import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Database,
  FileSpreadsheet,
  HardDrive,
  Loader2,
  X,
} from 'lucide-react'
import {
  DATASET_CATEGORIES,
  DATASET_ENDPOINT,
  DATASET_LICENSE_OPTIONS,
  FORMAT_LABELS,
  type DatasetCategory,
  type DatasetRecord,
} from '../data/database'
import {
  createDatasetId,
  saveDataset,
  uploadDatasetToRemote,
} from '../lib/datasetDb'
import {
  formatBytes,
  inspectDatasetFile,
  type ParsedDatasetInspection,
} from '../lib/datasetParser'

interface QueuedFile {
  id: string
  file: File
  inspection: ParsedDatasetInspection
}

interface DatasetUploadModalProps {
  files: File[]
  onClose: () => void
  onUploaded: (records: DatasetRecord[]) => void
}

export function DatasetUploadModal({
  files,
  onClose,
  onUploaded,
}: DatasetUploadModalProps) {
  const [queue, setQueue] = useState<QueuedFile[]>([])
  const [inspecting, setInspecting] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [progressText, setProgressText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [syncRemote, setSyncRemote] = useState(Boolean(DATASET_ENDPOINT))

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<DatasetCategory>('Tabular & CSV')
  const [version, setVersion] = useState('1.0.0')
  const [license, setLicense] = useState<string>(DATASET_LICENSE_OPTIONS[0])
  const [tagsInput, setTagsInput] = useState('')

  const isOpen = files.length > 0
  const isBatch = files.length > 1

  useEffect(() => {
    if (!isOpen) return

    let cancelled = false
    setInspecting(true)
    setError(null)
    setProgressText('')
    setVersion('1.0.0')
    setLicense(DATASET_LICENSE_OPTIONS[0])
    setTagsInput('')
    setDescription('')

    const run = async () => {
      try {
        const results: QueuedFile[] = []
        for (const file of files) {
          const inspection = await inspectDatasetFile(file)
          results.push({
            id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 6)}`,
            file,
            inspection,
          })
        }
        if (cancelled) return
        setQueue(results)
        if (results.length > 0) {
          const first = results[0].inspection
          setName(results.length === 1 ? first.suggestedName : '')
          setCategory(first.category)
          setTagsInput(first.format)
        }
      } catch {
        if (!cancelled) {
          setError('Could not inspect one or more selected files. You can still try closing and re-selecting.')
        }
      } finally {
        if (!cancelled) setInspecting(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [files, isOpen])

  useEffect(() => {
    if (!isOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose, submitting])

  if (!isOpen) return null

  const removeFromQueue = (id: string) => {
    setQueue((prev) => {
      const next = prev.filter((item) => item.id !== id)
      if (next.length === 0) {
        onClose()
      } else if (next.length === 1) {
        setName(next[0].inspection.suggestedName)
        setCategory(next[0].inspection.category)
      }
      return next
    })
  }

  const totalSizeBytes = queue.reduce((sum, item) => sum + item.file.size, 0)
  const singleItem = queue.length === 1 ? queue[0] : null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (queue.length === 0 || inspecting || submitting) return

    if (!isBatch && singleItem && name.trim().length < 2) {
      setError('Please enter a dataset name (at least 2 characters).')
      return
    }

    setError(null)
    setSubmitting(true)

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12)

    const saved: DatasetRecord[] = []

    try {
      for (let i = 0; i < queue.length; i++) {
        const { file, inspection } = queue[i]
        setProgressText(
          queue.length > 1
            ? `Saving ${i + 1} of ${queue.length}: ${file.name}`
            : `Saving ${file.name}…`,
        )

        const baseTags = Array.from(
          new Set(
            queue.length === 1
              ? parsedTags
              : [...parsedTags, inspection.format],
          ),
        ).slice(0, 12)

        const record: DatasetRecord = {
          id: createDatasetId(),
          name: queue.length === 1 ? name.trim() : inspection.suggestedName,
          description:
            description.trim() ||
            `Uploaded ${FORMAT_LABELS[inspection.format]} dataset (${file.name}).`,
          category: queue.length === 1 ? category : inspection.category,
          format: inspection.format,
          fileName: file.name,
          mimeType: inspection.mimeType,
          sizeBytes: file.size,
          rowCount: inspection.rowCount,
          rowCountEstimated: inspection.rowCountEstimated,
          columnCount: inspection.columnCount,
          columns: inspection.columns,
          previewRows: inspection.previewRows,
          previewText: inspection.previewText,
          tags: baseTags,
          version: version.trim() || '1.0.0',
          license,
          uploadedAt: new Date().toISOString(),
          storage: 'indexeddb',
          isSample: false,
        }

        if (syncRemote && DATASET_ENDPOINT) {
          setProgressText(`Uploading ${file.name} to remote endpoint…`)
          const remote = await uploadDatasetToRemote(record, file)
          record.storage = 'remote'
          record.remoteUrl = remote.remoteUrl
        }

        const stored = await saveDataset(record, file)
        saved.push(stored)
      }

      onUploaded(saved)
      onClose()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to upload dataset.'
      setError(
        DATASET_ENDPOINT && syncRemote
          ? `${message} You can uncheck remote sync to store locally in your browser database.`
          : message,
      )
    } finally {
      setSubmitting(false)
      setProgressText('')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dataset-upload-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={() => {
        if (!submitting) onClose()
      }}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/12 bg-[#09090B]/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            <CloudUpload className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            <span>Direct Upload Module</span>
            <span>/</span>
            <span className="text-[#F5F4F0]">
              {queue.length || files.length}{' '}
              {(queue.length || files.length) === 1 ? 'File' : 'Files'}
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close upload dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8">
          <h3
            id="dataset-upload-title"
            className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0] sm:text-3xl"
          >
            {queue.length > 1 ? 'Batch register datasets' : 'Register dataset'}
          </h3>
          <p className="mt-2 text-sm text-[#8C8C94]">
            Schema, format, and record counts are automatically detected before
            saving directly into your repository.
          </p>

          {/* Inspection state */}
          {inspecting ? (
            <div className="mt-8 flex items-center gap-3 border border-white/12 bg-[#111114] px-5 py-6 text-sm text-[#D4D4D8]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Inspecting file structure and inferring schema…</span>
            </div>
          ) : (
            <>
              {/* Queue / file summary */}
              <div className="mt-6 border border-white/12 bg-[#111114]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#8C8C94] uppercase">
                  <span>Selected Files ({queue.length})</span>
                  <span>Total: {formatBytes(totalSizeBytes)}</span>
                </div>
                <ul className="divide-y divide-white/8 max-h-48 overflow-y-auto">
                  {queue.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <FileSpreadsheet
                            className="h-3.5 w-3.5 shrink-0 text-[#8C8C94]"
                            aria-hidden="true"
                          />
                          <span
                            data-selectable="true"
                            className="truncate text-sm font-medium text-[#F5F4F0]"
                          >
                            {item.file.name}
                          </span>
                          <span className="border border-white/15 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#D4D4D8] uppercase">
                            {FORMAT_LABELS[item.inspection.format]}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#8C8C94]">
                          <span>{formatBytes(item.file.size)}</span>
                          <span>{item.inspection.category}</span>
                          {item.inspection.rowCount !== undefined && (
                            <span>
                              {item.inspection.rowCountEstimated ? '~' : ''}
                              {item.inspection.rowCount.toLocaleString()} rows
                            </span>
                          )}
                          {item.inspection.columnCount !== undefined && (
                            <span>{item.inspection.columnCount} columns</span>
                          )}
                        </div>
                      </div>

                      {queue.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFromQueue(item.id)}
                          aria-label={`Remove ${item.file.name}`}
                          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-white/10 text-[#8C8C94] transition-colors hover:border-white/35 hover:text-[#F5F4F0]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Auto-detected schema preview */}
              {singleItem?.inspection.columns &&
                singleItem.inspection.columns.length > 0 && (
                  <div className="mt-4 border border-white/10 bg-[#0D0D10] p-4">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#8C8C94] uppercase">
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#F5F4F0]"
                        aria-hidden="true"
                      />
                      <span>
                        Detected Schema ({singleItem.inspection.columns.length}{' '}
                        fields)
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {singleItem.inspection.columns.slice(0, 18).map((col) => (
                        <span
                          key={col}
                          data-selectable="true"
                          className="border border-white/12 bg-[#16161B] px-2.5 py-1 font-mono text-[11px] text-[#E6E4DD]"
                        >
                          {col}
                        </span>
                      ))}
                      {singleItem.inspection.columns.length > 18 && (
                        <span className="px-2 py-1 font-mono text-[11px] text-[#8C8C94]">
                          +{singleItem.inspection.columns.length - 18} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

              {/* Metadata inputs */}
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {singleItem && (
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="dataset-name"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                    >
                      Dataset Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="dataset-name"
                      type="text"
                      required
                      maxLength={140}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Android Telemetry Q4"
                      className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] placeholder:text-[#52525B] transition-colors focus:border-[#F5F4F0] focus:outline-none"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label
                    htmlFor="dataset-description"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Description{' '}
                    {queue.length > 1 ? '(shared across batch)' : '(optional)'}
                  </label>
                  <textarea
                    id="dataset-description"
                    rows={3}
                    maxLength={600}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Document source, preprocessing notes, or intended ML / analytics use."
                    className="mt-2 w-full resize-y border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] placeholder:text-[#52525B] transition-colors focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>

                {singleItem && (
                  <div>
                    <label
                      htmlFor="dataset-category"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                    >
                      Category
                    </label>
                    <select
                      id="dataset-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as DatasetCategory)
                      }
                      className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                    >
                      {DATASET_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-[#09090B]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="dataset-version"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Version
                  </label>
                  <input
                    id="dataset-version"
                    type="text"
                    maxLength={32}
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 font-mono text-sm text-[#F5F4F0] placeholder:text-[#52525B] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dataset-license"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    License / Visibility
                  </label>
                  <select
                    id="dataset-license"
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  >
                    {DATASET_LICENSE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#09090B]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={singleItem ? '' : 'sm:col-span-2'}>
                  <label
                    htmlFor="dataset-tags"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Tags (comma-separated)
                  </label>
                  <input
                    id="dataset-tags"
                    type="text"
                    maxLength={200}
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="training, nlp, production"
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] placeholder:text-[#52525B] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>
              </div>

              {/* Storage target indicator */}
              <div className="mt-6 border border-white/10 bg-[#111114] p-4">
                {DATASET_ENDPOINT ? (
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={syncRemote}
                      onChange={(e) => setSyncRemote(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#F5F4F0]"
                    />
                    <div className="text-xs leading-relaxed">
                      <span className="flex items-center gap-1.5 font-mono tracking-[0.1em] text-[#F5F4F0] uppercase">
                        <Database className="h-3.5 w-3.5" aria-hidden="true" />
                        Sync to configured remote endpoint
                      </span>
                      <p className="mt-1 text-[#8C8C94]">
                        Uploads via multipart POST to{' '}
                        <code
                          data-selectable="true"
                          className="font-mono text-[#D4D4D8]"
                        >
                          {DATASET_ENDPOINT}
                        </code>{' '}
                        and keeps a local IndexedDB cache.
                      </p>
                    </div>
                  </label>
                ) : (
                  <div className="flex items-start gap-3 text-xs leading-relaxed text-[#A1A1AA]">
                    <HardDrive
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5F4F0]"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase">
                        Local Browser Database (IndexedDB)
                      </span>
                      <p className="mt-1 text-[#8C8C94]">
                        Datasets persist directly in this browser across reloads.
                        To push uploads to a cloud backend or API, configure{' '}
                        <code
                          data-selectable="true"
                          className="font-mono text-[#D4D4D8]"
                        >
                          VITE_DATASET_ENDPOINT
                        </code>{' '}
                        in <code className="font-mono text-[#D4D4D8]">.env</code>.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 border border-red-400/35 bg-red-950/35 px-4 py-3 text-xs leading-relaxed text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="cursor-pointer border border-white/15 px-5 py-3 text-xs font-medium tracking-[0.06em] text-[#A1A1AA] uppercase transition-colors hover:border-white/40 hover:text-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || queue.length === 0}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-6 py-3 text-xs font-medium tracking-[0.08em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>{progressText || 'Saving…'}</span>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {queue.length > 1
                          ? `Upload ${queue.length} Datasets`
                          : 'Save to Database'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  )
}
