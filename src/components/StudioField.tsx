import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

/**
 * Architectural precision lattice & harmonic surface rendered on HTML5 Canvas.
 * Represents structured engineering, creative exploration, and emergent intelligence
 * using restrained monochrome geometry. Automatically pauses when offscreen and
 * degrades to a clean static render when prefers-reduced-motion is enabled.
 */
export function StudioField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let pointerX = 0.5
    let pointerY = 0.5
    let targetX = 0.5
    let targetY = 0.5
    let isInViewport = true
    let rafId = 0
    let startTime = performance.now()

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(rect.width, 1)
      height = Math.max(rect.height, 1)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const renderFrame = (elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height)

      pointerX += (targetX - pointerX) * 0.05
      pointerY += (targetY - pointerY) * 0.05

      const cols = width < 640 ? 12 : 18
      const rows = width < 640 ? 10 : 14
      const padX = width * 0.1
      const padY = height * 0.12
      const gridW = width - padX * 2
      const gridH = height - padY * 2

      // Precompute deformed architectural lattice points
      const points: { x: number; y: number; intensity: number }[][] = []

      for (let r = 0; r <= rows; r++) {
        const rowPoints: { x: number; y: number; intensity: number }[] = []
        const ny = r / rows
        for (let c = 0; c <= cols; c++) {
          const nx = c / cols
          const baseX = padX + nx * gridW
          const baseY = padY + ny * gridH

          const dx = nx - pointerX
          const dy = ny - pointerY
          const dist = Math.sqrt(dx * dx + dy * dy)
          const influence = Math.max(0, 1 - dist * 1.65)

          const wave =
            Math.sin(nx * 4.2 + elapsedSec * 0.85) *
            Math.cos(ny * 3.6 - elapsedSec * 0.65)

          const offsetX = wave * 8 + dx * influence * -18
          const offsetY = wave * 12 + dy * influence * -18

          rowPoints.push({
            x: baseX + offsetX,
            y: baseY + offsetY,
            intensity: Math.min(1, 0.25 + influence * 0.65 + (wave + 1) * 0.12),
          })
        }
        points.push(rowPoints)
      }

      // Draw ultra-subtle structural hairline contours
      ctx.lineWidth = 0.8
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath()
        for (let c = 0; c <= cols; c++) {
          const p = points[r][c]
          if (c === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        const rowAlpha = 0.07 + Math.sin((r / rows) * Math.PI) * 0.09
        ctx.strokeStyle = `rgba(245, 244, 240, ${rowAlpha.toFixed(3)})`
        ctx.stroke()
      }

      for (let c = 0; c <= cols; c++) {
        ctx.beginPath()
        for (let r = 0; r <= rows; r++) {
          const p = points[r][c]
          if (r === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        const colAlpha = 0.05 + Math.sin((c / cols) * Math.PI) * 0.08
        ctx.strokeStyle = `rgba(245, 244, 240, ${colAlpha.toFixed(3)})`
        ctx.stroke()
      }

      // Draw precision nodes at lattice intersections
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const p = points[r][c]
          const isAccentNode = (r + c) % 5 === 0
          const radius = isAccentNode ? 1.8 : 1.0
          const alpha = isAccentNode ? p.intensity * 0.72 : p.intensity * 0.34
          ctx.fillStyle = `rgba(245, 244, 240, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Precision focal reticle near active pointer / studio axis
      const axisX = padX + pointerX * gridW
      const axisY = padY + pointerY * gridH
      ctx.strokeStyle = 'rgba(245, 244, 240, 0.18)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.arc(axisX, axisY, 26, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(axisX - 36, axisY)
      ctx.lineTo(axisX - 18, axisY)
      ctx.moveTo(axisX + 18, axisY)
      ctx.lineTo(axisX + 36, axisY)
      ctx.moveTo(axisX, axisY - 36)
      ctx.lineTo(axisX, axisY - 18)
      ctx.moveTo(axisX, axisY + 18)
      ctx.lineTo(axisX, axisY + 36)
      ctx.stroke()
    }

    resize()

    if (reducedMotion) {
      renderFrame(0.6)
      window.addEventListener('resize', () => {
        resize()
        renderFrame(0.6)
      })
      return
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height
      targetX = Math.max(0.1, Math.min(0.9, nx))
      targetY = Math.max(0.1, Math.min(0.9, ny))
    }

    const onPointerLeave = () => {
      targetX = 0.56
      targetY = 0.44
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    observer.observe(container)

    const loop = (now: number) => {
      if (isInViewport) {
        renderFrame((now - startTime) / 1000)
      }
      rafId = window.requestAnimationFrame(loop)
    }

    const handleResize = () => {
      resize()
      startTime = performance.now()
    }

    window.addEventListener('resize', handleResize)
    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerleave', onPointerLeave)
    rafId = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      observer.disconnect()
    }
  }, [reducedMotion])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden border border-white/10 bg-[#0C0C0F]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Subtle architectural coordinate markings */}
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#8C8C94] uppercase">
        <span className="inline-block h-1.5 w-1.5 bg-[#F5F4F0]/75" />
        <span>KS // FIELD MATRIX</span>
      </div>
      <div className="pointer-events-none absolute right-4 bottom-4 font-mono text-[10px] tracking-[0.16em] text-[#8C8C94]">
        56.04°N · ARCHIVE 26
      </div>
    </div>
  )
}
