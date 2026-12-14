import type { ReactNode } from 'react'
import { useInView } from '../hooks/useInView'

interface RevealProps {
  children: ReactNode
  delayMs?: number
  className?: string
}

export function Reveal({ children, delayMs = 0, className = '' }: RevealProps) {
  const { ref, isVisible } = useInView()

  return (
    <div
      ref={ref}
      data-visible={isVisible ? 'true' : 'false'}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`studio-reveal ${className}`}
    >
      {children}
    </div>
  )
}
