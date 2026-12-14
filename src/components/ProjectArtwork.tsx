import type { ArtworkVariant } from '../data/projects'

interface ProjectArtworkProps {
  variant: ArtworkVariant
  coverImage?: string
  alt: string
}

export function ProjectArtwork({ variant, coverImage, alt }: ProjectArtworkProps) {
  if (coverImage) {
    return (
      <img
        src={coverImage}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0E0E11] transition-transform duration-700 ease-out group-hover:scale-[1.02]">
      {variant === 'lattice' && (
        <svg
          viewBox="0 0 640 400"
          role="img"
          aria-label={alt}
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <pattern id="grid-lattice" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" stroke="rgba(245,244,240,0.08)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="640" height="400" fill="url(#grid-lattice)" />
          <rect
            x="160"
            y="80"
            width="320"
            height="240"
            stroke="rgba(245,244,240,0.45)"
            strokeWidth="1.2"
          />
          <line x1="160" y1="200" x2="480" y2="200" stroke="rgba(245,244,240,0.22)" />
          <line x1="320" y1="80" x2="320" y2="320" stroke="rgba(245,244,240,0.22)" />
          <circle cx="320" cy="200" r="68" stroke="rgba(245,244,240,0.75)" strokeWidth="1.2" />
          <circle cx="320" cy="200" r="4" fill="#F5F4F0" />
          <circle cx="160" cy="80" r="3" fill="#F5F4F0" />
          <circle cx="480" cy="320" r="3" fill="#F5F4F0" />
        </svg>
      )}

      {variant === 'horizon' && (
        <svg
          viewBox="0 0 640 400"
          role="img"
          aria-label={alt}
          className="h-full w-full"
          fill="none"
        >
          {Array.from({ length: 11 }).map((_, idx) => {
            const y = 70 + idx * 26
            return (
              <line
                key={idx}
                x1="80"
                y1={y}
                x2="560"
                y2={y}
                stroke={`rgba(245,244,240,${0.08 + idx * 0.045})`}
                strokeWidth="1"
              />
            )
          })}
          <rect
            x="210"
            y="96"
            width="220"
            height="208"
            fill="#0E0E11"
            stroke="rgba(245,244,240,0.7)"
            strokeWidth="1.2"
          />
          <line x1="210" y1="304" x2="430" y2="96" stroke="rgba(245,244,240,0.35)" />
        </svg>
      )}

      {variant === 'prism' && (
        <svg
          viewBox="0 0 640 400"
          role="img"
          aria-label={alt}
          className="h-full w-full"
          fill="none"
        >
          <polygon
            points="320,66 490,316 150,316"
            stroke="rgba(245,244,240,0.72)"
            strokeWidth="1.2"
          />
          <polygon
            points="320,124 432,292 208,292"
            stroke="rgba(245,244,240,0.28)"
            strokeWidth="1"
          />
          <line x1="320" y1="66" x2="320" y2="316" stroke="rgba(245,244,240,0.22)" />
          <line x1="90" y1="200" x2="550" y2="200" stroke="rgba(245,244,240,0.14)" />
          <circle cx="320" cy="200" r="3.5" fill="#F5F4F0" />
        </svg>
      )}

      {variant === 'signal' && (
        <svg
          viewBox="0 0 640 400"
          role="img"
          aria-label={alt}
          className="h-full w-full"
          fill="none"
        >
          <path
            d="M 70 200 Q 150 90, 230 200 T 390 200 T 570 200"
            stroke="rgba(245,244,240,0.78)"
            strokeWidth="1.3"
          />
          <path
            d="M 70 200 Q 150 130, 230 200 T 390 200 T 570 200"
            stroke="rgba(245,244,240,0.32)"
            strokeWidth="1"
          />
          <path
            d="M 70 200 Q 150 270, 230 200 T 390 200 T 570 200"
            stroke="rgba(245,244,240,0.18)"
            strokeWidth="1"
          />
          <line x1="70" y1="200" x2="570" y2="200" stroke="rgba(245,244,240,0.12)" />
          <circle cx="230" cy="200" r="3.5" fill="#F5F4F0" />
          <circle cx="390" cy="200" r="3.5" fill="#F5F4F0" />
        </svg>
      )}
    </div>
  )
}
