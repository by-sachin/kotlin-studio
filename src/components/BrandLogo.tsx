interface BrandLogoProps {
  className?: string
  inverted?: boolean
  label?: string
}

/**
 * Full KOTLIN STUDIO lockup: stacked "Studio kotlin™" wordmark
 * paired with the chamfered geometric origami bird emblem.
 */
export function BrandLogo({
  className = 'h-9 w-auto',
  inverted = false,
  label = 'Studio kotlin',
}: BrandLogoProps) {
  const foreground = inverted ? '#09090B' : '#F5F4F0'
  const birdStroke = inverted ? '#F5F4F0' : '#09090B'

  return (
    <svg
      viewBox="0 0 412 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={className}
    >
      {/* Stacked geometric wordmark */}
      <g fill={foreground}>
        <text
          x="4"
          y="88"
          fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          fontSize="88"
          fontWeight="700"
          letterSpacing="-4.8"
        >
          Studio
        </text>
        <text
          x="257"
          y="39"
          fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          fontSize="14"
          fontWeight="600"
          letterSpacing="0.4"
        >
          TM
        </text>
        <text
          x="104"
          y="140"
          fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          fontSize="58"
          fontWeight="700"
          letterSpacing="-3"
        >
          kotlin
        </text>
      </g>

      {/* Chamfered badge with bottom-left angled corner */}
      <polygon points="300,32 398,32 398,146 324,146 300,122" fill={foreground} />

      {/* Geometric origami bird mark */}
      <g
        stroke={birdStroke}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="354,67 379,76 356,86" fill="none" />
        <polygon points="319,82 354,67 356,86 339,90" fill="none" />
        <polygon points="339,90 361,86 352,103 328,112" fill="none" />
        <line x1="339" y1="90" x2="352" y2="103" />
      </g>
    </svg>
  )
}
