import { useEffect, useRef } from 'react'
import { HiOutlineLocationMarker, HiOutlinePhone, HiOutlineClock } from 'react-icons/hi'
import { FaInstagram } from 'react-icons/fa'
import { animateTitleChars, revealOnScroll } from '../utils/animations'

const HOURS = [
  { day: 'Lundi — Vendredi', hours: '9h00 — 19h00' },
  { day: 'Samedi', hours: '9h00 — 18h00' },
  { day: 'Dimanche', hours: 'Fermé' }
]

export const Contact = () => {
  const titleRef = useRef(null)
  const leftRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    animateTitleChars(titleRef.current)
    revealOnScroll(leftRef.current, { delay: 0.15 })
    revealOnScroll(mapRef.current, { delay: 0.25 })
  }, [])

  return (
    <section id="contact" className="section">
      <div className="text-center mb-16">
        <p className="section-label">— Contact & accès —</p>
        <h2 ref={titleRef} className="section-title">
          Venez nous <span className="italic gold-text">rencontrer</span>
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div ref={leftRef} className="glass p-8 md:p-10 space-y-8">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center flex-shrink-0">
              <HiOutlineLocationMarker className="text-gold text-xl" />
            </div>
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-gold mb-1">Adresse</p>
              <p className="text-champagne leading-relaxed">
                3 Rue de Naples
                <br />
                59100 Roubaix, France
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center flex-shrink-0">
              <HiOutlineClock className="text-gold text-xl" />
            </div>
            <div className="flex-1">
              <p className="text-xs tracking-[0.25em] uppercase text-gold mb-2">Horaires</p>
              <ul className="space-y-1.5 text-sm">
                {HOURS.map((h) => (
                  <li
                    key={h.day}
                    className="flex items-center justify-between border-b border-gold/5 pb-1.5"
                  >
                    <span className="text-champagne/80">{h.day}</span>
                    <span className="text-champagne">{h.hours}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center flex-shrink-0">
              <HiOutlinePhone className="text-gold text-xl" />
            </div>
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-gold mb-1">Réservation</p>
              <a
                href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
                target="_blank"
                rel="noopener noreferrer"
                className="text-champagne hover:text-gold transition-colors"
              >
                Sur Planity →
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-gold/10 flex items-center gap-4">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-11 h-11 rounded-full border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-dark transition-all duration-400"
            >
              <FaInstagram />
            </a>
            <span className="text-sm text-champagne/60">Suivez-nous sur Instagram</span>
          </div>
        </div>

        <div
          ref={mapRef}
          className="relative rounded-2xl overflow-hidden border border-gold/30 min-h-[450px]"
        >
          <iframe
            title="Carte Seraphic Institut"
            src="https://www.google.com/maps?q=3+Rue+de+Naples,+59100+Roubaix&output=embed"
            className="w-full h-full absolute inset-0 grayscale contrast-125"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  )
}
