import { ABOUT_PILLARS, SITE_CONFIG } from '../data/site'
import { Reveal } from './Reveal'

export function About() {
  return (
    <section
      id="about"
      className="border-b border-[#09090B]/12 bg-[#F5F4F0] py-24 text-[#09090B] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-[#52525B] uppercase">
                01 — About Studio
              </span>

              <div className="border-t border-[#09090B]/12 pt-5 lg:max-w-[240px]">
                <span className="block font-mono text-[10px] tracking-[0.18em] text-[#71717A] uppercase">
                  Founder
                </span>
                <p className="mt-1.5 text-base font-medium tracking-[-0.015em] text-[#09090B]">
                  {SITE_CONFIG.founder}
                </p>
                <p className="mt-0.5 text-xs text-[#52525B]">
                  {SITE_CONFIG.founderTitle}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="max-w-3xl text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl md:text-6xl">
                Technology meets imagination.
              </h2>

              <div className="mt-8 grid grid-cols-1 gap-6 text-base leading-relaxed text-[#3F3F46] md:grid-cols-2 md:text-lg">
                <p>
                  KOTLIN STUDIO is an independent digital studio founded by{' '}
                  {SITE_CONFIG.founder}, focused on transforming ideas into
                  meaningful digital products.
                </p>
                <p>
                  We combine design, engineering and emerging technologies to
                  create solutions that solve real problems and open new
                  possibilities.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Four architectural studio pillars */}
        <div className="mt-20 grid grid-cols-1 border-t border-l border-[#09090B]/12 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.index} delayMs={idx * 70}>
              <article className="group flex h-full flex-col justify-between border-r border-b border-[#09090B]/12 p-7 transition-colors duration-300 hover:bg-[#ECEAE3] md:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.14em] text-[#71717A]">
                    {pillar.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 bg-[#09090B]/25 transition-colors duration-300 group-hover:bg-[#09090B]"
                  />
                </div>

                <div className="mt-14">
                  <h3 className="text-lg font-medium tracking-[-0.02em] text-[#09090B]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                    {pillar.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
