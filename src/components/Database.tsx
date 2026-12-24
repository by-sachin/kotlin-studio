import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from 'react'
import {
  CloudUpload,
  Database as DatabaseIcon,
  Download,
  Eye,
  FileJson,
  LayoutGrid,
  List,
  Lock,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  ACCEPTED_DATASET_EXTENSIONS,
  DATASET_CATEGORIES,
  FORMAT_LABELS,
  GITHUB_DATASET_CONFIG,
  type DatasetCategory,
  type DatasetRecord,
} from '../data/database'
import {
  clearOwnerToken,
  deleteDatasetFromGitHub,
  exportManifestJson,
  fetchDatasetBlobPublic,
  fetchOwnerManifest,
  fetchPublicManifest,
  readStoredOwnerToken,
  verifyOwnerToken,
  type OwnerSession,
} from '../lib/githubDatasetStore'
import { formatBytes, sanitizeFileName } from '../lib/datasetParser'
import { DatasetDetailModal } from './DatasetDetailModal'
import { DatasetUploadModal } from './DatasetUploadModal'
import { OwnerAuthModal } from './OwnerAuthModal'
import { Reveal } from './Reveal'

type SortKey = 'newest' | 'name' | 'size' | 'rows'
type ViewMode = 'table' | 'grid'

export function Database() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [datasets, setDatasets] = useState<DatasetRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [ownerSession, setOwnerSession] = useState<OwnerSession | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)

  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [selectedDataset, setSelectedDataset] = useState<DatasetRecord | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | DatasetCategory>('All')
  const [sortBy, setSortBy] = useState<SortKey>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [inlineDeleteId, setInlineDeleteId] = useState<string | null>(null)

  const isOwner = Boolean(ownerSession)

  const showToast = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev))
    }, 3800)
  }, [])

  // Initial load: try restoring owner session silently, then load manifest
  useEffect(() => {
    let active = true

    const init = async () => {
      const savedToken = readStoredOwnerToken()
      let verifiedSession: OwnerSession | null = null

      if (savedToken) {
        try {
          verifiedSession = await verifyOwnerToken(savedToken)
          if (active) setOwnerSession(verifiedSession)
        } catch {
          clearOwnerToken()
        }
      }

      try {
        const records = verifiedSession
          ? await fetchOwnerManifest(verifiedSession.token)
          : await fetchPublicManifest()
        if (!active) return
        setDatasets(records)
        setLoadError(null)
      } catch (err) {
        if (!active) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load published datasets.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [])

  const handleOwnerAuthenticated = async (session: OwnerSession) => {
    setOwnerSession(session)
    showToast(`Owner mode unlocked for ${session.login}.`)
    try {
      const fresh = await fetchOwnerManifest(session.token)
      setDatasets(fresh)
    } catch {
      // Keep current manifest list if refresh fails momentarily
    }
  }

  const handleLockOwnerMode = () => {
    clearOwnerToken()
    setOwnerSession(null)
    setPendingFiles([])
    setInlineDeleteId(null)
    showToast('Owner mode locked. Repository is now read-only.')
  }

  const openFilePicker = () => {
    if (!isOwner) return
    fileInputRef.current?.click()
  }

  const queueSelectedFiles = (list: FileList | null) => {
    if (!isOwner || !list || list.length === 0) return
    setPendingFiles(Array.from(list))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!isOwner) return
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!isOwner) return
    e.preventDefault()
    e.stopPropagation()
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!isOwner) return
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    queueSelectedFiles(e.dataTransfer.files)
  }

  const handleUploaded = (
    manifestDatasets: DatasetRecord[],
    uploadedCount: number,
  ) => {
    setDatasets(manifestDatasets)
    showToast(
      uploadedCount === 1
        ? 'Published 1 dataset to GitHub. Public site updates in ~30–60s.'
        : `Published ${uploadedCount} datasets to GitHub. Public site updates in ~30–60s.`,
    )
  }

  const handleUpdated = (
    updated: DatasetRecord,
    manifestDatasets: DatasetRecord[],
  ) => {
    setDatasets(manifestDatasets)
    setSelectedDataset(updated)
  }

  const handleDelete = async (dataset: DatasetRecord) => {
    if (!ownerSession) return
    setBusyId(dataset.id)
    try {
      const next = await deleteDatasetFromGitHub(ownerSession.token, dataset)
      setDatasets(next)
      setInlineDeleteId(null)
      showToast(`Removed "${dataset.name}" from repository.`)
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete dataset.',
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleDownload = async (dataset: DatasetRecord) => {
    const blob = await fetchDatasetBlobPublic(dataset, ownerSession?.token)
    if (!blob) {
      showToast(
        'File is still propagating on GitHub Pages. Please try again in a moment.',
      )
      return
    }
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = sanitizeFileName(dataset.fileName)
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  const handleExportManifest = () => {
    const json = exportManifestJson(datasets)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'kotlin-studio-dataset-manifest.json'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    showToast('Exported dataset manifest JSON.')
  }

  const filteredDatasets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const filtered = datasets.filter((ds) => {
      if (categoryFilter !== 'All' && ds.category !== categoryFilter) {
        return false
      }
      if (!query) return true
      return (
        ds.name.toLowerCase().includes(query) ||
        ds.fileName.toLowerCase().includes(query) ||
        ds.description.toLowerCase().includes(query) ||
        ds.format.toLowerCase().includes(query) ||
        ds.tags.some((t) => t.toLowerCase().includes(query))
      )
    })

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'size':
          return b.sizeBytes - a.sizeBytes
        case 'rows':
          return (b.rowCount ?? -1) - (a.rowCount ?? -1)
        case 'newest':
        default:
          return (
            new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
          )
      }
    })
  }, [datasets, categoryFilter, searchQuery, sortBy])

  const metrics = useMemo(() => {
    const totalBytes = datasets.reduce((sum, ds) => sum + ds.sizeBytes, 0)
    const totalRows = datasets.reduce((sum, ds) => sum + (ds.rowCount ?? 0), 0)
    const distinctFormats = new Set(datasets.map((ds) => ds.format)).size
    return { totalBytes, totalRows, distinctFormats }
  }, [datasets])

  return (
    <section
      id="database"
      className="border-b border-white/10 bg-[#111114] py-24 text-[#F5F4F0] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-[#8C8C94] uppercase">
                05 — Database
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-8 lg:flex-row lg:items-end">
              <div>
                <h2 className="text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl md:text-6xl">
                  Dataset repository.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA]">
                  {isOwner
                    ? `Owner write mode active for ${ownerSession?.login}. Uploads commit directly to ${GITHUB_DATASET_CONFIG.owner}/${GITHUB_DATASET_CONFIG.repo} (${GITHUB_DATASET_CONFIG.branch}).`
                    : `Curated datasets published by KOTLIN STUDIO. Anyone can browse, preview, and download — uploads and edits are restricted exclusively to repository owner ${GITHUB_DATASET_CONFIG.owner}.`}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportManifest}
                  disabled={datasets.length === 0}
                  className="inline-flex cursor-pointer items-center gap-2 border border-white/18 px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Manifest</span>
                </button>

                {isOwner ? (
                  <>
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-3 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Dataset</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLockOwnerMode}
                      aria-label="Lock owner mode"
                      className="inline-flex cursor-pointer items-center gap-2 border border-white/18 px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase transition-colors hover:border-white/45 hover:text-[#F5F4F0]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lock</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-white/25 px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload (Password)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Telemetry Strip */}
        <Reveal delayMs={40}>
          <div className="grid grid-cols-2 border-t border-l border-white/12 lg:grid-cols-4">
            <div className="border-r border-b border-white/12 bg-[#09090B]/60 p-6">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Published Datasets
              </span>
              <p className="mt-2 font-mono text-2xl font-normal tracking-[-0.02em] text-[#F5F4F0]">
                {datasets.length}
              </p>
            </div>
            <div className="border-r border-b border-white/12 bg-[#09090B]/60 p-6">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Records Indexed
              </span>
              <p className="mt-2 font-mono text-2xl font-normal tracking-[-0.02em] text-[#F5F4F0]">
                {metrics.totalRows.toLocaleString()}
              </p>
            </div>
            <div className="border-r border-b border-white/12 bg-[#09090B]/60 p-6">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Repository Size
              </span>
              <p className="mt-2 font-mono text-2xl font-normal tracking-[-0.02em] text-[#F5F4F0]">
                {formatBytes(metrics.totalBytes)}
              </p>
              <span className="mt-1 block font-mono text-[10px] text-[#71717A]">
                {metrics.distinctFormats}{' '}
                {metrics.distinctFormats === 1 ? 'format' : 'formats'} active
              </span>
            </div>
            <div className="border-r border-b border-white/12 bg-[#09090B]/60 p-6">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Access Control
              </span>
              <p className="mt-2 flex items-center gap-2 font-mono text-sm text-[#F5F4F0]">
                {isOwner ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#F5F4F0]" aria-hidden="true" />
                    <span>Owner Write</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-[#8C8C94]" aria-hidden="true" />
                    <span>Read-Only Public</span>
                  </>
                )}
              </p>
              <span className="mt-1 block font-mono text-[10px] text-[#71717A]">
                {isOwner
                  ? `Verified: ${ownerSession?.login}`
                  : `Uploads: ${GITHUB_DATASET_CONFIG.owner} only`}
              </span>
            </div>
          </div>
        </Reveal>

        {/* Direct Upload Dropzone — ONLY rendered when Owner Mode is verified */}
        {isOwner && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={openFilePicker}
            role="button"
            tabIndex={0}
            aria-label="Drop dataset files here or press Enter to browse"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openFilePicker()
              }
            }}
            className={`group mt-8 flex cursor-pointer flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors duration-200 ${
              isDragging
                ? 'border-[#F5F4F0] bg-[#F5F4F0]/[0.07]'
                : 'border-white/25 bg-[#09090B]/60 hover:border-white/55 hover:bg-[#09090B]/85'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_DATASET_EXTENSIONS.join(',')}
              onChange={(e) => queueSelectedFiles(e.target.files)}
              className="sr-only"
              aria-hidden="true"
              tabIndex={-1}
            />

            <div className="flex h-12 w-12 items-center justify-center border border-white/20 bg-[#111114] text-[#F5F4F0] transition-transform duration-200 group-hover:-translate-y-0.5">
              <CloudUpload className="h-5 w-5" aria-hidden="true" />
            </div>

            <p className="mt-5 text-lg font-normal tracking-[-0.02em] text-[#F5F4F0]">
              {isDragging
                ? 'Release to inspect & publish'
                : 'Drop datasets here or click to upload'}
            </p>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#8C8C94]">
              Owner-only direct publish (up to 25 MB per file). Auto-parses
              schemas and previews for CSV, TSV, JSON, JSONL, SQL, XML, and TXT;
              stores full payloads for images, audio, Parquet, XLSX, PDF, and
              archives.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {['CSV', 'TSV', 'JSON', 'JSONL', 'SQL', 'XML', 'PARQUET', 'XLSX', 'TXT', 'IMAGE', 'AUDIO', 'ZIP'].map(
                (fmt) => (
                  <span
                    key={fmt}
                    className="border border-white/10 bg-[#111114] px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#8C8C94]"
                  >
                    {fmt}
                  </span>
                ),
              )}
            </div>
          </div>
        )}

        {/* Toast confirmation */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center justify-between border border-white/25 bg-[#09090B] px-4 py-3 font-mono text-xs text-[#F5F4F0]"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="cursor-pointer text-[#8C8C94] hover:text-[#F5F4F0]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="mt-10 flex flex-col gap-4 border-t border-b border-white/12 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, filename, format, or tag…"
              aria-label="Search datasets"
              className="w-full border border-white/15 bg-[#09090B] py-2.5 pr-4 pl-10 text-xs text-[#F5F4F0] placeholder:text-[#71717A] focus:border-[#F5F4F0] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="dataset-sort">
              Sort datasets
            </label>
            <select
              id="dataset-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="border border-white/15 bg-[#09090B] px-3 py-2 font-mono text-[11px] tracking-[0.08em] text-[#D4D4D8] uppercase focus:border-[#F5F4F0] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: Name</option>
              <option value="size">Sort: Largest</option>
              <option value="rows">Sort: Most Rows</option>
            </select>

            <div className="flex border border-white/15">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#F5F4F0] text-[#09090B]'
                    : 'bg-[#09090B] text-[#8C8C94] hover:text-[#F5F4F0]'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#F5F4F0] text-[#09090B]'
                    : 'bg-[#09090B] text-[#8C8C94] hover:text-[#F5F4F0]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter datasets by category"
          className="mt-4 flex flex-wrap gap-2"
        >
          {(['All', ...DATASET_CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(cat)}
                className={`cursor-pointer px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                  active
                    ? 'bg-[#F5F4F0] text-[#09090B]'
                    : 'border border-white/10 text-[#8C8C94] hover:border-white/30 hover:text-[#F5F4F0]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="mt-8">
          {loading ? (
            <div className="border border-white/12 bg-[#09090B] p-12 text-center font-mono text-xs text-[#8C8C94]">
              Loading published datasets…
            </div>
          ) : loadError ? (
            <div className="border border-red-400/30 bg-[#09090B] p-10 text-center">
              <p className="font-mono text-xs text-red-200">{loadError}</p>
            </div>
          ) : filteredDatasets.length === 0 ? (
            <div className="border border-white/12 bg-[#09090B] px-6 py-16 text-center">
              <DatabaseIcon
                className="mx-auto h-6 w-6 text-[#52525B]"
                aria-hidden="true"
              />
              <h3 className="mt-4 text-lg font-normal text-[#F5F4F0]">
                {datasets.length === 0
                  ? 'No datasets published yet'
                  : 'No datasets match the current filter'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#8C8C94]">
                {datasets.length === 0
                  ? isOwner
                    ? 'Drop or upload your first dataset above to publish it live for everyone.'
                    : 'Published datasets will appear here once uploaded by the studio owner.'
                  : 'Try clearing your search query or switching to the All category.'}
              </p>
              {datasets.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setCategoryFilter('All')
                  }}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-white/25 px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                >
                  Reset Filters
                </button>
              )}
              {datasets.length === 0 && isOwner && (
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
                >
                  Upload First Dataset
                </button>
              )}
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto border border-white/12 bg-[#09090B]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/12 bg-[#141418] font-mono text-[10px] tracking-[0.16em] text-[#8C8C94] uppercase">
                    <th className="px-4 py-3.5">Dataset</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Rows / Fields</th>
                    <th className="px-4 py-3.5">Size</th>
                    <th className="px-4 py-3.5">License</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {filteredDatasets.map((ds) => (
                    <tr
                      key={ds.id}
                      className="group transition-colors hover:bg-white/[0.025]"
                    >
                      <td className="max-w-[320px] px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedDataset(ds)}
                          className="cursor-pointer text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-[#F5F4F0] group-hover:underline group-hover:underline-offset-4">
                              {ds.name}
                            </span>
                            {ds.isSample && (
                              <span className="border border-white/15 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#A1A1AA] uppercase">
                                Sample
                              </span>
                            )}
                          </div>
                          <div
                            data-selectable="true"
                            className="mt-1 truncate font-mono text-[11px] text-[#71717A]"
                          >
                            {ds.fileName} · v{ds.version}
                          </div>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="border border-white/15 bg-[#111114] px-2 py-1 font-mono text-[10px] tracking-[0.1em] text-[#E6E4DD] uppercase">
                          {FORMAT_LABELS[ds.format]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-[#A1A1AA]">
                        {ds.category}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-[#D4D4D8]">
                        {ds.rowCount !== undefined
                          ? `${ds.rowCountEstimated ? '~' : ''}${ds.rowCount.toLocaleString()}`
                          : '—'}
                        {ds.columnCount !== undefined && (
                          <span className="text-[#71717A]">
                            {' '}
                            × {ds.columnCount}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-[#D4D4D8]">
                        {formatBytes(ds.sizeBytes)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-[#8C8C94]">
                        {ds.license}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isOwner && inlineDeleteId === ds.id ? (
                            <>
                              <button
                                type="button"
                                disabled={busyId === ds.id}
                                onClick={() => void handleDelete(ds)}
                                className="cursor-pointer border border-red-400/60 bg-red-600/20 px-2.5 py-1.5 font-mono text-[10px] text-red-200 uppercase hover:bg-red-600 hover:text-white disabled:opacity-50"
                              >
                                {busyId === ds.id ? 'Removing…' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={busyId === ds.id}
                                onClick={() => setInlineDeleteId(null)}
                                className="cursor-pointer border border-white/15 px-2 py-1.5 font-mono text-[10px] text-[#A1A1AA] uppercase hover:text-[#F5F4F0]"
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setSelectedDataset(ds)}
                                aria-label={`Inspect ${ds.name}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/12 text-[#D4D4D8] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDownload(ds)}
                                aria-label={`Download ${ds.fileName}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/12 text-[#D4D4D8] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              {isOwner && (
                                <button
                                  type="button"
                                  onClick={() => setInlineDeleteId(ds.id)}
                                  aria-label={`Delete ${ds.name}`}
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/12 text-[#8C8C94] transition-colors hover:border-red-400/60 hover:text-red-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDatasets.map((ds) => (
                <article
                  key={ds.id}
                  className="flex flex-col justify-between border border-white/12 bg-[#09090B] p-6 transition-colors hover:border-white/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="border border-white/15 bg-[#111114] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#E6E4DD] uppercase">
                        {FORMAT_LABELS[ds.format]}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                        {ds.isSample ? 'Sample' : `v${ds.version}`}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#F5F4F0]">
                      <button
                        type="button"
                        onClick={() => setSelectedDataset(ds)}
                        className="cursor-pointer text-left hover:underline hover:underline-offset-4"
                      >
                        {ds.name}
                      </button>
                    </h3>
                    <p
                      data-selectable="true"
                      className="mt-1 truncate font-mono text-[11px] text-[#71717A]"
                    >
                      {ds.fileName}
                    </p>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {ds.description}
                    </p>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-[#8C8C94]">
                      <span>{formatBytes(ds.sizeBytes)}</span>
                      <span>
                        {ds.rowCount !== undefined
                          ? `${ds.rowCountEstimated ? '~' : ''}${ds.rowCount.toLocaleString()} rows`
                          : ds.category}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {isOwner && inlineDeleteId === ds.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === ds.id}
                            onClick={() => void handleDelete(ds)}
                            className="flex-1 cursor-pointer border border-red-400/60 bg-red-600/20 py-2 font-mono text-[10px] tracking-[0.1em] text-red-200 uppercase hover:bg-red-600 hover:text-white disabled:opacity-50"
                          >
                            {busyId === ds.id ? 'Removing…' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === ds.id}
                            onClick={() => setInlineDeleteId(null)}
                            className="cursor-pointer border border-white/15 px-3 py-2 font-mono text-[10px] text-[#A1A1AA] uppercase hover:text-[#F5F4F0]"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedDataset(ds)}
                            className="flex-1 cursor-pointer border border-white/18 py-2 font-mono text-[10px] tracking-[0.12em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDownload(ds)}
                            aria-label={`Download ${ds.fileName}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#D4D4D8] transition-colors hover:border-[#F5F4F0]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => setInlineDeleteId(ds.id)}
                              aria-label={`Delete ${ds.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#8C8C94] transition-colors hover:border-red-400/60 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Owner Auth Modal */}
      <OwnerAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(session) => void handleOwnerAuthenticated(session)}
      />

      {/* Upload Modal (Owner-only) */}
      {isOwner && ownerSession && (
        <DatasetUploadModal
          files={pendingFiles}
          ownerToken={ownerSession.token}
          onClose={() => setPendingFiles([])}
          onUploaded={handleUploaded}
        />
      )}

      {/* Detail Inspector Modal */}
      <DatasetDetailModal
        dataset={selectedDataset}
        isOwner={isOwner}
        ownerToken={ownerSession?.token}
        onClose={() => setSelectedDataset(null)}
        onDownload={(ds) => void handleDownload(ds)}
        onDelete={(ds) => void handleDelete(ds)}
        onUpdated={handleUpdated}
      />
    </section>
  )
}
