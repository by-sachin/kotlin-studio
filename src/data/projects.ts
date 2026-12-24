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
  /**
   * Optional message displayed inside ProjectModal when `liveUrl` is omitted.
   */
  noLinkLabel?: string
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
    id: 'ai-document-extraction',
    index: '03',
    name: 'AI Document & Image Data Extraction Automation Tool',
    category: 'AI & Automation',
    shortDescription:
      'AI- and OCR-powered bulk automation tool that reads ID cards, forms, survey photos, and borehole boards and exports structured TXT, Excel, CSV, or JSON datasets.',
    coverImage: './images/ai-document-extraction.jpg',
    coverAlt:
      'Dark dot-grid pipeline diagram showing multiple input streams converging into Automation for AI Document & Image Data Extraction Automation Tool',
    artwork: 'horizon',
    statusLabel: 'Planned · Concept Spec',
    isPlaceholder: false,
    noLinkLabel: 'Planned release — link pending',
    year: '2026',
    details: {
      overview:
        'AI-powered automation platform designed to eliminate manual data entry by converting hundreds or thousands of unstructured images and documents—such as National ID cards, registration forms, survey photographs, borehole information boards, and handwritten notes—into organized, searchable, downloadable digital data.',
      architecture:
        'Combines OCR (Optical Character Recognition) and AI-based image understanding with automated bulk processing and custom field selection (for example, uploading 500 National ID images and extracting only Full Name, Date of Birth, and National ID Number). Maintains image-to-data mapping for verification, validates missing fields, unclear text, duplicate records, and unreadable images with human review/correction, and protects sensitive records via secure storage, access controls, and auto-deletion options.',
      outcomes: [
        'Bulk upload & automated processing for hundreds or thousands of images without manual review of each file',
        'Automatic & custom field extraction across multiple formats, layouts, and languages (Name, DOB, ID, Gender, Address, Contact, and more)',
        'Structured column output downloadable as TXT, Excel (XLSX), CSV, or JSON files',
        'AI image understanding for ID cards, forms, survey photographs, borehole boards, and handwritten documents',
        'Data validation flagging missing info, unclear text, duplicate records, and unreadable images with editable review',
        'Image-to-data mapping linking every extracted row back to its source image for verification',
        'Privacy and security controls including secure storage, access restrictions, and automatic deletion options',
      ],
    },
    stack: [
      'OCR',
      'AI Document Processing',
      'Bulk Processing',
      'Data Validation',
      'Privacy & Access Control',
      'XLSX / CSV / JSON / TXT',
    ],
  },
  {
    id: 'ecommerce-website',
    index: '04',
    name: 'E-Commerce Website',
    category: 'Web Experience',
    shortDescription:
      'Fully functional, responsive online shopping platform with product search and filtering, shopping cart, authentication, order tracking, and an admin dashboard.',
    coverImage: './images/ecommerce-website.jpg',
    coverAlt: 'Monochrome 3D shopping cart with package on a dark motion-blurred backdrop for E-Commerce Website',
    artwork: 'signal',
    statusLabel: 'Built · Web Platform',
    isPlaceholder: false,
    noLinkLabel: 'Demo link pending',
    year: '2026',
    details: {
      overview:
        'Designed and developed a fully functional, responsive E-Commerce Website delivering a seamless online shopping experience—allowing customers to explore products, browse categories, view detailed product information, manage their shopping cart, and place orders through an intuitive interface.',
      architecture:
        'Structured for scalable product discovery and online order processing, combining responsive storefront layouts, search and filtering, secure user authentication and account management, streamlined cart/checkout flows, order tracking, and a dedicated admin dashboard.',
      outcomes: [
        'Product management displaying images, descriptions, pricing, and categories',
        'Product search and filtering across categories, prices, and attributes',
        'Shopping cart supporting add, remove, and quantity updates with easy checkout',
        'Secure user registration, login, account management, and order tracking',
        'Responsive design optimized for desktop, tablet, and mobile devices',
        'Admin dashboard for managing products, categories, customers, and orders',
      ],
    },
    stack: [
      'Responsive Web',
      'E-Commerce',
      'Search & Filtering',
      'Authentication',
      'Order Management',
      'Admin Dashboard',
    ],
  },
]
