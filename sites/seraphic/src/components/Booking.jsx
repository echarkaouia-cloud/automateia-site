import { useEffect, useRef } from 'react'
import { animateTitleChars } from '../utils/animations'
import { useMagnetic } from '../hooks/useMagnetic'

export const Booking = () => {
  const titleRef = useRef(null)
  const btnRef = useMagnetic(0.3)

  useEffect(() => {
    animateTitleChars(titleRef.current)
  }, [])

  return (
    <section className="relative py-28 md:py-36 px-6 md:px-12 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1008] via-[#0a0a0a] to-[#1f1606]" />
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(201,169,110,0.15), transparent 50%), radial-gradient(circle at 70% 70%, rgba(232,201,138,0.1), transparent 50%)'
        }}
      />

      {/* Animated decorative rings */}
      <div className="absolute left-10 top-10 w-40 h-40 border border-gold/20 rounded-full hidden md:block" />
      <div className="absolute right-10 bottom-10 w-56 h-56 border border-gold/10 rounded-full hidden md:block" />

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <p className="section-label">— Réservation en ligne —</p>
        <h2 ref={titleRef} className="section-title">
          Prête à vous offrir le <span className="italic gold-text">meilleur soin</span> ?
        </h2>
        <p className="text-champagne/70 text-lg mb-10 max-w-xl mx-auto">
          Réservez votre rendez-vous en quelques clics. Rhyzelaine vous accueille dans un cadre
          premium pour un moment d'exception.
        </p>
        <a
          ref={btnRef}
          href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold text-base"
        >
          Réserver sur Planity
        </a>
      </div>
    </section>
  )
}
