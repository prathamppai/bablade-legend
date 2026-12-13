import { useEffect, useRef } from 'react'

/**
 * 3D photo ribbon: a pinned section where vertical scroll drives a horizontal
 * track. Cards bend around the viewer based on their distance from centre.
 */
export default function PhotoRibbon({ photos }) {
  const outerRef = useRef(null)
  const trackRef = useRef(null)
  const cardsRef = useRef([])
  const countRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    const outer = outerRef.current
    const track = trackRef.current
    if (!outer || !track) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0

    const update = () => {
      raf = 0
      const vw = window.innerWidth
      const vh = window.innerHeight
      const rect = outer.getBoundingClientRect()
      const scrollable = outer.offsetHeight - vh
      const p = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0
      const maxX = Math.max(0, track.scrollWidth - vw)
      const x = -p * maxX
      track.style.transform = `translate3d(${x}px, 0, 0)`
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
      if (countRef.current) {
        const idx = Math.min(photos.length, Math.floor(p * photos.length) + 1)
        countRef.current.textContent = `${String(idx).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`
      }

      if (reduced) return
      cardsRef.current.forEach((card) => {
        if (!card) return
        const r = card.getBoundingClientRect()
        const centre = r.left + r.width / 2
        const d = Math.max(-1.5, Math.min(1.5, (centre - vw / 2) / (vw / 2)))
        const angle = vw < 640 ? 22 : 28
        const depth = vw < 640 ? 90 : 140
        card.style.transform = `rotateY(${(-d * angle).toFixed(2)}deg) translateZ(${(-Math.abs(d) * depth).toFixed(1)}px)`
      })
    }

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [photos.length])

  return (
    <div
      ref={outerRef}
      className="photo-ribbon"
      style={{ height: `${Math.max(1, photos.length) * 32 + 80}vh` }}
    >
      <div className="photo-ribbon__pin">
        <div className="photo-ribbon__meta" aria-hidden="true">
          <span ref={countRef}>01 / 00</span>
          <span className="photo-ribbon__bar"><i ref={barRef} /></span>
        </div>
        <div className="photo-ribbon__stage">
          <div ref={trackRef} className="photo-ribbon__track">
            {photos.map((photo, i) => (
              <figure
                key={photo.src}
                ref={(el) => (cardsRef.current[i] = el)}
                className="photo-ribbon__card"
                style={{ aspectRatio: photo.aspect }}
              >
                <img src={photo.src} alt={photo.alt} loading="eager" decoding="async" draggable="false" />
                <figcaption>{String(i + 1).padStart(2, '0')}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
