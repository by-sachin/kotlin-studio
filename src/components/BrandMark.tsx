interface BrandMarkProps {
  className?: string
  inverted?: boolean
}

/**
 * Chamfered geometric origami bird emblem for KOTLIN STUDIO.
 */
export function BrandMark({ className = 'h-7 w-6', inverted = false }: BrandMarkProps) {
  const badgeFill = inverted ? '#09090B' : '#F5F4F0'
  const birdStroke = inverted ? '#F5F4F0' : '#09090B'

  return (
    <svg
      viewBox="0 0 52 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Chamfered badge with angled bottom-left corner */}
      <polygon points="1,1 51,1 51,59 14,59 1,46" fill={badgeFill} />

      {/* Geometric origami bird mark */}
      <g
        stroke={birdStroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Head & beak */}
        <polygon points="29,17 42,22 30,27" fill="none" />
        {/* Upper wing / crest */}
        <polygon points="10,25 29,17 30,27 21,29" fill="none" />
        {/* Lower body & tail */}
        <polygon points="21,29 33,27 28,36 15,41" fill="none" />
        {/* Origami inner fold */}
        <line x1="21" y1="29" x2="28" y2="36" />
      </g>
    </svg>
  )
}
