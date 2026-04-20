import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animateTitleChars, countUp, revealOnScroll } from '../utils/animations'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { number: 5, suffix: '+', label: "Années d'expérience" },
  { number: 500, suffix: '+', label: 'Clientes satisfaites' },
  { number: 10, suffix: '+', label: 'Soins exclusifs' }
]

export const About = () => {
  const titleRef = useRef(null)
  const textRef = useRef(null)
  const imgRef = useRef(null)
  const statsRef = useRef([])

  useEffect(() => {
    animateTitleChars(titleRef.current)
    revealOnScroll(textRef.current, { delay: 0.2 })

    gsap.to(imgRef.current, {
      yPercent: -12,
      ease: 'none',
      scrollTrigger: {
        trigger: imgRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    })

    statsRef.current.forEach((el, i) => {
      if (!el) return
      const numberEl = el.querySelector('.count-number')
      countUp(numberEl, STATS[i].number)
    })
  }, [])

  return (
    <section id="about" className="section">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <div className="relative order-2 md:order-1">
          <div
            ref={imgRef}
            className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-gold/30"
          >
            {/* CSS portrait placeholder — luxurious gradient silhouette */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a1410] via-[#2a1d12] to-[#0a0a0a]" />
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(232,201,138,0.35), transparent 60%)'
              }}
            />
            <svg
              viewBox="0 0 300 400"
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="pGold" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#E8C98A" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#A88B4F" stopOpacity="0.4" />
                </linearGradient>
              </defs>
              {/* silhouette abstract */}
              <ellipse cx="150" cy="130" rx="55" ry="65" fill="url(#pGold)" opacity="0.85" />
              <path
                d="M 80 400 Q 80 240 150 215 Q 220 240 220 400 Z"
                fill="url(#pGold)"
                opacity="0.75"
              />
              {/* ornament lines */}
              <line
                x1="30"
                y1="50"
                x2="80"
                y2="50"
                stroke="#C9A96E"
                strokeWidth="0.5"
                opacity="0.7"
              />
              <line
                x1="220"
                y1="50"
                x2="270"
                y2="50"
                stroke="#C9A96E"
                strokeWidth="0.5"
                opacity="0.7"
              />
              <line
                x1="30"
                y1="350"
                x2="80"
                y2="350"
                stroke="#C9A96E"
                strokeWidth="0.5"
                opacity="0.7"
              />
              <line
                x1="220"
                y1="350"
                x2="270"
                y2="350"
                stroke="#C9A96E"
                strokeWidth="0.5"
                opacity="0.7"
              />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
          </div>

          <div className="absolute -top-6 -left-6 w-24 h-24 border border-gold/40 rounded-full hidden md:block" />
          <div className="absolute -bottom-6 -right-6 w-32 h-32 border border-gold/20 rounded-full hidden md:block" />
        </div>

        <div className="order-1 md:order-2">
          <p className="section-label">— Rhyzelaine —</p>
          <h2 ref={titleRef} className="section-title">
            Une esthéticienne <span className="italic gold-text">renommée</span>
          </h2>

          <div ref={textRef} className="space-y-5 text-champagne/75 leading-relaxed text-lg">
            <p>
              <span className="text-gold font-medium">Rhyzelaine</span> est une esthéticienne
              renommée ayant élu domicile au Seraphic Institut, niché au cœur de Roubaix.
            </p>
            <p>
              Passionnée par l'esthétique et le bien-être, elle propose des soins d'excellence
              alliant <span className="text-gold">technologies de pointe</span> et touch
              personnalisée pour révéler votre beauté naturelle.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 mt-12">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                ref={(el) => (statsRef.current[i] = el)}
                className="text-center md:text-left"
              >
                <p className="font-serif text-4xl md:text-5xl text-gold mb-2">
                  <span className="count-number">0</span>
                  {stat.suffix}
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-champagne/50 leading-snug">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
