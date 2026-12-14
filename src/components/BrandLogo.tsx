interface BrandLogoProps {
  className?: string
  inverted?: boolean
  label?: string
}

/**
 * Full KOTLIN STUDIO lockup: stacked "Studio kotlin™" wordmark
 * paired with the exact chamfered geometric origami bird emblem.
 */
export function BrandLogo({
  className = 'h-9 w-auto',
  inverted = false,
  label = 'Studio kotlin',
}: BrandLogoProps) {
  const foreground = inverted ? '#09090B' : '#F5F4F0'
  const birdFill = inverted ? '#F5F4F0' : '#09090B'

  return (
    <svg
      viewBox="0 0 416 158"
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
      <g transform="translate(298, 28)">
        <polygon points="0,0 106,0 106,118 44,118 0,85" fill={foreground} />

        {/* Exact bird silhouette with 3 geometric cutouts and curved lower-right body */}
        <path
          fill={birdFill}
          fillRule="evenodd"
          clipRule="evenodd"
          d="
            M 56.5 24.5
            L 84 38.5
            L 67 44.5
            L 73.5 61.5
            Q 76.5 75.5 62.5 80.5
            L 31 90
            L 39.5 65.5
            L 19 54.5
            L 48 44.5
            Z
            M 60 32.5 L 56.5 41.5 L 68 38 Z
            M 60.5 48 L 36.5 55 L 67 66.5 Z
            M 44 65 L 61.5 72 L 41.5 79.5 Z
          "
        />
      </g>
    </svg>
  )
}
