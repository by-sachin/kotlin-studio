import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { SERVICES } from '../data/site'
import { Reveal } from './Reveal'

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void
}

export function Services({ onSelectService }: ServicesProps) {
  const [activeIndex, setActiveIndex] = useState<string>('01')

  return (
    <section
      id="services"
      className="border-b border-white/10 bg-[#09090B] py-24 text-[#F5F4F0] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 pb-16 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-[#8C8C94] uppercase">
                02 — Capabilities
              </span>
            </div>
            <div className="flex flex-col justify-between gap-6 lg:col-span-8 lg:flex-row lg:items-end">
              <h2 className="text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl md:text-6xl">
                What we create.
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-[#8C8C94]">
                Multidisciplinary engineering and design systems built for
                clarity, durability, and real-world leverage.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="border-t border-white/12">
          {SERVICES.map((service) => {
            const isExpanded = activeIndex === service.index
            return (
              <div
                key={service.index}
                onMouseEnter={() => setActiveIndex(service.index)}
                className="group border-b border-white/12 transition-colors duration-300 hover:bg-white/[0.025]"
              >
                <div className="grid grid-cols-1 items-start gap-5 py-7 md:grid-cols-12 md:items-center md:gap-6 md:py-9">
                  <div className="flex items-center gap-5 md:col-span-5">
                    <span className="font-mono text-xs tracking-[0.16em] text-[#8C8C94] transition-colors duration-200 group-hover:text-[#F5F4F0]">
                      {service.index}
                    </span>
                    <span className="text-[#8C8C94]/50" aria-hidden="true">
                      —
                    </span>
                    <h3 className="text-xl font-normal tracking-[-0.02em] text-[#F5F4F0] transition-transform duration-300 group-hover:translate-x-1 md:text-2xl">
                      {service.title}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[#A1A1AA] md:col-span-5 md:text-base">
                    {service.summary}
                  </p>

                  <div className="flex justify-start md:col-span-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 py-2 font-mono text-[11px] tracking-[0.1em] text-[#F5F4F0] uppercase transition-all duration-200 hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
                    >
                      <span>Inquire</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Subtle architectural scope strip revealed on active row */}
                <div
                  className={`grid overflow-hidden transition-all duration-300 ${
                    isExpanded
                      ? 'grid-rows-[1fr] pb-6 opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="min-h-0 md:pl-[calc(41.666667%)]">
                    <div className="flex flex-wrap gap-2">
                      {service.focus.map((tag) => (
                        <span
                          key={tag}
                          className="border border-white/10 bg-[#111114] px-3 py-1 font-mono text-[11px] tracking-[0.06em] text-[#8C8C94]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
