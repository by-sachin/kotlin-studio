import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function CustomCursor() {
  const reducedMotion = useReducedMotion()
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [cursorLabel, setCursorLabel] = useState<string | null>(null)
  const [isInteractive, setIsInteractive] = useState(false)

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      setEnabled(false)
      return
    }

    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)')
    const syncPointer = () => setEnabled(finePointer.matches)
    syncPointer()

    finePointer.addEventListener('change', syncPointer)
    return () => finePointer.removeEventListener('change', syncPointer)
  }, [reducedMotion])

  useEffect(() => {
    if (!enabled) return

    let mouseX = -100
    let mouseY = -100
    let currentX = -100
    let currentY = -100
    let rafId = 0

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      setVisible(true)

      const target = e.target as HTMLElement | null
      const cursorTarget = target?.closest<HTMLElement>('[data-cursor]')
      if (cursorTarget) {
        setCursorLabel(cursorTarget.dataset.cursor || null)
        setIsInteractive(true)
        return
      }

      const interactiveEl = target?.closest('a, button, input, select, textarea')
      setCursorLabel(null)
      setIsInteractive(Boolean(interactiveEl))
    }

    const onPointerLeave = () => {
      setVisible(false)
    }

    const animate = () => {
      currentX += (mouseX - currentX) * 0.22
      currentY += (mouseY - currentY) * 0.22

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
      }
      rafId = window.requestAnimationFrame(animate)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)
    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerLeave)
      window.cancelAnimationFrame(rafId)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 mix-blend-difference transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {cursorLabel ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#F5F4F0]/80 bg-[#F5F4F0] text-[10px] font-mono tracking-[0.16em] text-[#09090B] uppercase transition-transform duration-200">
          {cursorLabel}
        </div>
      ) : (
        <div
          className={`rounded-full border border-[#F5F4F0] transition-all duration-200 ${
            isInteractive
              ? 'h-7 w-7 bg-[#F5F4F0]/15'
              : 'h-2.5 w-2.5 bg-[#F5F4F0]'
          }`}
        />
      )}
    </div>
  )
}
