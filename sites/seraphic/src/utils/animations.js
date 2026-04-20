import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'

gsap.registerPlugin(ScrollTrigger)

export const splitChars = (selector) => {
  const targets = typeof selector === 'string' ? document.querySelectorAll(selector) : [selector]
  const splits = []
  targets.forEach((el) => {
    if (!el) return
    const split = new SplitType(el, { types: 'chars,words' })
    splits.push(split)
  })
  return splits
}

export const heroTimeline = () => {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.from('.hero-label', { opacity: 0, y: 20, duration: 0.6 })
    .from(
      '.hero-title .char',
      { opacity: 0, y: 80, rotateX: -45, stagger: 0.035, duration: 0.9 },
      '-=0.3'
    )
    .from('.hero-subtitle', { opacity: 0, y: 30, duration: 0.7 }, '-=0.5')
    .from('.hero-cta', { opacity: 0, y: 20, stagger: 0.1, duration: 0.5 }, '-=0.3')
    .from('.hero-scroll', { opacity: 0, duration: 0.6 }, '-=0.2')
  return tl
}

export const revealOnScroll = (el, opts = {}) => {
  if (!el) return
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    opacity: 0,
    y: 60,
    duration: 0.9,
    ease: 'power3.out',
    ...opts
  })
}

export const staggerReveal = (els, opts = {}) => {
  if (!els || !els.length) return
  gsap.from(els, {
    scrollTrigger: { trigger: els[0], start: 'top 85%', once: true },
    opacity: 0,
    y: 60,
    stagger: 0.12,
    duration: 0.8,
    ease: 'power3.out',
    ...opts
  })
}

export const animateTitleChars = (el, opts = {}) => {
  if (!el) return
  const split = new SplitType(el, { types: 'chars,words' })
  gsap.from(split.chars, {
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    opacity: 0,
    y: 60,
    rotateX: -60,
    stagger: 0.02,
    duration: 0.9,
    ease: 'power3.out',
    ...opts
  })
}

export const countUp = (el, target, duration = 2) => {
  if (!el) return
  const obj = { n: 0 }
  gsap.to(obj, {
    n: target,
    duration,
    ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    onUpdate: () => {
      el.textContent = Math.round(obj.n).toString()
    }
  })
}
