import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { NAV_LINKS, SITE_CONFIG } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { BrandMark } from './BrandMark'

interface FooterProps {
  onNavigate: (sectionId: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  const reducedMotion = useReducedMotion()

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <footer className="bg-[#09090B] pt-20 pb-12 text-[#F5F4F0]">
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-16 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <BrandMark className="h-7 w-6 shrink-0" />
              <span className="text-sm font-medium tracking-[0.22em] uppercase">
                {SITE_CONFIG.brand}
              </span>
            </div>
            <p className="mt-5 max-w-sm text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0]/90">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#8C8C94]">
              An independent technology and digital innovation studio founded by{' '}
              <span className="text-[#F5F4F0]">{SITE_CONFIG.founder}</span>,
              crafting digital products, software systems, AI workflows, and
              enduring experiences.
            </p>
          </div>

          <div className="md:col-span-3">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8C8C94] uppercase">
              Navigation
            </span>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate(link.id)
                    }}
                    className="text-[#D4D4D8] transition-colors hover:text-[#F5F4F0]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[#8C8C94] uppercase">
              Connect
            </span>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-1 text-[#D4D4D8] transition-colors hover:text-[#F5F4F0]"
                >
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.socials.instagram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#D4D4D8] transition-colors hover:text-[#F5F4F0]"
                >
                  <span>{SITE_CONFIG.socials.instagram.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.socials.linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#D4D4D8] transition-colors hover:text-[#F5F4F0]"
                >
                  <span>{SITE_CONFIG.socials.linkedin.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-[#8C8C94]">
            &copy; 2026 {SITE_CONFIG.brand}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex cursor-pointer items-center gap-2 border border-white/15 px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-[#F5F4F0] uppercase transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
