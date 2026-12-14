import { useState } from 'react'
import { APPROACH_STEPS } from '../data/site'
import { Reveal } from './Reveal'

export function Approach() {
  const [focusedStep, setFocusedStep] = useState<string>('01')

  return (
    <section
      id="approach"
      className="border-b border-white/10 bg-[#09090B] py-24 text-[#F5F4F0] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 pb-16 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-[#8C8C94] uppercase">
                04 — Our Approach
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-8 lg:flex-row lg:items-end">
              <h2 className="text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl md:text-6xl">
                From thought to reality.
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-[#8C8C94]">
                A disciplined four-stage process built to reduce ambiguity and
                deliver resilient technology.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Minimal 4-step architectural timeline */}
        <div className="relative grid grid-cols-1 border-t border-white/12 md:grid-cols-2 lg:grid-cols-4">
          {APPROACH_STEPS.map((step, idx) => {
            const isActive = focusedStep === step.index
            return (
              <Reveal key={step.index} delayMs={idx * 75}>
                <div
                  onMouseEnter={() => setFocusedStep(step.index)}
                  onFocus={() => setFocusedStep(step.index)}
                  tabIndex={0}
                  className={`group relative flex h-full flex-col justify-between border-b border-white/12 p-7 transition-colors duration-300 outline-none md:border-r md:last:border-r-0 md:p-8 ${
                    isActive ? 'bg-[#111114]' : 'bg-transparent hover:bg-[#111114]/60'
                  }`}
                >
                  {/* Top progress rule */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 right-0 left-0 h-[2px] bg-[#F5F4F0] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.16em] text-[#8C8C94] transition-colors group-hover:text-[#F5F4F0]">
                      {step.index} —
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 border border-[#F5F4F0]/50 transition-colors duration-300 ${
                        isActive ? 'bg-[#F5F4F0]' : 'bg-transparent'
                      }`}
                    />
                  </div>

                  <div className="mt-14">
                    <h3 className="text-2xl font-normal tracking-[-0.025em] text-[#F5F4F0]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-10 border-t border-white/10 pt-4 font-mono text-[11px] leading-relaxed text-[#8C8C94]">
                    {step.artifact}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
