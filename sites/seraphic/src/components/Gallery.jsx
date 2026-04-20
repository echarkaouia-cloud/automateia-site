import { useEffect, useRef } from 'react'
import { animateTitleChars, staggerReveal } from '../utils/animations'

const TILES = [
  { label: 'Hydrafacial', tone: 0, span: 'md:row-span-2' },
  { label: 'HIFU Lifting', tone: 1, span: '' },
  { label: 'Épilation', tone: 2, span: '' },
  { label: 'Spray Bronzant', tone: 3, span: 'md:col-span-2' },
  { label: 'Blanchiment', tone: 4, span: '' },
  { label: 'Bonne Mine', tone: 5, span: '' }
]

const tileGradient = (tone) => {
  const palette = [
    'linear-gradient(135deg, #1a130a 0%, #3d2c18 60%, #c9a96e 100%)',
    'linear-gradient(135deg, #0a0a0a 0%, #1a1410 60%, #e8c98a 100%)',
    'linear-gradient(135deg, #120d08 0%, #2e2314 60%, #a88b4f 100%)',
    'linear-gradient(135deg, #1f1606 0%, #4a3520 55%, #f5e6c8 100%)',
    'linear-gradient(135deg, #0a0a0a 0%, #241a0e 60%, #c9a96e 100%)',
    'linear-gradient(135deg, #120d08 0%, #2a1d12 60%, #e8c98a 100%)'
  ]
  return palette[tone % palette.length]
}

export const Gallery = () => {
  const titleRef = useRef(null)
  const tilesRef = useRef([])

  useEffect(() => {
    animateTitleChars(titleRef.current)
    staggerReveal(tilesRef.current)
  }, [])

  return (
    <section id="gallery" className="section">
      <div className="text-center mb-16">
        <p className="section-label">— L'univers Seraphic —</p>
        <h2 ref={titleRef} className="section-title">
          Un écrin de <span className="italic gold-text">raffinement</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[220px] md:auto-rows-[260px] gap-4">
        {TILES.map((tile, i) => (
          <div
            key={tile.label}
            ref={(el) => (tilesRef.current[i] = el)}
            className={`relative rounded-2xl overflow-hidden border border-gold/20 group cursor-pointer ${tile.span}`}
            data-cursor-hover
            style={{ background: tileGradient(tile.tone) }}
          >
            <div
              className="absolute inset-0 opacity-60 mix-blend-overlay transition-transform duration-[1.2s] group-hover:scale-110"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, rgba(232,201,138,0.4), transparent 60%)'
              }}
            />
            {/* Decorative ornament */}
            <svg
              className="absolute -top-8 -right-8 w-40 h-40 text-gold/20 group-hover:text-gold/40 transition-colors duration-700"
              viewBox="0 0 100 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
            >
              <circle cx="50" cy="50" r="45" />
              <circle cx="50" cy="50" r="30" />
              <circle cx="50" cy="50" r="15" />
            </svg>

            <div className="absolute bottom-0 inset-x-0 p-5 md:p-6 bg-gradient-to-t from-dark/90 via-dark/40 to-transparent">
              <p className="text-xs tracking-[0.3em] uppercase text-gold mb-1">Soin</p>
              <h3 className="font-serif text-xl md:text-2xl text-champagne">{tile.label}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
