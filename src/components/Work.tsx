import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { PROJECTS, type Project, type ProjectCategory } from '../data/projects'
import { ProjectArtwork } from './ProjectArtwork'
import { Reveal } from './Reveal'

interface WorkProps {
  onSelectProject: (project: Project) => void
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'AI & Automation',
  'Digital Product',
  'Web Experience',
  'Software & Systems',
]

export function Work({ onSelectProject }: WorkProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All')

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS
    return PROJECTS.filter((project) => project.category === selectedCategory)
  }, [selectedCategory])

  return (
    <section
      id="work"
      className="border-b border-[#09090B]/12 bg-[#F5F4F0] py-24 text-[#09090B] md:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-[#52525B] uppercase">
                03 — Selected Work
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-8 lg:flex-row lg:items-end">
              <div>
                <h2 className="text-4xl font-normal tracking-[-0.035em] leading-[1.04] sm:text-5xl md:text-6xl">
                  Selected creations.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#52525B]">
                  Structured portfolio slots configured as editable studio
                  placeholders—ready to be populated with verified launches in{' '}
                  <code className="font-mono text-xs text-[#09090B]">
                    src/data/projects.ts
                  </code>
                  .
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Category Filter */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mb-12 flex flex-wrap gap-2 border-t border-b border-[#09090B]/12 py-4"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors duration-200 ${
                  active
                    ? 'bg-[#09090B] text-[#F5F4F0]'
                    : 'bg-transparent text-[#52525B] hover:bg-[#09090B]/6 hover:text-[#09090B]'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {filteredProjects.map((project, idx) => (
            <Reveal key={project.id} delayMs={idx * 60}>
              <article className="group flex flex-col">
                <button
                  type="button"
                  data-cursor="View"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Inspect details for ${project.name}`}
                  className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border border-[#09090B]/14 bg-[#0E0E11] text-left"
                >
                  <ProjectArtwork
                    variant={project.artwork}
                    coverImage={project.coverImage}
                    alt={project.coverAlt}
                  />

                  <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 border border-white/15 bg-[#09090B]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F5F4F0] uppercase backdrop-blur-sm">
                    <span>{project.index}</span>
                    <span className="text-white/40">/</span>
                    <span>{project.statusLabel}</span>
                  </div>
                </button>

                <div className="mt-5 flex items-start justify-between gap-4 border-b border-[#09090B]/12 pb-5">
                  <div>
                    <div className="font-mono text-[11px] tracking-[0.14em] text-[#71717A] uppercase">
                      {project.category} · {project.year}
                    </div>
                    <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-[#09090B] md:text-2xl">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="cursor-pointer text-left transition-opacity hover:opacity-75"
                      >
                        {project.name}
                      </button>
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    aria-label={`Open project preview for ${project.name}`}
                    className="mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#09090B]/20 text-[#09090B] transition-all duration-200 group-hover:border-[#09090B] group-hover:bg-[#09090B] group-hover:text-[#F5F4F0]"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                  {project.shortDescription}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="border border-[#09090B]/12 px-2.5 py-1 font-mono text-[11px] text-[#3F3F46]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
