import { useEffect, useRef } from 'react'

const HEAD_RADIUS = 26
const TAIL_COUNT = 7
const POINTS = 56

/**
 * Liquid cursor — a physical blob, not a fixed dot.
 * - The head follows the pointer with spring + damping (inertia).
 * - Its outline stretches along the direction of travel and wobbles with speed.
 * - A chain of smaller droplets trails behind; an SVG goo filter fuses them.
 * - A glossy highlight and faint chromatic edges give it a liquid surface.
 * Fine pointers only, and skipped when reduced motion is requested.
 */
export default function LiquidCursor() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = canvasRef.current
    if (!canvas || !fine || reduced) return undefined

    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let fill = '#e92a8a'
    const highlight = 'color-mix(in srgb, var(--text-primary) 55%, transparent)'
    const readColours = () => {
      const cs = getComputedStyle(document.documentElement)
      fill = cs.getPropertyValue('--electric-blue').trim() || fill
    }
    readColours()
    const themeObserver = new MutationObserver(readColours)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const mouse = { x: -200, y: -200, seen: false }
    const head = { x: -200, y: -200, vx: 0, vy: 0 }
    const tail = Array.from({ length: TAIL_COUNT }, () => ({ x: -200, y: -200, vx: 0, vy: 0 }))
    let hover = 0 // 0..1 eased
    let hoverTarget = 0
    let raf = 0
    let t = 0

    const onMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (!mouse.seen) {
        mouse.seen = true
        tail.forEach((p) => {
          p.x = mouse.x
          p.y = mouse.y
        })
        head.x = mouse.x
        head.y = mouse.y
      }
      const el = e.target
      hoverTarget = el && el.closest && el.closest('a, button, [role="button"], input, textarea, select, [data-cursor="grow"]') ? 1 : 0
    }

    const blobPath = (cx, cy, radius, vx, vy, speed, time) => {
      const angle = Math.atan2(vy, vx)
      const stretch = Math.min(speed * 0.055, 0.55)
      const wobble = Math.min(speed, 10) / 10
      ctx.beginPath()
      for (let i = 0; i <= POINTS; i++) {
        const th = (i / POINTS) * Math.PI * 2
        const along = Math.cos(th - angle)
        const f =
          1 +
          stretch * along +
          0.05 * wobble * Math.sin(3 * th + time * 0.012) +
          0.03 * wobble * Math.cos(5 * th - time * 0.008)
        const r = radius * f
        const x = cx + Math.cos(th) * r
        const y = cy + Math.sin(th) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
    }

    const tick = () => {
      t += 1
      hover += (hoverTarget - hover) * 0.18
      const scale = 1 + hover * 0.9

      // Head: spring toward pointer with damping
      head.vx = (head.vx + (mouse.x - head.x) * 0.32) * 0.66
      head.vy = (head.vy + (mouse.y - head.y) * 0.32) * 0.66
      head.x += head.vx
      head.y += head.vy
      const speed = Math.hypot(head.vx, head.vy)

      // Tail: each droplet follows the one in front of it
      tail.forEach((p, i) => {
        const lead = i === 0 ? head : tail[i - 1]
        p.vx = (p.vx + (lead.x - p.x) * (0.36 - i * 0.03)) * 0.68
        p.vy = (p.vy + (lead.y - p.y) * (0.36 - i * 0.03)) * 0.68
        p.x += p.vx
        p.y += p.vy
      })

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = fill

      // Main body
      const headR = HEAD_RADIUS * scale * (1 - hover * 0.15)
      blobPath(head.x, head.y, headR, head.vx, head.vy, speed, t)
      ctx.fill()

      // Trailing droplets (shrinking)
      tail.forEach((p, i) => {
        const r = headR * (0.85 - i * 0.07)
        if (r <= 1) return
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      })

      // Glossy highlight on the head + chromatic edge
      const hx = head.x - headR * 0.32
      const hy = head.y - headR * 0.36
      const hr = headR * 0.32
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35 * (1 - hover)
      ctx.fillStyle = 'rgb(0, 200, 255)'
      blobPath(head.x + 1.5, head.y, headR, head.vx, head.vy, speed, t)
      ctx.fill()
      ctx.restore()

      ctx.fillStyle = highlight
      ctx.beginPath()
      ctx.ellipse(hx, hy, hr, hr * 0.6, -0.6, 0, Math.PI * 2)
      ctx.fill()

      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
      themeObserver.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="liquid-cursor" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="liquid-goo" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <canvas ref={canvasRef} className="liquid-cursor__canvas" />
    </div>
  )
}
