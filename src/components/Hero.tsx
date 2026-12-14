import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '../data/site'
import { BrandLogo } from './BrandLogo'
import { StudioField } from './StudioField'

interface HeroProps {
  onExploreWork: () => void
  onStartProject: () => void
}

export function Hero({ onExploreWork, onStartProject }: HeroProps) {
  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col justify-between border-b border-white/10 pt-28 pb-10 md:pt-32 md:pb-12"
    >
      <div className="mx-auto grid w-full max-w-[1360px] flex-1 grid-cols-1 items-center gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-10">
        {/* Editorial typography + prominent full brand lockup */}
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-3 border border-white/15 bg-[#111114] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 bg-[#F5F4F0]" aria-hidden="true" />
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#F5F4F0]/90 uppercase">
              {SITE_CONFIG.heroLabel}
            </span>
          </div>

          <div className="mb-8 max-w-[340px] sm:max-w-[420px] md:max-w-[460px]">
            <BrandLogo
              className="h-auto w-full"
              label="Studio kotlin — KOTLIN STUDIO"
            />
          </div>

          <h1 className="max-w-3xl text-4xl font-normal tracking-[-0.04em] text-[#F5F4F0] leading-[1.02] sm:text-5xl md:text-6xl xl:text-[4.25rem]">
            {SITE_CONFIG.heroHeadline}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg">
            {SITE_CONFIG.heroSupporting}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreWork}
              className="inline-flex cursor-pointer items-center justify-center border border-[#F5F4F0] bg-[#F5F4F0] px-6 py-3.5 text-sm font-medium tracking-[0.01em] text-[#09090B] transition-colors duration-200 hover:bg-transparent hover:text-[#F5F4F0]"
            >
              Explore Our Work
            </button>

            <button
              type="button"
              onClick={onStartProject}
              className="inline-flex cursor-pointer items-center justify-center gap-2 border border-white/20 bg-transparent px-6 py-3.5 text-sm font-medium tracking-[0.01em] text-[#F5F4F0] transition-colors duration-200 hover:border-[#F5F4F0] hover:bg-white/[0.04]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Architectural visual element */}
        <div className="h-[320px] sm:h-[380px] lg:col-span-5 lg:h-[490px]">
          <StudioField />
        </div>
      </div>

      {/* Subtle architectural baseline strip */}
      <div className="mx-auto mt-14 w-full max-w-[1360px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 font-mono text-[11px] tracking-[0.14em] text-[#8C8C94] uppercase sm:grid-cols-3">
          <div>01 / Digital Products &amp; Systems</div>
          <div className="sm:text-center">02 / Applied AI &amp; Automation</div>
          <div className="sm:text-right">03 / Founded by {SITE_CONFIG.founder}</div>
        </div>
      </div>
    </section>
  )
}
