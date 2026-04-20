import { SEOHead } from './seo/SEOHead.jsx'
import { Cursor } from './components/Cursor.jsx'
import { AnimatedBackground } from './components/AnimatedBackground.jsx'
import { Navbar } from './components/Navbar.jsx'
import { Hero } from './components/Hero.jsx'
import { Services } from './components/Services.jsx'
import { About } from './components/About.jsx'
import { Gallery } from './components/Gallery.jsx'
import { Booking } from './components/Booking.jsx'
import { Contact } from './components/Contact.jsx'
import { Footer } from './components/Footer.jsx'
import { useLenis } from './hooks/useLenis.js'

const App = () => {
  useLenis()

  return (
    <>
      <SEOHead />
      <Cursor />
      <AnimatedBackground />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <Services />
        <About />
        <Gallery />
        <Booking />
        <Contact />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </>
  )
}

export default App
