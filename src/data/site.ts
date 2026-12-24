export interface NavLink {
  label: string
  href: string
  id: string
}

export interface StudioPillar {
  index: string
  title: string
  description: string
}

export interface ServiceItem {
  index: string
  title: string
  summary: string
  focus: string[]
}

export interface ApproachStep {
  index: string
  title: string
  description: string
  artifact: string
}

export const SITE_CONFIG = {
  brand: 'KOTLIN STUDIO',
  tagline: 'Ideas into Digital Experiences.',
  founder: 'Sachin Sharma',
  founderTitle: 'Founder & Principal Technologist',
  heroLabel: 'INDEPENDENT DIGITAL STUDIO',
  heroHeadline: 'We build what comes next.',
  heroSupporting:
    'From ambitious ideas to meaningful digital experiences. We design and develop technology that moves businesses forward.',
  email: 'studiokotlin@build.com',
  // Replace with your active studio social URLs
  socials: {
    instagram: {
      label: 'Instagram',
      handle: '@kotlinstudio',
      href: 'https://instagram.com/',
      isPlaceholder: true,
    },
    linkedin: {
      label: 'LinkedIn',
      handle: 'KOTLIN STUDIO',
      href: 'https://linkedin.com/',
      isPlaceholder: true,
    },
  },
  // Optional: configure VITE_CONTACT_ENDPOINT in .env (e.g. Formspree / custom API)
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT?.trim() || '',
} as const

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Database', href: '#database', id: 'database' },
  { label: 'Contact', href: '#contact', id: 'contact' },
]

export const ABOUT_PILLARS: StudioPillar[] = [
  {
    index: '01',
    title: 'Independent Thinking',
    description:
      'Unconstrained by legacy templates or agency formulas. Every problem is examined from first principles.',
  },
  {
    index: '02',
    title: 'Thoughtful Design',
    description:
      'Clarity over decoration. Typography, proportion, and interaction crafted to earn every pixel.',
  },
  {
    index: '03',
    title: 'Intelligent Engineering',
    description:
      'Resilient architecture across web, native applications, AI pipelines, and automated systems.',
  },
  {
    index: '04',
    title: 'Continuous Innovation',
    description:
      'Exploring emerging models, interfaces, and workflows to keep products ahead of the curve.',
  },
]

export const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Web Development',
    summary: 'Modern, scalable and high-performance websites.',
    focus: ['Editorial Flagships', 'Web Applications', 'Design Systems', 'Edge Performance'],
  },
  {
    index: '02',
    title: 'Application Development',
    summary: 'Powerful mobile and desktop applications.',
    focus: ['Android & Cross-Platform', 'Desktop Software', 'Offline-First Sync', 'Native Fluidity'],
  },
  {
    index: '03',
    title: 'Software Solutions',
    summary: 'Custom software designed around real-world requirements.',
    focus: ['Internal Platforms', 'API Architecture', 'Cloud Infrastructure', 'Domain Tooling'],
  },
  {
    index: '04',
    title: 'Artificial Intelligence',
    summary: 'AI-powered products, intelligent tools and machine learning solutions.',
    focus: ['LLM & Agent Workflows', 'On-Device Inference', 'Semantic Search', 'Applied ML'],
  },
  {
    index: '05',
    title: 'Automation',
    summary: 'Smart workflows and systems that simplify complex processes.',
    focus: ['Process Orchestration', 'Data Pipelines', 'System Integrations', 'Zero-Friction Ops'],
  },
  {
    index: '06',
    title: 'UI/UX Design',
    summary: 'Thoughtful interfaces and meaningful digital experiences.',
    focus: ['Product Architecture', 'Interactive Prototyping', 'Visual Systems', 'Accessibility'],
  },
  {
    index: '07',
    title: 'Digital Innovation',
    summary: 'Experimental ideas, emerging technologies and custom digital products.',
    focus: ['R&D Prototypes', 'Spatial & Creative Tech', 'Proof of Concept', 'Zero-to-One'],
  },
]

export const APPROACH_STEPS: ApproachStep[] = [
  {
    index: '01',
    title: 'Discover',
    description: 'Understanding the idea, objectives and challenges.',
    artifact: 'Context, technical audit & problem framing',
  },
  {
    index: '02',
    title: 'Define',
    description: 'Planning the strategy and experience.',
    artifact: 'System architecture, scope & interface direction',
  },
  {
    index: '03',
    title: 'Develop',
    description: 'Designing, engineering and building the solution.',
    artifact: 'Iterative design, clean code & intelligence layer',
  },
  {
    index: '04',
    title: 'Deliver',
    description: 'Testing, refining and launching the final product.',
    artifact: 'Performance verification, deployment & handover',
  },
]

export const BUDGET_RANGES = [
  'Prefer not to specify',
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $35,000',
  '$35,000+',
] as const
