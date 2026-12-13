/**
 * Hero — split, solid-colour layout inspired by the reference video:
 * a flat accent panel with oversized type, and a full-height photo beside it.
 */
export default function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="hero__panel">
        <p className="hero__eyebrow">Pratham Pai — Technology meets creativity</p>

        <h1 id="hero-title" className="hero__title">
          Babladé
          <span className="hero__title-line">Legend</span>
        </h1>

        <div className="hero__footer">
          <p className="hero__roles">
            Student • Technology Enthusiast • Photographer • Filmmaker • Creative Coder
          </p>
          <div className="hero__actions">
            <a href="#projects" className="hero__btn hero__btn--solid">
              Explore projects <span aria-hidden="true">→</span>
            </a>
            <a href="#about" className="hero__btn">
              About me
            </a>
          </div>
        </div>
      </div>

      <figure className="hero__photo">
        <img src="/bablade.jpg" alt="Pratham Pai — Babladé Legend" />
      </figure>

      <a href="#about" className="hero__scroll" aria-label="Scroll to about">
        Scroll ↓
      </a>
    </section>
  )
}
