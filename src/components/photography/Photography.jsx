import { ScrollReveal, TextReveal } from '../../components/ui/ScrollReveal'
import { Section, SectionHeader } from '../../components/ui/Section'
import { SparklesIcon } from '../../components/icons'
import PhotoRibbon from './PhotoRibbon'
import { photos } from '../../data/photos'

export default function Photography() {
  return (
    <Section id="photography" variant="default" size="large" aria-labelledby="photography-title">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
        <ScrollReveal delay={0}>
          <SectionHeader
            id="photography-title"
            label="Photography"
            title="Visual Stories"
            description="Light, composition, and moment. Captured frames from behind the lens."
            align="left"
          />
        </ScrollReveal>
      </div>

      {/* Full-width 3D ribbon: scroll to travel along the photos */}
      <div style={{ marginTop: '3rem' }}>
        <PhotoRibbon photos={photos} />
      </div>

      <ScrollReveal delay={300} triggerOnce>
        <div
          className="creative-philosophy"
          style={{
            marginTop: '4rem',
            padding: '3rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'var(--electric-blue)' }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-default)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--electric-blue)',
                flexShrink: 0,
              }}
            >
              <SparklesIcon size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 1rem' }}>
                The Creative Process
              </h3>
              <TextReveal
                as="p"
                staggerDelay={150}
                style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', lineHeight: 1.75, color: 'var(--text-secondary)', margin: 0 }}
              >
                Whether it's framing a photograph, editing a sequence, or writing code — the process is the same. Observe. Experiment. Iterate. The tools change, but the craft remains: making decisions with intention, embracing constraints, and finding beauty in the details.
              </TextReveal>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </Section>
  )
}
