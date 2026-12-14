import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'

interface UseInViewOptions {
  threshold?: number
  rootMargin?: string
}

export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOptions = {},
) {
  const { threshold = 0.12, rootMargin = '0px 0px -48px 0px' } = options
  const reducedMotion = useReducedMotion()
  const ref = useRef<T | null>(null)
  const [isVisible, setIsVisible] = useState<boolean>(reducedMotion)

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true)
      return
    }

    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [reducedMotion, threshold, rootMargin])

  return { ref, isVisible }
}
