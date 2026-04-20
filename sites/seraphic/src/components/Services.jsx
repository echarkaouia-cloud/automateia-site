import { useEffect, useRef } from 'react'
import {
  HiOutlineSparkles,
  HiOutlineSun,
  HiOutlineLightningBolt,
  HiOutlineHeart,
  HiOutlineBeaker
} from 'react-icons/hi'
import { animateTitleChars, staggerReveal } from '../utils/animations'

const SERVICES = [
  {
    icon: HiOutlineSparkles,
    label: 'Soins Visage',
    tagline: 'Hydrafacial — technologie de pointe',
    items: [
      { name: 'Hydrafacial Classique', duration: '1h', price: '60€' },
      { name: 'Hydrafacial Signature', duration: '1h', price: '70€', note: 'collagène + ultrason' },
      { name: 'Hydrafacial Coréen', duration: '1h', price: '70€', note: 'produits coréens' },
      { name: 'Hydrafacial Seraphic', duration: '1h', price: '80€', note: 'signature + coréen' },
      { name: 'Hydra Bonne Mine', duration: '', price: '95€' }
    ]
  },
  {
    icon: HiOutlineSun,
    label: 'Blanchiment Dentaire',
    tagline: 'Un sourire éclatant',
    items: [
      { name: 'Formule White', duration: '1h', price: '60€', note: 'tenue 1 à 2 ans' },
      { name: 'Formule Extra White', duration: '1h', price: '80€', note: 'tenue 2 à 3 ans' }
    ]
  },
  {
    icon: HiOutlineLightningBolt,
    label: 'Épilation Lumière Pulsée',
    tagline: 'Visage — séances & forfaits',
    items: [
      { name: 'Lèvre supérieure', duration: 'séance', price: '30€' },
      { name: 'Menton', duration: 'séance', price: '40€' },
      { name: 'Pattes', duration: 'séance', price: '40€' },
      { name: 'Joues', duration: 'séance', price: '40€' },
      { name: 'Visage complet', duration: 'séance', price: '90€' },
      { name: 'Forfait Lèvre sup.', duration: '6 séances', price: '150€' },
      { name: 'Forfait Menton', duration: '6 séances', price: '200€' },
      { name: 'Forfait Visage complet', duration: '6 séances', price: '450€' }
    ]
  },
  {
    icon: HiOutlineLightningBolt,
    label: 'Épilation Corps',
    tagline: 'Packs 6 séances',
    items: [
      { name: 'Aisselles + Jambes + Maillot intégral', duration: '6 séances', price: '1350€' },
      { name: 'Demi Jambes + Aisselles + Maillot intégral', duration: '6 séances', price: '1090€' },
      { name: 'Demi Jambes + Demi Bras + Aisselles', duration: '6 séances', price: '930€' },
      { name: 'Aisselles + Maillot intégral', duration: '2 zones', price: '108€' },
      { name: 'Demi Jambes + Maillot intégral', duration: '2 zones', price: '140€' },
      { name: 'Aisselles + Jambes complètes', duration: '2 zones', price: '170€' }
    ]
  },
  {
    icon: HiOutlineHeart,
    label: 'HIFU',
    tagline: 'Lifting non-invasif aux ultrasons',
    items: [
      { name: 'Visage complet', duration: '20 min', price: '350€' },
      { name: 'Double menton', duration: '', price: '200€' },
      { name: 'Cou', duration: '', price: '150€' },
      { name: 'Visage + Menton', duration: '', price: '400€' },
      { name: 'Visage + Menton + Cou', duration: '', price: '450€' }
    ]
  },
  {
    icon: HiOutlineBeaker,
    label: 'Spray Bronzant',
    tagline: '100% naturel — fabriqué en France',
    items: [
      { name: 'Corps entier', duration: 'tenue 10j', price: '20€' },
      { name: 'Haut du corps', duration: 'tenue 10j', price: '13€' },
      { name: 'Sans bêta-carotène', duration: '', price: '—', note: 'activateur mélanine' }
    ]
  }
]

export const Services = () => {
  const titleRef = useRef(null)
  const cardsRef = useRef([])

  useEffect(() => {
    animateTitleChars(titleRef.current)
    staggerReveal(cardsRef.current)
  }, [])

  return (
    <section id="services" className="section">
      <div className="text-center mb-20">
        <p className="section-label">— Nos prestations —</p>
        <h2 ref={titleRef} className="section-title">
          Des soins <span className="italic gold-text">d'excellence</span>
        </h2>
        <p className="max-w-2xl mx-auto text-champagne/60">
          Une sélection raffinée de soins haut de gamme alliant technologies de pointe et expertise
          professionnelle pour révéler votre beauté naturelle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service, i) => {
          const Icon = service.icon
          return (
            <article
              key={service.label}
              ref={(el) => (cardsRef.current[i] = el)}
              className="glass glass-hover p-8 flex flex-col group"
              data-cursor-hover
            >
              <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-6 group-hover:bg-gold/20 group-hover:rotate-12 transition-all duration-500">
                <Icon className="text-2xl text-gold" />
              </div>

              <h3 className="font-serif text-2xl text-champagne mb-2">{service.label}</h3>
              <p className="text-sm text-gold/80 mb-6 italic">{service.tagline}</p>

              <div className="divider-gold mb-6" />

              <ul className="space-y-3 text-sm flex-1">
                {service.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-start justify-between gap-3 py-1.5 border-b border-gold/5"
                  >
                    <div className="flex-1">
                      <p className="text-champagne leading-snug">{item.name}</p>
                      {(item.duration || item.note) && (
                        <p className="text-[11px] text-champagne/40 mt-0.5">
                          {item.duration}
                          {item.duration && item.note ? ' · ' : ''}
                          {item.note}
                        </p>
                      )}
                    </div>
                    <span className="font-serif text-gold whitespace-nowrap">{item.price}</span>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}
