import { Helmet } from 'react-helmet-async'

const SITE_URL = 'https://seraphic-institut.fr'

const LOCAL_BUSINESS = {
  '@context': 'https://schema.org',
  '@type': 'BeautySalon',
  name: 'Seraphic Institut',
  description:
    "Institut de beauté premium à Roubaix proposant Hydrafacial, HIFU, épilation lumière pulsée, blanchiment dentaire et spray bronzant.",
  image: `${SITE_URL}/og-image.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '3 Rue de Naples',
    addressLocality: 'Roubaix',
    postalCode: '59100',
    addressCountry: 'FR'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 50.6948,
    longitude: 3.1758
  },
  url: SITE_URL,
  priceRange: '€€',
  areaServed: [
    { '@type': 'City', name: 'Roubaix' },
    { '@type': 'City', name: 'Lille' },
    { '@type': 'City', name: 'Tourcoing' }
  ],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '19:00'
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: 'Saturday',
      opens: '09:00',
      closes: '18:00'
    }
  ],
  sameAs: ['https://www.planity.com/seraphic-institut-59100-roubaix-wjk'],
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Hydrafacial' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'HIFU Lifting' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Épilation lumière pulsée' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Blanchiment dentaire' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Spray bronzant' } }
  ]
}

export const SEOHead = () => {
  return (
    <Helmet>
      <html lang="fr" />
      <title>Seraphic Institut | Institut de Beauté à Roubaix (59100)</title>
      <meta
        name="description"
        content="Seraphic Institut à Roubaix — Hydrafacial, HIFU lifting, épilation lumière pulsée, blanchiment dentaire et spray bronzant. Réservez votre soin beauté avec Rhyzelaine."
      />
      <meta
        name="keywords"
        content="institut beauté Roubaix, hydrafacial Roubaix, HIFU Roubaix, épilation Roubaix, blanchiment dentaire Roubaix, soin visage 59100, Seraphic Institut, Rhyzelaine, esthéticienne Roubaix, spray bronzant Roubaix"
      />
      <meta name="author" content="Seraphic Institut" />
      <meta name="robots" content="index, follow" />

      {/* Open Graph */}
      <meta property="og:title" content="Seraphic Institut | Institut de Beauté Premium à Roubaix" />
      <meta
        property="og:description"
        content="Découvrez les soins premium de Seraphic Institut à Roubaix : Hydrafacial, HIFU, épilations, spray bronzant. Réservation en ligne disponible."
      />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="fr_FR" />
      <meta property="og:url" content={SITE_URL} />
      <meta property="og:site_name" content="Seraphic Institut" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="Seraphic Institut | Institut de Beauté à Roubaix" />
      <meta
        name="twitter:description"
        content="Institut de beauté premium à Roubaix — Hydrafacial, HIFU, épilations, blanchiment, spray bronzant."
      />

      <link rel="canonical" href={SITE_URL} />
      <meta name="geo.region" content="FR-59" />
      <meta name="geo.placename" content="Roubaix" />
      <meta name="geo.position" content="50.6948;3.1758" />
      <meta name="ICBM" content="50.6948, 3.1758" />

      <script type="application/ld+json">{JSON.stringify(LOCAL_BUSINESS)}</script>
    </Helmet>
  )
}
