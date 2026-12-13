import { useEffect, useRef } from 'react'

/**
 * Custom cursor: a solid dot that snaps to the pointer, plus a ring that
 * trails behind it and grows over interactive elements. Mix-blend-mode keeps
 * it visible on both light and dark backgrounds. Fine pointers only.
 */
export default function LiquidCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring || !fine || reduced) return undefined

    document.documentElement.classList.add('has-custom-cursor')
    const pos = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    let hovering = false
    let raf = 0

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      dot.style.opacity = '1'
      ring.style.opacity = '1'
      const isInteractive = !!e.target.closest?.('a, button, [role="button"], input, textarea, select')
      if (isInteractive !== hovering) {
        hovering = isInteractive
        ring.classList.toggle('is-hovering', hovering)
      }
    }

    const tick = () => {
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      ringPos.x += (pos.x - ringPos.x) * 0.2
      ringPos.y += (pos.y - ringPos.y) * 0.2
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [])

  return (
    <div className="custom-cursor" aria-hidden="true">
      <div ref={ringRef} className="custom-cursor__ring" />
      <div ref={dotRef} className="custom-cursor__dot" />
    </div>
  )
}
