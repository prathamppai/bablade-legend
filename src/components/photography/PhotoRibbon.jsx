import { useEffect, useRef } from 'react'

/**
 * Photo reel: a pinned horizontal strip that glides along as you scroll
 * vertically. Motion is eased (inertia), so the frames flow past one after
 * another instead of snapping like a slideshow. The strip tilts slightly with
 * speed, and each frame bends away from the centre for depth.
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

    let target = 0 // 0..1 scroll progress
    let current = 0 // eased progress
    let lastX = 0
    let velocity = 0
    let raf = 0
    let visible = true

    const readTarget = () => {
      const vh = window.innerHeight
      const rect = outer.getBoundingClientRect()
      const scrollable = outer.offsetHeight - vh
      target = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0
    }

    const frame = () => {
      raf = 0
      const vw = window.innerWidth
      const maxX = Math.max(0, track.scrollWidth - vw)

      // Ease toward the scroll position: the reel drifts into place
      current += (target - current) * (reduced ? 1 : 0.075)
      const x = -current * maxX
      velocity = x - lastX
      lastX = x

      const skew = Math.max(-4, Math.min(4, velocity * 0.12))
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`

      if (barRef.current) barRef.current.style.transform = `scaleX(${current})`
      if (countRef.current) {
        const idx = Math.min(photos.length, Math.floor(current * photos.length) + 1)
        countRef.current.textContent = `${String(idx).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`
      }

      if (!reduced) {
        const cx = vw / 2
        cardsRef.current.forEach((card) => {
          if (!card) return
          const r = card.getBoundingClientRect()
          const d = Math.max(-1.2, Math.min(1.2, (r.left + r.width / 2 - cx) / (vw / 2)))
          card.style.transform = `rotateY(${(-d * 14).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 60).toFixed(1)}px)`
        })
      }

      // Keep animating while the reel is easing or visible on screen
      if (visible && (Math.abs(target - current) > 0.0001 || Math.abs(velocity) > 0.05)) {
        raf = requestAnimationFrame(frame)
      }
    }

    const kick = () => {
      readTarget()
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    io.observe(outer)

    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    kick()

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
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
          <span className="photo-ribbon__bar">
            <i ref={barRef} />
          </span>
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
