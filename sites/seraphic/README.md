# Seraphic Institut — Site web

Site vitrine premium pour **Seraphic Institut**, institut de beauté situé au 3 Rue de Naples, 59100 Roubaix.

## Stack

- **Vite** + **React 18**
- **Tailwind CSS** (thème dark gold / champagne)
- **GSAP** + **ScrollTrigger** + **SplitType** (animations)
- **React Three Fiber** + **Three.js** (fond animé particules + rubans dorés)
- **Lenis** (smooth scroll)
- **Framer Motion** (transitions)
- **React Helmet Async** (SEO + JSON-LD LocalBusiness)

## Commandes

```bash
npm install
npm run dev      # serveur local sur :5174
npm run build    # build production
npm run preview  # prévisualiser le build
```

## Structure

```
src/
├── components/       # Cursor, Navbar, Hero, Services, About, Gallery, Booking, Contact, Footer, AnimatedBackground
├── hooks/            # useLenis, useMagnetic
├── utils/            # animations.js (GSAP timelines, reveals, countUp)
├── seo/              # SEOHead.jsx (meta + schema.org BeautySalon)
├── App.jsx
├── main.jsx
└── index.css
```

## Fonctionnalités

- Curseur custom magnétique (desktop)
- Fond animé particules dorées + rubans 3D
- Animations au scroll (char-by-char reveal, stagger, parallax)
- Boutons magnétiques GSAP
- Smooth scroll Lenis
- SEO local optimisé Roubaix 59100 (schema JSON-LD + balises geo)
- Responsive mobile-first
- CTA Planity : https://www.planity.com/seraphic-institut-59100-roubaix-wjk

## Prestations affichées

- Soins visage — Hydrafacial (60 à 95€)
- Blanchiment dentaire (60 à 80€)
- Épilation lumière pulsée (séances et forfaits)
- HIFU lifting (150 à 450€)
- Spray bronzant (13 à 20€)
