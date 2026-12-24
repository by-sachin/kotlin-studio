import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Save,
  Table2,
  Trash2,
  X,
} from 'lucide-react'
import {
  DATASET_CATEGORIES,
  DATASET_LICENSE_OPTIONS,
  FORMAT_LABELS,
  type DatasetCategory,
  type DatasetRecord,
} from '../data/database'
import {
  fetchDatasetBlobPublic,
  updateDatasetMetadataInGitHub,
} from '../lib/githubDatasetStore'
import { formatBytes } from '../lib/datasetParser'

type ModalTab = 'preview' | 'metadata' | 'manifest'

interface DatasetDetailModalProps {
  dataset: DatasetRecord | null
  isOwner: boolean
  ownerToken?: string
  onClose: () => void
  onDownload: (dataset: DatasetRecord) => void
  onDelete: (dataset: DatasetRecord) => void
  onUpdated: (dataset: DatasetRecord, manifestDatasets: DatasetRecord[]) => void
}

export function DatasetDetailModal({
  dataset,
  isOwner,
  ownerToken,
  onClose,
  onDownload,
  onDelete,
  onUpdated,
}: DatasetDetailModalProps) {
  const [tab, setTab] = useState<ModalTab>('preview')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [copiedManifest, setCopiedManifest] = useState(false)
  const [mediaUrl, setMediaUrl] = useState<string | null>(null)

  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState<DatasetCategory>('Tabular & CSV')
  const [editVersion, setEditVersion] = useState('')
  const [editLicense, setEditLicense] = useState('')
  const [editTags, setEditTags] = useState('')
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savingMeta, setSavingMeta] = useState(false)

  useEffect(() => {
    if (!dataset) return
    setTab('preview')
    setConfirmDelete(false)
    setCopiedManifest(false)
    setSaveNotice(null)
    setSaveError(null)
    setEditName(dataset.name)
    setEditDescription(dataset.description)
    setEditCategory(dataset.category)
    setEditVersion(dataset.version)
    setEditLicense(dataset.license)
    setEditTags(dataset.tags.join(', '))
  }, [dataset])

  useEffect(() => {
    if (!dataset) {
      setMediaUrl(null)
      return
    }
    if (dataset.format !== 'image' && dataset.format !== 'audio') {
      setMediaUrl(null)
      return
    }

    let cancelled = false
    let objectUrl: string | null = null

    const loadMedia = async () => {
      const blob = await fetchDatasetBlobPublic(dataset, ownerToken)
      if (!blob || cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setMediaUrl(objectUrl)
    }

    void loadMedia()

    return () => {
      cancelled = true
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [dataset, ownerToken])

  useEffect(() => {
    if (!dataset) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [dataset, onClose])

  if (!dataset) return null

  const hasTablePreview =
    Boolean(dataset.columns?.length) && Boolean(dataset.previewRows?.length)

  const manifestObject = {
    id: dataset.id,
    name: dataset.name,
    description: dataset.description,
    category: dataset.category,
    format: dataset.format,
    fileName: dataset.fileName,
    mimeType: dataset.mimeType,
    sizeBytes: dataset.sizeBytes,
    rowCount: dataset.rowCount,
    columnCount: dataset.columnCount,
    columns: dataset.columns,
    tags: dataset.tags,
    version: dataset.version,
    license: dataset.license,
    uploadedAt: dataset.uploadedAt,
    storage: dataset.storage,
    ...(dataset.repoPath ? { repoPath: dataset.repoPath } : {}),
    ...(dataset.downloadUrl ? { downloadUrl: dataset.downloadUrl } : {}),
  }

  const manifestJson = JSON.stringify(manifestObject, null, 2)

  const handleCopyManifest = async () => {
    try {
      await navigator.clipboard.writeText(manifestJson)
      setCopiedManifest(true)
      window.setTimeout(() => setCopiedManifest(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  const handleSaveMetadata = async (e: FormEvent) => {
    e.preventDefault()
    if (!isOwner || !ownerToken || editName.trim().length < 2) return

    setSavingMeta(true)
    setSaveNotice(null)
    setSaveError(null)

    try {
      const tags = editTags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 12)

      const { updated, manifestDatasets } = await updateDatasetMetadataInGitHub(
        ownerToken,
        dataset.id,
        {
          name: editName.trim(),
          description: editDescription.trim(),
          category: editCategory,
          version: editVersion.trim() || '1.0.0',
          license: editLicense,
          tags,
          isSample: false,
        },
      )

      if (updated) {
        onUpdated(updated, manifestDatasets)
        setSaveNotice('Metadata committed to GitHub manifest.')
        window.setTimeout(() => setSaveNotice(null), 2800)
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to update metadata.',
      )
    } finally {
      setSavingMeta(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dataset-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/12 bg-[#09090B] px-6 py-4">
          <div className="flex min-w-0 items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-[#8C8C94] uppercase">
            <span className="border border-white/18 bg-[#111114] px-2 py-0.5 text-[#F5F4F0]">
              {FORMAT_LABELS[dataset.format]}
            </span>
            <span className="truncate">{dataset.category}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">v{dataset.version}</span>
            {dataset.isSample && (
              <span className="hidden border border-white/15 px-2 py-0.5 text-[10px] text-[#E6E4DD] md:inline">
                Sample Demo
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dataset inspector"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-start">
            <div className="min-w-0">
              <h3
                id="dataset-detail-title"
                className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0] sm:text-3xl"
              >
                {dataset.name}
              </h3>
              <p
                data-selectable="true"
                className="mt-1.5 font-mono text-xs text-[#8C8C94]"
              >
                {dataset.fileName} · {dataset.mimeType}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
                {dataset.description}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-px border border-white/12 bg-white/12 text-left sm:grid-cols-3">
              <div className="bg-[#111114] px-4 py-2.5">
                <span className="block font-mono text-[10px] tracking-[0.14em] text-[#8C8C94] uppercase">
                  Size
                </span>
                <span className="mt-0.5 block font-mono text-xs text-[#F5F4F0]">
                  {formatBytes(dataset.sizeBytes)}
                </span>
              </div>
              <div className="bg-[#111114] px-4 py-2.5">
                <span className="block font-mono text-[10px] tracking-[0.14em] text-[#8C8C94] uppercase">
                  Rows
                </span>
                <span className="mt-0.5 block font-mono text-xs text-[#F5F4F0]">
                  {dataset.rowCount !== undefined
                    ? `${dataset.rowCountEstimated ? '~' : ''}${dataset.rowCount.toLocaleString()}`
                    : '—'}
                </span>
              </div>
              <div className="col-span-2 bg-[#111114] px-4 py-2.5 sm:col-span-1">
                <span className="block font-mono text-[10px] tracking-[0.14em] text-[#8C8C94] uppercase">
                  Fields
                </span>
                <span className="mt-0.5 block font-mono text-xs text-[#F5F4F0]">
                  {dataset.columnCount !== undefined
                    ? dataset.columnCount.toLocaleString()
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Tabs */}
          <div
            role="tablist"
            aria-label="Dataset inspector tabs"
            className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'preview'}
              onClick={() => setTab('preview')}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                tab === 'preview'
                  ? 'bg-[#F5F4F0] text-[#09090B]'
                  : 'border border-white/12 text-[#A1A1AA] hover:text-[#F5F4F0]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Data Preview</span>
            </button>
            {isOwner && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'metadata'}
                onClick={() => setTab('metadata')}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                  tab === 'metadata'
                    ? 'bg-[#F5F4F0] text-[#09090B]'
                    : 'border border-white/12 text-[#A1A1AA] hover:text-[#F5F4F0]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Schema &amp; Edit</span>
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'manifest'}
              onClick={() => setTab('manifest')}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                tab === 'manifest'
                  ? 'bg-[#F5F4F0] text-[#09090B]'
                  : 'border border-white/12 text-[#A1A1AA] hover:text-[#F5F4F0]'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manifest JSON</span>
            </button>
          </div>

          {/* Tab Panel: Data Preview */}
          {tab === 'preview' && (
            <div className="mt-6 space-y-6">
              {dataset.format === 'image' && mediaUrl && (
                <div className="border border-white/12 bg-[#111114] p-4">
                  <img
                    src={mediaUrl}
                    alt={dataset.name}
                    className="mx-auto max-h-[380px] w-auto object-contain"
                  />
                </div>
              )}

              {dataset.format === 'audio' && mediaUrl && (
                <div className="border border-white/12 bg-[#111114] p-6">
                  <p className="mb-3 font-mono text-[11px] tracking-[0.14em] text-[#8C8C94] uppercase">
                    Audio Preview
                  </p>
                  <audio controls src={mediaUrl} className="w-full" />
                </div>
              )}

              {hasTablePreview && dataset.columns && dataset.previewRows && (
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#8C8C94]">
                    <span>
                      Showing first {dataset.previewRows.length} of{' '}
                      {dataset.rowCount !== undefined
                        ? `${dataset.rowCountEstimated ? '~' : ''}${dataset.rowCount.toLocaleString()}`
                        : dataset.previewRows.length}{' '}
                      records
                    </span>
                    <span>Scroll horizontally to view all fields</span>
                  </div>
                  <div className="overflow-x-auto border border-white/12">
                    <table
                      data-selectable="true"
                      className="w-full border-collapse text-left font-mono text-xs"
                    >
                      <thead>
                        <tr className="border-b border-white/12 bg-[#141418]">
                          <th className="px-3 py-2.5 text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                            #
                          </th>
                          {dataset.columns.map((col) => (
                            <th
                              key={col}
                              className="whitespace-nowrap px-3.5 py-2.5 text-[10px] tracking-[0.12em] text-[#E6E4DD] uppercase"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8 bg-[#0B0B0E]">
                        {dataset.previewRows.map((row, rowIndex) => (
                          <tr
                            key={rowIndex}
                            className="transition-colors hover:bg-white/[0.03]"
                          >
                            <td className="px-3 py-2.5 text-[#52525B]">
                              {rowIndex + 1}
                            </td>
                            {dataset.columns?.map((col) => (
                              <td
                                key={col}
                                className="max-w-[260px] truncate px-3.5 py-2.5 text-[#D4D4D8]"
                                title={row[col] ?? ''}
                              >
                                {row[col] || (
                                  <span className="text-[#52525B]">—</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {!hasTablePreview && dataset.previewText && (
                <div>
                  <div className="mb-2 font-mono text-[11px] text-[#8C8C94]">
                    Text / Raw Preview (truncated to 8,000 characters)
                  </div>
                  <pre
                    data-selectable="true"
                    className="max-h-[380px] overflow-auto border border-white/12 bg-[#0D0D10] p-4 font-mono text-xs leading-relaxed text-[#D4D4D8]"
                  >
                    {dataset.previewText}
                  </pre>
                </div>
              )}

              {!hasTablePreview &&
                !dataset.previewText &&
                dataset.format !== 'image' &&
                dataset.format !== 'audio' && (
                  <div className="border border-white/12 bg-[#111114] p-8 text-center">
                    <p className="font-mono text-xs tracking-[0.14em] text-[#8C8C94] uppercase">
                      Binary / Container Dataset Published
                    </p>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
                      Inline previews are unavailable for{' '}
                      <span className="font-mono text-[#F5F4F0]">
                        {FORMAT_LABELS[dataset.format]}
                      </span>{' '}
                      files. The full original payload ({formatBytes(dataset.sizeBytes)}) is ready to download.
                    </p>
                  </div>
                )}

              {dataset.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {dataset.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/12 bg-[#111114] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab Panel: Schema & Edit (Owner only) */}
          {isOwner && tab === 'metadata' && (
            <form onSubmit={handleSaveMetadata} className="mt-6 space-y-6">
              {dataset.columns && dataset.columns.length > 0 && (
                <div className="border border-white/10 bg-[#111114] p-4">
                  <h4 className="font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
                    Indexed Columns ({dataset.columns.length})
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {dataset.columns.map((col) => (
                      <span
                        key={col}
                        data-selectable="true"
                        className="border border-white/12 bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#F5F4F0]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-dataset-name"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Dataset Name
                  </label>
                  <input
                    id="edit-dataset-name"
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-dataset-description"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-dataset-description"
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="mt-2 w-full resize-y border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-dataset-category"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Category
                  </label>
                  <select
                    id="edit-dataset-category"
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value as DatasetCategory)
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

                <div>
                  <label
                    htmlFor="edit-dataset-version"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Version
                  </label>
                  <input
                    id="edit-dataset-version"
                    type="text"
                    value={editVersion}
                    onChange={(e) => setEditVersion(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 font-mono text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-dataset-license"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    License
                  </label>
                  <select
                    id="edit-dataset-license"
                    value={editLicense}
                    onChange={(e) => setEditLicense(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  >
                    {DATASET_LICENSE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#09090B]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-dataset-tags"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    Tags
                  </label>
                  <input
                    id="edit-dataset-tags"
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    className="mt-2 w-full border border-white/15 bg-[#111114] px-4 py-3 text-sm text-[#F5F4F0] focus:border-[#F5F4F0] focus:outline-none"
                  />
                </div>
              </div>

              {saveError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={savingMeta}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{savingMeta ? 'Committing…' : 'Save Changes'}</span>
                </button>
                {saveNotice && (
                  <span className="font-mono text-xs text-[#E6E4DD]">
                    {saveNotice}
                  </span>
                )}
              </div>
            </form>
          )}

          {/* Tab Panel: Manifest JSON */}
          {tab === 'manifest' && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#8C8C94]">
                  Portable dataset metadata descriptor
                </span>
                <button
                  type="button"
                  onClick={handleCopyManifest}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                >
                  {copiedManifest ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>
              <pre
                data-selectable="true"
                className="max-h-[380px] overflow-auto border border-white/12 bg-[#0D0D10] p-4 font-mono text-xs leading-relaxed text-[#D4D4D8]"
              >
                {manifestJson}
              </pre>
            </div>
          )}
        </div>

        {/* Footer action bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#09090B] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onDownload(dataset)}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download File</span>
            </button>

            {dataset.remoteUrl && (
              <a
                href={dataset.remoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0]"
              >
                <span>Open Remote</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {isOwner && (
            <div className="flex items-center gap-2">
              {confirmDelete ? (
                <>
                  <span className="font-mono text-[11px] text-red-300">
                    Delete from GitHub?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(dataset)
                      onClose()
                    }}
                    className="cursor-pointer border border-red-400/60 bg-red-600/20 px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-red-200 uppercase transition-colors hover:bg-red-600 hover:text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer border border-white/15 px-3 py-2 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:text-[#F5F4F0]"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 px-4 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase transition-colors hover:border-red-400/60 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
