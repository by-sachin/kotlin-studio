import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { NAV_LINKS, SITE_CONFIG } from '../data/site'

interface NavbarProps {
  activeSection: string
  onNavigate: (sectionId: string) => void
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false)
    onNavigate(sectionId)
  }

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-white/10 bg-[#09090B]/88 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1360px] items-center justify-between px-6 md:px-10">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              handleLinkClick('home')
            }}
            className="group flex items-center gap-3 text-xs font-medium tracking-[0.22em] text-[#F5F4F0] uppercase"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center border border-white/20 bg-[#111114] font-mono text-[11px] tracking-normal transition-colors duration-200 group-hover:border-[#F5F4F0] group-hover:bg-[#F5F4F0] group-hover:text-[#09090B]">
              K
            </span>
            <span>{SITE_CONFIG.brand}</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            <ul className="flex items-center gap-7">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id
                return (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault()
                        handleLinkClick(link.id)
                      }}
                      className={`relative py-1 text-xs tracking-[0.06em] transition-colors duration-200 ${
                        isActive
                          ? 'text-[#F5F4F0]'
                          : 'text-[#8C8C94] hover:text-[#F5F4F0]'
                      }`}
                    >
                      {link.label}
                      <span
                        aria-hidden="true"
                        className={`absolute right-0 bottom-0 left-0 h-px bg-[#F5F4F0] transition-transform duration-200 origin-left ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </a>
                  </li>
                )
              })}
            </ul>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                handleLinkClick('contact')
              }}
              className="inline-flex items-center gap-1.5 border border-white/25 bg-[#F5F4F0] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#09090B] transition-all duration-200 hover:bg-transparent hover:text-[#F5F4F0]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-white/40 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile full-height editorial menu */}
      <div
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-0 z-30 flex flex-col justify-between bg-[#09090B] px-6 pt-24 pb-10 transition-all duration-300 md:hidden ${
          mobileOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label="Mobile links">
          <ul className="divide-y divide-white/10 border-t border-b border-white/10">
            {NAV_LINKS.map((link, idx) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleLinkClick(link.id)
                  }}
                  className="flex items-baseline justify-between py-5 text-2xl font-light tracking-[-0.02em] text-[#F5F4F0] transition-opacity hover:opacity-75"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-[#8C8C94]">
                    0{idx + 1}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault()
              handleLinkClick('contact')
            }}
            className="flex w-full items-center justify-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] py-4 text-sm font-medium text-[#09090B]"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <div className="flex items-center justify-between text-xs text-[#8C8C94]">
            <span>{SITE_CONFIG.email}</span>
            <span>{SITE_CONFIG.tagline}</span>
          </div>
        </div>
      </div>
    </>
  )
}
