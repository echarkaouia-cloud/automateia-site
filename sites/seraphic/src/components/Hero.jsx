import { useEffect, useRef } from 'react'
import { heroTimeline, splitChars } from '../utils/animations'
import { useMagnetic } from '../hooks/useMagnetic'
import { HiArrowDown } from 'react-icons/hi'

export const Hero = () => {
  const titleRef = useRef(null)
  const btn1 = useMagnetic(0.3)
  const btn2 = useMagnetic(0.3)

  useEffect(() => {
    const splits = splitChars('.hero-title')
    const tl = heroTimeline()
    return () => {
      tl.kill()
      splits.forEach((s) => s.revert && s.revert())
    }
  }, [])

  return (
    <section
      id="top"
      className="relative min-h-screen flex items-center justify-center px-6 md:px-12 overflow-hidden"
    >
      <div className="relative z-10 max-w-5xl text-center">
        <div className="hero-label section-label flex items-center justify-center gap-4">
          <span className="h-px w-8 bg-gold" />
          Institut de beauté · Roubaix 59100
          <span className="h-px w-8 bg-gold" />
        </div>

        <h1
          ref={titleRef}
          className="hero-title font-serif text-5xl sm:text-6xl md:text-8xl leading-[1.05] text-champagne mb-8"
        >
          L'Art de la <span className="gold-text italic">Beauté</span>
          <br />à Roubaix
        </h1>

        <p className="hero-subtitle max-w-2xl mx-auto text-lg md:text-xl text-champagne/70 mb-12 leading-relaxed">
          Institut de beauté premium — <span className="text-gold">Rhyzelaine</span> vous accueille
          au cœur de Roubaix pour des soins d'excellence : Hydrafacial, HIFU, épilation lumière
          pulsée, blanchiment dentaire et spray bronzant.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
          <a
            ref={btn1}
            href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
            target="_blank"
            rel="noopener noreferrer"
            className="hero-cta btn-gold"
          >
            Prendre rendez-vous
          </a>
          <a ref={btn2} href="#services" className="hero-cta btn-outline">
            Découvrir nos soins
          </a>
        </div>
      </div>

      <a
        href="#services"
        className="hero-scroll absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-gold/70 hover:text-gold transition-colors"
        aria-label="Scroll"
      >
        <span className="text-xs tracking-[0.3em] uppercase">Scroll</span>
        <HiArrowDown className="text-2xl animate-bounce-slow" />
      </a>

      {/* Side decorative lines */}
      <div className="absolute top-0 left-6 md:left-12 bottom-0 w-px bg-gradient-to-b from-transparent via-gold/20 to-transparent hidden md:block" />
      <div className="absolute top-0 right-6 md:right-12 bottom-0 w-px bg-gradient-to-b from-transparent via-gold/20 to-transparent hidden md:block" />
    </section>
  )
}
