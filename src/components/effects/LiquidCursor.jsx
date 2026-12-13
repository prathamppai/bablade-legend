import { useEffect, useRef } from 'react'

/**
 * Liquid cursor: three springy blobs trail the pointer and merge through an
 * SVG "goo" filter. Only on fine pointers (mouse / trackpad) and when motion
 * is allowed.
 */
export default function LiquidCursor() {
  const wrapRef = useRef(null)

  useEffect(() => {
    const canFine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canFine || reduced) return undefined

    const wrap = wrapRef.current
    const blobs = Array.from(wrap.querySelectorAll('.liquid-cursor__blob'))
    const pos = blobs.map(() => ({ x: -100, y: -100 }))
    const target = { x: -100, y: -100 }
    let raf

    const onMove = (e) => {
      target.x = e.clientX
      target.y = e.clientY
      const hovering = !!e.target.closest?.('a, button, [role="button"], input, textarea, select, [data-cursor="grow"]')
      wrap.classList.toggle('is-hovering', hovering)
    }

    const tick = () => {
      pos.forEach((p, i) => {
        const lead = i === 0 ? target : pos[i - 1]
        const ease = 0.22 - i * 0.05
        p.x += (lead.x - p.x) * ease
        p.y += (lead.y - p.y) * ease
        const scale = 1 - i * 0.18
        blobs[i].style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${scale})`
      })
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    wrap.classList.add('is-active')

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
      wrap.classList.remove('is-active')
    }
  }, [])

  return (
    <div ref={wrapRef} className="liquid-cursor" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="liquid-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <div className="liquid-cursor__group">
        <span className="liquid-cursor__blob liquid-cursor__blob--main" />
        <span className="liquid-cursor__blob" />
        <span className="liquid-cursor__blob" />
      </div>
    </div>
  )
}
