import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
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
import {
  clearOwnerVault,
  getOwnerVaultInfo,
  hasOwnerVault,
  saveOwnerVault,
  unlockOwnerVault,
} from '../lib/ownerVault'

type AuthMode = 'unlock' | 'setup'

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
  const [mode, setMode] = useState<AuthMode>('unlock')
  const [vaultSaved, setVaultSaved] = useState(false)

  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const exists = hasOwnerVault()
    setVaultSaved(exists)
    setMode(exists ? 'unlock' : 'setup')
    setPassword('')
    setToken('')
    setShowPassword(false)
    setShowToken(false)
    setError(null)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, busy])

  if (!open) return null

  const vaultInfo = vaultSaved ? getOwnerVaultInfo() : null

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !password) return

    setError(null)
    setBusy(true)
    try {
      const payload = await unlockOwnerVault(password)
      const session = await verifyOwnerToken(payload.token)
      storeOwnerToken(session.token)
      setPassword('')
      onAuthenticated(session)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to unlock owner mode.',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return

    if (password.length < 4) {
      setError('Please choose a password with at least 4 characters.')
      return
    }
    if (!token.trim()) {
      setError('Please paste your GitHub token for one-time device setup.')
      return
    }

    setError(null)
    setBusy(true)
    try {
      const session = await verifyOwnerToken(token)
      await saveOwnerVault(password, session.token, session.login)
      storeOwnerToken(session.token)
      setVaultSaved(true)
      setPassword('')
      setToken('')
      onAuthenticated(session)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save encrypted password vault.',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleResetVault = () => {
    clearOwnerVault()
    setVaultSaved(false)
    setMode('setup')
    setPassword('')
    setToken('')
    setError(null)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={() => {
        if (!busy) onClose()
      }}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/12 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            {mode === 'unlock' ? (
              <Lock className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            ) : (
              <KeyRound className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            )}
            <span>
              {mode === 'unlock' ? 'Owner Password' : 'One-Time Setup'}
            </span>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close owner sign-in dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B] disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Unlock Mode: Just ask for password! */}
        {mode === 'unlock' ? (
          <form onSubmit={handleUnlock} className="p-6 md:p-8">
            <h3
              id="owner-auth-title"
              className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0]"
            >
              Enter upload password
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Unlock dataset uploads for{' '}
              <code className="font-mono text-xs text-[#F5F4F0]">
                {vaultInfo?.login ?? GITHUB_DATASET_CONFIG.owner}
              </code>
              . Your GitHub key stays encrypted locally on this device.
            </p>

            <div className="mt-6">
              <label
                htmlFor="owner-password-unlock"
                className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="owner-password-unlock"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="Enter your password"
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

            <div className="mt-6 flex items-center justify-between text-xs text-[#8C8C94]">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError(null)
                  setPassword('')
                  setMode('setup')
                }}
                className="cursor-pointer underline underline-offset-4 hover:text-[#F5F4F0]"
              >
                Update token / password
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleResetVault}
                className="cursor-pointer text-[#71717A] hover:text-red-300"
              >
                Reset vault
              </button>
            </div>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="cursor-pointer border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:border-white/40 hover:text-[#F5F4F0] disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={busy || !password}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-6 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Unlocking…</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unlock</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Setup Mode: One-time pairing of password + GitHub write token */
          <form onSubmit={handleSetup} className="p-6 md:p-8">
            <h3
              id="owner-auth-title"
              className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0]"
            >
              Set your upload password
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Set a simple password for this browser. Pair your GitHub write
              token <strong className="text-[#F5F4F0]">once</strong> — after
              this, you&apos;ll only need your password to upload datasets.
            </p>

            <div className="mt-6 space-y-5">
              {/* Password field */}
              <div>
                <label
                  htmlFor="owner-password-setup"
                  className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                >
                  Choose Password <span aria-hidden="true">*</span>
                </label>
                <div className="relative mt-2">
                  <input
                    id="owner-password-setup"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="Choose your upload password"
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
              </div>

              {/* Token field */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="owner-pat-setup"
                    className="block font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase"
                  >
                    GitHub Write Token (One-Time) <span aria-hidden="true">*</span>
                  </label>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=public_repo&description=kotlin-studio-datasets"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-[#F5F4F0] underline underline-offset-4 hover:opacity-80"
                  >
                    <span>Create Classic Token</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <div className="relative mt-2">
                  <input
                    id="owner-pat-setup"
                    type={showToken ? 'text' : 'password'}
                    required
                    autoComplete="off"
                    spellCheck={false}
                    value={token}
                    onChange={(e) => {
                      setToken(e.target.value)
                      if (error) setError(null)
                    }}
                    placeholder="ghp_... or github_pat_..."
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
              </div>
            </div>

            <div className="mt-5 border border-white/10 bg-[#111114] p-4 text-xs leading-relaxed text-[#A1A1AA]">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#E6E4DD] uppercase">
                Fix for &ldquo;403 Resource not accessible&rdquo;
              </span>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[#8C8C94]">
                <li>
                  <strong className="text-[#D4D4D8]">Easiest (Classic token):</strong>{' '}
                  Click <strong className="text-[#D4D4D8]">Create Classic Token</strong> above
                  (pre-checks <code className="font-mono text-[#D4D4D8]">public_repo</code>) → Generate.
                </li>
                <li>
                  <strong className="text-[#D4D4D8]">Fine-grained token:</strong>{' '}
                  Select <code className="font-mono text-[#D4D4D8]">{GITHUB_DATASET_CONFIG.repo}</code> →
                  Repository permissions → <strong className="text-[#D4D4D8]">Contents: Read and write</strong>.
                </li>
              </ul>
              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#71717A]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Encrypted with AES-GCM-256 using your password and stored only
                  in this browser — never committed to GitHub or visible to visitors.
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
              {vaultSaved ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError(null)
                    setMode('unlock')
                  }}
                  className="cursor-pointer border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:border-white/40 hover:text-[#F5F4F0] disabled:opacity-40"
                >
                  Back to Password
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClose}
                  className="cursor-pointer border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#A1A1AA] uppercase hover:border-white/40 hover:text-[#F5F4F0] disabled:opacity-40"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={busy || password.length < 4 || !token.trim()}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-6 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Password &amp; Unlock</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
