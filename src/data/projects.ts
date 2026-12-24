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
  /**
   * Optional custom label for the `liveUrl` action button inside ProjectModal.
   * Defaults to 'Visit Live Website'.
   */
  liveUrlLabel?: string
  stack: string[]
}

/**
 * Editable Selected Work registry.
 * To add a new project: append a Project object below.
 * Keep `isPlaceholder: false` and set `liveUrl` / `coverImage` once a real project is ready.
 */
export const PROJECTS: Project[] = [
  {
    id: 'oyugreen-gis',
    index: '01',
    name: 'OyuGreen GIS — Household Counting & Spatial Analytics',
    category: 'Software & Systems',
    shortDescription:
      'Enterprise GIS platform for PostGIS-powered borehole household counting, spatial analytics, and reporting.',
    coverImage: './images/oyugreen-gis.jpg',
    coverAlt: 'Dark monochrome road network map with borehole location markers for OyuGreen GIS',
    artwork: 'lattice',
    statusLabel: 'Live · Published',
    isPlaceholder: false,
    year: '2026',
    liveUrl: 'https://oyu-green-analysis.tail0b499e.ts.net/home',
    details: {
      overview:
        'Enterprise GIS web platform built for PostGIS-powered borehole household counting, spatial analytics, and operational reporting.',
      architecture:
        'Delivered as a modern Next.js application with theme support, availability monitoring, and a responsive AppShell layout backed by spatial data workflows.',
      outcomes: [
        'PostGIS-powered borehole household counting workflows',
        'Spatial analytics and structured reporting interface',
        'Live availability monitoring and adaptive light/dark UI',
      ],
    },
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostGIS', 'GIS'],
  },
  {
    id: 'oyugreen-gps-camera',
    index: '02',
    name: 'OYU Green GPS Camera',
    category: 'Digital Product',
    shortDescription:
      'Private, offline-first, ad-free GPS camera app built for OYU Green with a mandatory ±100m accuracy threshold for photo and video documentation.',
    coverImage: './images/oyugreen-gps-camera.jpg',
    coverAlt: 'Dark monochrome street map with geo-tagged site markers and location photo callouts for OYU Green GPS Camera',
    artwork: 'prism',
    statusLabel: 'Live · Private Release',
    isPlaceholder: false,
    year: '2026',
    liveUrl:
      'https://drive.google.com/file/d/1ziB3Xfr9MAdcOYre48NQub3sNOG-sfhB/view?usp=drive_link',
    liveUrlLabel: 'Open Protected Package',
    details: {
      overview:
        'Private, organization-specific GPS camera application independently developed by Sachin Sharma for OYU Green (December 2026). Built to replace ad-heavy, internet-dependent third-party GPS camera tools with a focused, lightweight, and reliable capture workflow for internal records.',
      architecture:
        'Purpose-built around essential offline documentation—removing promotional interruptions, excess modules, and unnecessary storage overhead while enforcing GPS accuracy validation prior to capture. Planned future enhancements (not yet implemented) include configurable accuracy thresholds, standardized overlays and branding, structured file naming and export, and iterative usability refinements.',
      outcomes: [
        'Offline GPS-tagged photo and video capture without internet dependency',
        'Mandatory ±100m GPS accuracy restriction preventing low-precision captures',
        'Advertisement-free, lightweight, and fast performance for daily field use',
        'Private, customizable internal application built exclusively for OYU Green',
      ],
    },
    stack: ['Android', 'Offline-First', 'GPS / Location', 'Photo & Video', 'Custom App'],
  },
  {
    id: 'concept-02',
    index: '03',
    name: 'Project Slot 03 — Cross-Platform Product Suite',
    category: 'Digital Product',
    shortDescription:
      'Editable placeholder representing a unified mobile, desktop, and web product architecture.',
    coverAlt: 'Minimal horizon line and grid structure for Project Slot 03',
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
    index: '04',
    name: 'Project Slot 04 — Editorial Flagship Platform',
    category: 'Web Experience',
    shortDescription:
      'Editable placeholder for a high-performance interactive web platform and brand system.',
    coverAlt: 'Architectural prism geometry graphic for Project Slot 04',
    artwork: 'signal',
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
]
