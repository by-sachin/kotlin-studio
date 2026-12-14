export type ProjectCategory =
  | 'AI & Automation'
  | 'Digital Product'
  | 'Software & Systems'
  | 'Web Experience'

export type ArtworkVariant = 'lattice' | 'horizon' | 'prism' | 'signal'

export interface Project {
  id: string
  index: string
  name: string
  category: ProjectCategory
  shortDescription: string
  /**
   * Optional path or URL to a real cover image (e.g. '/images/project-01.webp').
   * When omitted, an architectural vector composition matching `artwork` is rendered.
   */
  coverImage?: string
  coverAlt: string
  artwork: ArtworkVariant
  /**
   * Transparent label indicating whether an entry is an editable studio placeholder
   * or a published release.
   */
  statusLabel: string
  isPlaceholder: boolean
  year: string
  details: {
    overview: string
    architecture: string
    outcomes: string[]
  }
  /**
   * Set to a live URL (e.g. 'https://example.com') once published.
   * Leave undefined or empty when the entry is a placeholder.
   */
  liveUrl?: string
  stack: string[]
}

/**
 * Editable Selected Work registry.
 * To add a new project: append a Project object below.
 * Keep `isPlaceholder: false` and set `liveUrl` / `coverImage` once a real project is ready.
 */
export const PROJECTS: Project[] = [
  {
    id: 'concept-01',
    index: '01',
    name: 'Project Slot 01 — Intelligent Workflow Engine',
    category: 'AI & Automation',
    shortDescription:
      'Editable placeholder showcasing an autonomous operations & decision-routing interface.',
    coverAlt: 'Minimal monochrome geometric lattice visualization for Project Slot 01',
    artwork: 'lattice',
    statusLabel: 'Studio Placeholder · Editable',
    isPlaceholder: true,
    year: '2026',
    details: {
      overview:
        'Placeholder blueprint demonstrating how KOTLIN STUDIO presents applied AI and automation systems—combining human-in-the-loop clarity with deterministic execution.',
      architecture:
        'Replace this entry in src/data/projects.ts with your project’s real architecture notes, domain context, and measurable engineering outcomes.',
      outcomes: [
        'Structured multi-step orchestration interface',
        'Real-time latency & trace observability layout',
        'Strict monochrome high-contrast design system',
      ],
    },
    stack: ['TypeScript', 'React', 'Python', 'AI Pipelines', 'Event Automation'],
  },
  {
    id: 'concept-02',
    index: '02',
    name: 'Project Slot 02 — Cross-Platform Product Suite',
    category: 'Digital Product',
    shortDescription:
      'Editable placeholder representing a unified mobile, desktop, and web product architecture.',
    coverAlt: 'Minimal horizon line and grid structure for Project Slot 02',
    artwork: 'horizon',
    statusLabel: 'Studio Placeholder · Editable',
    isPlaceholder: true,
    year: '2026',
    details: {
      overview:
        'Placeholder entry designed for flagship application engagements—highlighting shared domain logic, crisp native interactions, and fast local-first synchronization.',
      architecture:
        'Update this case study block in src/data/projects.ts with real screenshots via coverImage and a liveUrl once released.',
      outcomes: [
        'Unified design tokens across web and native surfaces',
        'Zero-jank state transitions and offline resilience',
        'Modular component architecture ready for scale',
      ],
    },
    stack: ['Kotlin', 'Jetpack Compose', 'React', 'TypeScript', 'GraphQL'],
  },
  {
    id: 'concept-03',
    index: '03',
    name: 'Project Slot 03 — Editorial Flagship Platform',
    category: 'Web Experience',
    shortDescription:
      'Editable placeholder for a high-performance interactive web platform and brand system.',
    coverAlt: 'Architectural prism geometry graphic for Project Slot 03',
    artwork: 'prism',
    statusLabel: 'Studio Placeholder · Editable',
    isPlaceholder: true,
    year: '2026',
    details: {
      overview:
        'Placeholder showcase illustrating editorial typography, precision motion choreography, and edge-cached web delivery for ambitious technology brands.',
      architecture:
        'Swap in real metrics, visual assets, and live links in src/data/projects.ts without touching any UI component code.',
      outcomes: [
        'Sub-second initial paint and accessible semantics',
        'Custom motion system respecting reduced-motion preferences',
        'Composable content architecture',
      ],
    },
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'WebGL / Canvas', 'Edge CDN'],
  },
  {
    id: 'concept-04',
    index: '04',
    name: 'Project Slot 04 — Custom Telemetry & Control Core',
    category: 'Software & Systems',
    shortDescription:
      'Editable placeholder for bespoke internal software, analytics, and operational tooling.',
    coverAlt: 'Precision signal wave matrix graphic for Project Slot 04',
    artwork: 'signal',
    statusLabel: 'Studio Placeholder · Editable',
    isPlaceholder: true,
    year: '2026',
    details: {
      overview:
        'Placeholder slot tailored for custom enterprise software, spatial data tooling, or real-time telemetry interfaces engineered from the ground up.',
      architecture:
        'Easily extendable: duplicate any object inside PROJECTS in src/data/projects.ts to add new case studies.',
      outcomes: [
        'Keyboard-first operator workflows',
        'Deterministic data modeling and validation',
        'Clean API boundary and extensible plugin surface',
      ],
    },
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'REST / WebSockets'],
  },
]
