import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { BUDGET_RANGES, SERVICES, SITE_CONFIG } from '../data/site'
import { Reveal } from './Reveal'

interface ContactProps {
  preselectedProjectType: string
}

interface FormValues {
  fullName: string
  email: string
  projectType: string
  budgetRange: string
  description: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'submitted'; message: string }
  | { status: 'unconfigured'; briefText: string; mailtoHref: string }
  | { status: 'error'; message: string }

const PROJECT_TYPE_OPTIONS = [
  ...SERVICES.map((s) => s.title),
  'Multi-Disciplinary / Advisory',
]

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Contact({ preselectedProjectType }: ContactProps) {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    projectType: preselectedProjectType || SERVICES[0].title,
    budgetRange: BUDGET_RANGES[0],
    description: '',
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [submission, setSubmission] = useState<SubmissionState>({ status: 'idle' })
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedBrief, setCopiedBrief] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [lastSubmitAt, setLastSubmitAt] = useState(0)

  useEffect(() => {
    if (preselectedProjectType) {
      setValues((prev) => ({ ...prev, projectType: preselectedProjectType }))
    }
  }, [preselectedProjectType])

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {}

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).'
    }

    if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!form.projectType.trim()) {
      nextErrors.projectType = 'Please choose a project type.'
    }

    if (form.description.trim().length < 20) {
      nextErrors.description =
        'Please share at least 20 characters describing your idea, goals, or timeline.'
    }

    return nextErrors
  }

  const buildBriefText = (form: FormValues) => {
    return [
      `Name: ${form.fullName.trim()}`,
      `Email: ${form.email.trim()}`,
      `Project Type: ${form.projectType}`,
      `Budget Range: ${form.budgetRange || 'Not specified'}`,
      '',
      'Project Description:',
      form.description.trim(),
    ].join('\n')
  }

  const handleFieldChange = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (submission.status !== 'idle' && submission.status !== 'submitting') {
      setSubmission({ status: 'idle' })
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Silently ignore automated bot submissions filling the hidden trap field
    if (honeypot.trim().length > 0) {
      return
    }

    const now = Date.now()
    if (SITE_CONFIG.contactEndpoint && now - lastSubmitAt < 10000) {
      setSubmission({
        status: 'error',
        message: 'Please wait a few seconds before sending another inquiry.',
      })
      return
    }

    const validationErrors = validate(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})

    // Honest handling when no remote backend endpoint is configured
    if (!SITE_CONFIG.contactEndpoint) {
      const briefText = buildBriefText(values)
      const subject = encodeURIComponent(
        `Project Inquiry — ${values.projectType} (${values.fullName.trim()})`,
      )
      const body = encodeURIComponent(briefText)
      const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`

      setSubmission({
        status: 'unconfigured',
        briefText,
        mailtoHref,
      })
      return
    }

    setSubmission({ status: 'submitting' })
    setLastSubmitAt(Date.now())
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 12000)

    try {
      const response = await fetch(SITE_CONFIG.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          projectType: values.projectType,
          budgetRange: values.budgetRange,
          description: values.description.trim(),
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}.`)
      }

      setSubmission({
        status: 'submitted',
        message: 'Inquiry received. We will review your brief and reply shortly.',
      })
      setValues({
        fullName: '',
        email: '',
        projectType: SERVICES[0].title,
        budgetRange: BUDGET_RANGES[0],
        description: '',
      })
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'AbortError'
          ? 'The request timed out. Please try again or reach out directly via email.'
          : 'Unable to deliver your inquiry right now. Please try again or email us directly.'

      setSubmission({
        status: 'error',
        message,
      })
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      // Clipboard API unavailable in restricted context
    }
  }

  const handleCopyBrief = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedBrief(true)
      window.setTimeout(() => setCopiedBrief(false), 2200)
    } catch {
      // Clipboard API unavailable in restricted context
    }
  }

  return (
    <section
      id="contact"
      className="border-b border-[#09090B]/12 bg-[#F5F4F0] py-24 text-[#09090B] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <Reveal>
              <div>
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#52525B] uppercase">
                  05 — Start a Conversation
                </span>

                <h2 className="mt-6 text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl">
                  Have an idea? Let&apos;s make it happen.
                </h2>

                <p className="mt-6 max-w-md text-base leading-relaxed text-[#3F3F46]">
                  Every great product starts with an idea. Tell us what
                  you&apos;re thinking.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={90}>
              <div className="mt-14 space-y-8 border-t border-[#09090B]/12 pt-8">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[#71717A] uppercase">
                    Direct Email (Placeholder)
                  </span>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      data-selectable="true"
                      className="text-lg font-medium tracking-[-0.01em] text-[#09090B] underline decoration-[#09090B]/25 underline-offset-4 transition-colors hover:decoration-[#09090B]"
                    >
                      {SITE_CONFIG.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy studio email address"
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#09090B]/18 px-2.5 py-1 font-mono text-[11px] text-[#3F3F46] transition-colors hover:border-[#09090B] hover:text-[#09090B]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[#71717A] uppercase">
                      Instagram
                    </span>
                    <div className="mt-2">
                      <a
                        href={SITE_CONFIG.socials.instagram.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#09090B] transition-opacity hover:opacity-70"
                      >
                        <span>{SITE_CONFIG.socials.instagram.handle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div>
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[#71717A] uppercase">
                      LinkedIn
                    </span>
                    <div className="mt-2">
                      <a
                        href={SITE_CONFIG.socials.linkedin.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#09090B] transition-opacity hover:opacity-70"
                      >
                        <span>{SITE_CONFIG.socials.linkedin.handle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right validated form column */}
          <div className="lg:col-span-7">
            <Reveal delayMs={60}>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-[#09090B]/14 bg-[#FAF9F6] p-6 sm:p-10"
              >
                {/* Invisible anti-bot honeypot field */}
                <div aria-hidden="true" className="sr-only">
                  <label htmlFor="contact-company-website">Leave blank</label>
                  <input
                    id="contact-company-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#52525B] uppercase"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      name="fullName"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      placeholder="Alex Mercer"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? 'contact-full-name-error' : undefined
                      }
                      className="mt-2.5 w-full border border-[#09090B]/20 bg-white px-4 py-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p
                        id="contact-full-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#52525B] uppercase"
                    >
                      Email Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="you@company.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'contact-email-error' : undefined
                      }
                      className="mt-2.5 w-full border border-[#09090B]/20 bg-white px-4 py-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Project Type */}
                  <div>
                    <label
                      htmlFor="contact-project-type"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#52525B] uppercase"
                    >
                      Project Type <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="contact-project-type"
                      name="projectType"
                      value={values.projectType}
                      onChange={(e) =>
                        handleFieldChange('projectType', e.target.value)
                      }
                      aria-invalid={Boolean(errors.projectType)}
                      aria-describedby={
                        errors.projectType ? 'contact-project-type-error' : undefined
                      }
                      className="mt-2.5 w-full border border-[#09090B]/20 bg-white px-4 py-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none"
                    >
                      {PROJECT_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.projectType && (
                      <p
                        id="contact-project-type-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-700"
                      >
                        {errors.projectType}
                      </p>
                    )}
                  </div>

                  {/* Budget Range (Optional) */}
                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#52525B] uppercase"
                    >
                      Budget Range <span className="text-[#A1A1AA]">(Optional)</span>
                    </label>
                    <select
                      id="contact-budget"
                      name="budgetRange"
                      value={values.budgetRange}
                      onChange={(e) =>
                        handleFieldChange('budgetRange', e.target.value)
                      }
                      className="mt-2.5 w-full border border-[#09090B]/20 bg-white px-4 py-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Project Description */}
                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-description"
                      className="block font-mono text-[11px] tracking-[0.16em] text-[#52525B] uppercase"
                    >
                      Project Description <span aria-hidden="true">*</span>
                    </label>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      {values.description.trim().length} chars
                    </span>
                  </div>
                  <textarea
                    id="contact-description"
                    name="description"
                    required
                    maxLength={4000}
                    rows={5}
                    value={values.description}
                    onChange={(e) =>
                      handleFieldChange('description', e.target.value)
                    }
                    placeholder="Outline what you are building, core objectives, and any target timeline."
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? 'contact-description-error' : undefined
                    }
                    className="mt-2.5 w-full resize-y border border-[#09090B]/20 bg-white px-4 py-3 text-sm leading-relaxed text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none"
                  />
                  {errors.description && (
                    <p
                      id="contact-description-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-700"
                    >
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Submission Feedback States */}
                {submission.status === 'submitted' && (
                  <div
                    role="status"
                    className="mt-6 flex items-start gap-3 border border-emerald-800/25 bg-emerald-50 p-4 text-sm text-emerald-950"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submission.message}</span>
                  </div>
                )}

                {submission.status === 'error' && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 border border-red-800/25 bg-red-50 p-4 text-sm text-red-950"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submission.message}</span>
                  </div>
                )}

                {submission.status === 'unconfigured' && (
                  <div
                    role="status"
                    className="mt-6 border border-[#09090B]/20 bg-[#F0EEE8] p-5 text-sm text-[#09090B]"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#09090B]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-medium">
                          Form backend endpoint is not configured on this static build.
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                          Your inquiry passed validation, and we do not display a
                          simulated confirmation. Send it immediately via your
                          email client or copy the formatted brief below (or set{' '}
                          <code className="font-mono text-[#09090B]">
                            VITE_CONTACT_ENDPOINT
                          </code>{' '}
                          to enable direct API delivery).
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 pl-7">
                      <a
                        href={submission.mailtoHref}
                        className="inline-flex items-center gap-2 border border-[#09090B] bg-[#09090B] px-4 py-2 text-xs font-medium text-[#F5F4F0] transition-colors hover:bg-transparent hover:text-[#09090B]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open in Email Client</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyBrief(submission.briefText)}
                        className="inline-flex cursor-pointer items-center gap-2 border border-[#09090B]/25 bg-white px-4 py-2 text-xs font-medium text-[#09090B] transition-colors hover:border-[#09090B]"
                      >
                        {copiedBrief ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Brief Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Inquiry Brief</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#09090B]/10 pt-6 sm:flex-row sm:items-center">
                  <span className="font-mono text-[11px] text-[#71717A]">
                    Typical response window: 1–2 business days
                  </span>

                  <button
                    type="submit"
                    disabled={submission.status === 'submitting'}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#09090B] bg-[#09090B] px-6 py-3.5 text-sm font-medium text-[#F5F4F0] transition-colors duration-200 hover:bg-transparent hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>
                      {submission.status === 'submitting'
                        ? 'Sending Inquiry...'
                        : 'Send Project Inquiry'}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
