import { CameraIcon, FilmIcon, ImageIcon } from '../../components/icons'

/**
 * Placeholder Image Component
 * Shows elegant placeholders until real photos are provided
 */
export default function PlaceholderImage({
  type = 'photo',
  aspectRatio = '4/3',
  className = '',
  style,
  index = 0,
  ...props
}) {
  const icons = {
    photo: CameraIcon,
    film: FilmIcon,
    default: ImageIcon,
  }

  const Icon = icons[type] || icons.default

  const gradients = [
    'var(--bg-secondary)',
    'var(--bg-secondary)',
    'var(--bg-secondary)',
    'var(--bg-secondary)',
    'var(--bg-secondary)',
  ]

  const gradient = gradients[index % gradients.length]

  return (
    <div
      className="placeholder-image"
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        borderRadius: '16px',
        background: gradient,
        border: '1px solid var(--border-subtle)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        padding: '2rem',
        textAlign: 'center',
        ...style,
        ...(className ? { className: `placeholder-image ${className}` } : {}),
      }}
      {...props}
    >
      <div
        className="placeholder-icon"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'color-mix(in srgb, var(--text-primary) 5%, transparent)',
          border: '1px solid color-mix(in srgb, var(--text-primary) 10%, transparent)',
          color: 'color-mix(in srgb, var(--text-primary) 60%, transparent)',
        }}
      >
        <Icon size={32} />
      </div>
      <div className="placeholder-text" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <span
          className="placeholder-label"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.125rem',
            fontWeight: 500,
            color: 'color-mix(in srgb, var(--text-primary) 80%, transparent)',
          }}
        >
          {type === 'photo' ? 'Photography' : type === 'film' ? 'Filmmaking' : 'Visual Work'}
        </span>
        <span
          className="placeholder-hint"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'color-mix(in srgb, var(--text-primary) 40%, transparent)',
          }}
        >
          Placeholder — replace with your work
        </span>
      </div>

      {/* Subtle animated accent */}
      <div
        className="placeholder-accent"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'transparent',
          backgroundSize: '200% 100%',
          animation: 'shimmer 3s ease-in-out infinite',
          opacity: 0.5,
        }}
      />
    </div>
  )
}