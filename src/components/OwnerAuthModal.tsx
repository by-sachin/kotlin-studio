import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Lock, X } from 'lucide-react'
import {
  hasUploadPassword,
  resetUploadPassword,
  setUploadPassword,
  verifyUploadPassword,
} from '../lib/localDatasetStore'

interface OwnerAuthModalProps {
  open: boolean
  onClose: () => void
  onUnlocked: () => void
}

export function OwnerAuthModal({
  open,
  onClose,
  onUnlocked,
}: OwnerAuthModalProps) {
  const [hasPassword, setHasPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setHasPassword(hasUploadPassword())
    setPassword('')
    setShowPassword(false)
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return

    setError(null)
    setBusy(true)
    try {
      if (!hasPassword) {
        if (password.length < 4) {
          setError('Password must be at least 4 characters.')
          return
        }
        await setUploadPassword(password)
        onUnlocked()
        onClose()
      } else {
        const ok = await verifyUploadPassword(password)
        if (!ok) {
          setError('Wrong password. Please try again.')
          return
        }
        onUnlocked()
        onClose()
      }
    } finally {
      setBusy(false)
    }
  }

  const handleReset = () => {
    resetUploadPassword()
    setHasPassword(false)
    setPassword('')
    setError(null)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-password-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!busy) onClose()
      }}
    >
      <div
        className="w-full max-w-md border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/12 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            <Lock className="h-3.5 w-3.5 text-[#F5F4F0]" aria-hidden="true" />
            <span>{hasPassword ? 'Upload Locked' : 'Set Password'}</span>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close password prompt"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <h3
            id="upload-password-title"
            className="text-xl font-normal tracking-[-0.025em] text-[#F5F4F0]"
          >
            {hasPassword ? 'Enter password to upload' : 'Choose your upload password'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#8C8C94]">
            {hasPassword
              ? 'Enter your password to unlock dataset uploads, editing, and deletion.'
              : 'Pick a simple password. You will be asked for it whenever you unlock uploads.'}
          </p>

          <div className="relative mt-5">
            <label htmlFor="simple-upload-password" className="sr-only">
              Password
            </label>
            <input
              id="simple-upload-password"
              type={showPassword ? 'text' : 'password'}
              autoFocus
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (error) setError(null)
              }}
              placeholder={hasPassword ? 'Password' : 'Create password (min 4 chars)'}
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
            {hasPassword ? (
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer font-mono text-[10px] tracking-[0.1em] text-[#71717A] uppercase underline underline-offset-4 hover:text-[#F5F4F0]"
              >
                Reset password
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={busy || !password}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#09090B] uppercase transition-colors hover:bg-transparent hover:text-[#F5F4F0] disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hasPassword ? 'Unlock' : 'Save & Unlock'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
