import { useCallback, useEffect, useState } from 'react'
import { About } from './components/About'
import { Approach } from './components/Approach'
import { Contact } from './components/Contact'
import { CustomCursor } from './components/CustomCursor'
import { Database } from './components/Database'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { ProjectModal } from './components/ProjectModal'
import { Services } from './components/Services'
import { Work } from './components/Work'
import type { Project } from './data/projects'
import { NAV_LINKS } from './data/site'
import { useReducedMotion } from './hooks/useReducedMotion'

export function App() {
  const reducedMotion = useReducedMotion()
  const [activeSection, setActiveSection] = useState<string>('home')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [preselectedProjectType, setPreselectedProjectType] = useState<string>('')

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId)
      if (!target) return
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [reducedMotion],
  )

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id)
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0.01,
      },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!import.meta.env.PROD) return

    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false
      const tag = target.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
    }

    const onContextMenu = (e: MouseEvent) => {
      if (!isEditable(e.target)) {
        e.preventDefault()
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      if (
        e.key === 'F12' ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (mod && (key === 'u' || key === 's'))
      ) {
        e.preventDefault()
      }
    }

    document.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const handleInquireWithType = useCallback(
    (typeName: string) => {
      setPreselectedProjectType(typeName)
      navigateToSection('contact')
    },
    [navigateToSection],
  )

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F5F4F0]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[#F5F4F0] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[#09090B]"
      >
        Skip to main content
      </a>

      <CustomCursor />
      <Navbar activeSection={activeSection} onNavigate={navigateToSection} />

      <main id="main-content">
        <Hero
          onExploreWork={() => navigateToSection('work')}
          onStartProject={() => navigateToSection('contact')}
        />
        <About />
        <Services onSelectService={handleInquireWithType} />
        <Work onSelectProject={setSelectedProject} />
        <Approach />
        <Database />
        <Contact preselectedProjectType={preselectedProjectType} />
      </main>

      <Footer onNavigate={navigateToSection} />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onStartInquiry={(category) => {
          const mapped =
            category === 'AI & Automation'
              ? 'Artificial Intelligence'
              : category === 'Digital Product'
                ? 'Application Development'
                : category === 'Software & Systems'
                  ? 'Software Solutions'
                  : 'Web Development'
          handleInquireWithType(mapped)
        }}
      />
    </div>
  )
}

export default App
