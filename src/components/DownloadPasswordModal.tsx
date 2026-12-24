import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Download, Eye, EyeOff, Lock, X } from 'lucide-react'
import { verifyDownloadPassword } from '../lib/localDatasetStore'

interface DownloadPasswordModalProps {
  fileName: string | null
  mode?: 'download' | 'view'
  onClose: () => void
  onAuthorized: () => void
}

export function DownloadPasswordModal({
  fileName,
  mode = 'download',
  onClose,
  onAuthorized,
}: DownloadPasswordModalProps) {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!fileName) return
    setPassword('')
    setShowPassword(false)
    setError(null)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !checking) onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [fileName, onClose, checking])

  if (!fileName) return null

  const isView = mode === 'view'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (checking || !password) return

    setError(null)
    setChecking(true)
    try {
      const ok = await verifyDownloadPassword(password)
      if (!ok) {
        setError('Wrong password. Please try again.')
        return
      }
      setPassword('')
      onClose()
      onAuthorized()
    } finally {
      setChecking(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-password-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!checking) onClose()
      }}
    >
      <div
        className="w-full max-w-md border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/12 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            <Lock className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            <span>{isView ? 'Protected View' : 'Protected Download'}</span>
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={onClose}
            aria-label="Close password dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <h3
            id="download-password-title"
            className="text-xl font-normal tracking-[-0.025em] text-[#F5F4F0]"
          >
            {isView ? 'Enter password to view' : 'Enter password to download'}
          </h3>
          <p className="mt-1.5 truncate font-mono text-xs text-[#8C8C94]">
            {fileName}
          </p>

          <div className="relative mt-5">
            <label htmlFor="download-file-password" className="sr-only">
              Password
            </label>
            <input
              id="download-file-password"
              type={showPassword ? 'text' : 'password'}
              autoFocus
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (error) setError(null)
              }}
              placeholder="Password"
              className="w-full border border-white/15 bg-[#111114] py-3 pr-11 pl-4 text-sm text-[#F5F4F0] placeholder:text-[#52525B] focus:border-[#F5F4F0] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center text-[#8C8C94] hover:text-[#F5F4F0]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 border border-red-400/35 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={checking}
              onClick={onClose}
              className="cursor-pointer border border-white/15 px-4 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:border-white/40 hover:text-[#F5F4F0]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={checking || !password}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:opacity-50"
            >
              {isView ? (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
