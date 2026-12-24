import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react'
import { GITHUB_DATASET_CONFIG } from '../data/database'
import {
  storeOwnerToken,
  verifyOwnerToken,
  type OwnerSession,
} from '../lib/githubDatasetStore'

interface OwnerAuthModalProps {
  open: boolean
  onClose: () => void
  onAuthenticated: (session: OwnerSession) => void
}

export function OwnerAuthModal({
  open,
  onClose,
  onAuthenticated,
}: OwnerAuthModalProps) {
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    setToken('')
    setShowToken(false)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !verifying) onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, verifying])

  if (!open) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (verifying) return

    setError(null)
    setVerifying(true)
    try {
      const session = await verifyOwnerToken(token)
      storeOwnerToken(session.token)
      setToken('')
      onAuthenticated(session)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to verify GitHub owner credentials.',
      )
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={() => {
        if (!verifying) onClose()
      }}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/12 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            <Lock className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            <span>Owner Verification</span>
          </div>

          <button
            type="button"
            disabled={verifying}
            onClick={onClose}
            aria-label="Close owner sign-in dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B] disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8">
          <h3
            id="owner-auth-title"
            className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0]"
          >
            Unlock dataset uploads
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
            Verified server-side by GitHub. Only repository owner{' '}
            <code className="font-mono text-xs text-[#F5F4F0]">
              {GITHUB_DATASET_CONFIG.owner}
            </code>{' '}
            with write access to{' '}
            <code className="font-mono text-xs text-[#F5F4F0]">
              {GITHUB_DATASET_CONFIG.owner}/{GITHUB_DATASET_CONFIG.repo}
            </code>{' '}
            can upload, edit, or delete datasets.
          </p>

          <div className="mt-5 border border-white/10 bg-[#111114] p-4 text-xs leading-relaxed text-[#A1A1AA]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#E6E4DD] uppercase">
                How to get your token (one-time)
              </span>
              <a
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[#F5F4F0] underline underline-offset-4 hover:opacity-80"
              >
                <span>GitHub Settings</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <ol className="mt-2.5 list-decimal space-y-1 pl-4 text-[#8C8C94]">
              <li>Create a <strong className="text-[#D4D4D8]">Fine-grained token</strong>.</li>
              <li>
                Select <strong className="text-[#D4D4D8]">Only select repositories</strong> →{' '}
                <code className="font-mono text-[#D4D4D8]">{GITHUB_DATASET_CONFIG.repo}</code>.
              </li>
              <li>
                Under <strong className="text-[#D4D4D8]">Repository permissions</strong>, set{' '}
                <strong className="text-[#D4D4D8]">Contents</strong> to{' '}
                <strong className="text-[#D4D4D8]">Read and write</strong>.
              </li>
            </ol>
          </div>

          <div className="mt-6">
            <label
              htmlFor="owner-pat-input"
              className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
            >
              GitHub Personal Access Token
            </label>
            <div className="relative mt-2">
              <input
                id="owner-pat-input"
                type={showToken ? 'text' : 'password'}
                required
                autoComplete="off"
                spellCheck={false}
                value={token}
                onChange={(e) => {
                  setToken(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="github_pat_..."
                className="w-full border border-white/15 bg-[#111114] py-3 pr-11 pl-4 font-mono text-xs text-[#F5F4F0] placeholder:text-[#52525B] focus:border-[#F5F4F0] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                aria-label={showToken ? 'Hide token' : 'Show token'}
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center text-[#8C8C94] hover:text-[#F5F4F0]"
              >
                {showToken ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#71717A]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Kept only in this browser tab&apos;s sessionStorage and cleared
                automatically when you close the tab or click Lock.
              </span>
            </p>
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

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              disabled={verifying}
              onClick={onClose}
              className="cursor-pointer border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:border-white/40 hover:text-[#F5F4F0] disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={verifying || !token.trim()}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-6 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Verifying…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Verify &amp; Unlock</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
