import { useEffect } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import type { Project } from '../data/projects'
import { ProjectArtwork } from './ProjectArtwork'

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
  onStartInquiry: (projectName: string) => void
}

export function ProjectModal({
  project,
  onClose,
  onStartInquiry,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#09090B] text-[#F5F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/12 bg-[#09090B]/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-[#8C8C94] uppercase">
            <span>{project.index}</span>
            <span>/</span>
            <span>{project.category}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden text-[#F5F4F0]/80 sm:inline">
              {project.statusLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Cover visual */}
        <div className="aspect-[16/8] w-full border-b border-white/12 bg-[#0E0E11]">
          <ProjectArtwork
            variant={project.artwork}
            coverImage={project.coverImage}
            alt={project.coverAlt}
          />
        </div>

        {/* Content */}
        <div className="p-6 md:p-10">
          <h3
            id="project-modal-title"
            className="text-2xl font-normal tracking-[-0.03em] text-[#F5F4F0] sm:text-3xl md:text-4xl"
          >
            {project.name}
          </h3>

          <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
            {project.details.overview}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-white/10 pt-8 md:grid-cols-2">
            <div>
              <h4 className="font-mono text-[11px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Architecture &amp; Notes
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                {project.details.architecture}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-[11px] tracking-[0.18em] text-[#8C8C94] uppercase">
                Key Capabilities
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-[#D4D4D8]">
                {project.details.outcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 bg-[#F5F4F0]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <h4 className="font-mono text-[11px] tracking-[0.18em] text-[#8C8C94] uppercase">
              Technology Stack
            </h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-white/12 bg-[#111114] px-3 py-1 font-mono text-xs text-[#F5F4F0]/90"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#F5F4F0] bg-[#F5F4F0] px-5 py-3 text-sm font-medium text-[#09090B] transition-colors hover:bg-transparent hover:text-[#F5F4F0]"
              >
                <span>{project.liveUrlLabel ?? 'Visit Live Website'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="border border-white/12 px-4 py-2.5 font-mono text-xs text-[#8C8C94]">
                {project.noLinkLabel ??
                  (project.isPlaceholder
                    ? 'Live link not assigned (editable placeholder)'
                    : 'Private internal release')}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                onClose()
                onStartInquiry(project.category)
              }}
              className="inline-flex cursor-pointer items-center gap-2 border border-white/25 px-5 py-3 text-sm font-medium text-[#F5F4F0] transition-colors hover:border-[#F5F4F0] hover:bg-[#F5F4F0] hover:text-[#09090B]"
            >
              <span>Discuss a Similar Build</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
