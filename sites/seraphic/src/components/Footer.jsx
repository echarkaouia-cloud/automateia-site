import { FaInstagram } from 'react-icons/fa'

export const Footer = () => {
  return (
    <footer className="relative border-t border-gold/10 px-6 md:px-12 pt-16 pb-10">
      <div className="max-w-[1400px] mx-auto grid md:grid-cols-3 gap-10 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center font-serif text-dark text-xl font-bold">
              S
            </span>
            <span className="font-serif text-lg text-champagne">
              Seraphic <span className="gold-text">Institut</span>
            </span>
          </div>
          <p className="text-sm text-champagne/60 leading-relaxed max-w-xs">
            Institut de beauté premium à Roubaix. L'art de la beauté signé Rhyzelaine.
          </p>
        </div>

        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-gold mb-4">Navigation</p>
          <ul className="space-y-2 text-sm text-champagne/70">
            <li>
              <a href="#services" className="hover:text-gold transition-colors">
                Nos soins
              </a>
            </li>
            <li>
              <a href="#about" className="hover:text-gold transition-colors">
                À propos
              </a>
            </li>
            <li>
              <a href="#gallery" className="hover:text-gold transition-colors">
                Galerie
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-gold transition-colors">
                Contact
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-gold mb-4">Contact</p>
          <ul className="space-y-2 text-sm text-champagne/70">
            <li>3 Rue de Naples</li>
            <li>59100 Roubaix, France</li>
            <li>
              <a
                href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold transition-colors"
              >
                Réserver sur Planity →
              </a>
            </li>
          </ul>
          <div className="flex items-center gap-3 mt-5">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-dark transition-all duration-400"
            >
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>

      <div className="divider-gold max-w-[1400px] mx-auto mb-6" />

      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-champagne/40">
        <p>© {new Date().getFullYear()} Seraphic Institut — Tous droits réservés</p>
        <p className="font-serif italic">L'art de la beauté à Roubaix</p>
      </div>
    </footer>
  )
}
