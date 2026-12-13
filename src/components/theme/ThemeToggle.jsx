import { useRef } from 'react'
import { useTheme } from '../../hooks/useTheme'

const COLORS = {
  dark: '#4d0a35',
  light: '#ffafbf',
}

/**
 * Fixed top-right switch. A solid colour wipe spreads out from the button,
 * the theme swaps under it, then the wipe fades away.
 */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const busy = useRef(false)
  const next = theme === 'dark' ? 'light' : 'dark'

  const handleClick = (e) => {
    if (busy.current) return
    busy.current = true
    const target = next
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setTheme(target)
      busy.current = false
      return
    }

    const rect = e.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

    const wipe = document.createElement('div')
    wipe.setAttribute('aria-hidden', 'true')
    Object.assign(wipe.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '9000',
      pointerEvents: 'none',
      background: COLORS[target],
    })
    document.body.appendChild(wipe)

    const grow = wipe.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
      ],
      { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
    )

    grow.onfinish = () => {
      setTheme(target)
      requestAnimationFrame(() => {
        const fade = wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' })
        fade.onfinish = () => {
          wipe.remove()
          busy.current = false
        }
      })
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleClick}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__knob" data-theme-state={theme} />
      </span>
      <span className="theme-toggle__label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  )
}
