import { useEffect, useState } from 'react'
import { HiMenuAlt4, HiX } from 'react-icons/hi'

const LINKS = [
  { label: 'Soins', href: '#services' },
  { label: 'À propos', href: '#about' },
  { label: 'Galerie', href: '#gallery' },
  { label: 'Contact', href: '#contact' }
]

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? 'py-3 bg-dark/70 backdrop-blur-xl border-b border-gold/10' : 'py-6 bg-transparent'
      }`}
    >
      <nav className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-3 group">
          <span className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center font-serif text-dark text-xl font-bold">
            S
          </span>
          <span className="font-serif text-lg tracking-wide text-champagne hidden sm:block">
            Seraphic <span className="gold-text">Institut</span>
          </span>
        </a>

        <ul className="hidden md:flex items-center gap-10">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm tracking-[0.2em] uppercase text-champagne/70 hover:text-gold transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold transition-all duration-500 group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex btn-gold !py-2.5 !px-6 !text-sm"
        >
          Prendre RDV
        </a>

        <button
          aria-label="Menu"
          className="md:hidden text-gold text-3xl"
          onClick={() => setOpen(!open)}
        >
          {open ? <HiX /> : <HiMenuAlt4 />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        className={`md:hidden overflow-hidden transition-[max-height] duration-500 ${
          open ? 'max-h-[400px]' : 'max-h-0'
        }`}
      >
        <ul className="px-6 py-6 flex flex-col gap-4 bg-dark/95 backdrop-blur-xl border-t border-gold/10">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block text-lg font-serif text-champagne hover:text-gold transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="https://www.planity.com/seraphic-institut-59100-roubaix-wjk"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-2 w-full"
            >
              Prendre RDV
            </a>
          </li>
        </ul>
      </div>
    </header>
  )
}
