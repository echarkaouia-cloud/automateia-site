import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export const Cursor = () => {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current

    const xTo = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power3.out' })
    const yTo = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power3.out' })
    const rxTo = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
    const ryTo = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })

    const handleMove = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
      rxTo(e.clientX)
      ryTo(e.clientY)
    }

    const handleOver = (e) => {
      const target = e.target
      if (target.closest('a, button, [data-cursor-hover]')) {
        gsap.to(ring, { scale: 1.8, borderColor: '#E8C98A', duration: 0.3 })
        gsap.to(dot, { scale: 0, duration: 0.2 })
      }
    }

    const handleOut = (e) => {
      const target = e.target
      if (target.closest('a, button, [data-cursor-hover]')) {
        gsap.to(ring, { scale: 1, borderColor: '#C9A96E', duration: 0.3 })
        gsap.to(dot, { scale: 1, duration: 0.2 })
      }
    }

    window.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseover', handleOver)
    document.addEventListener('mouseout', handleOut)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseover', handleOver)
      document.removeEventListener('mouseout', handleOut)
    }
  }, [])

  return (
    <>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 bg-gold rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden md:block"
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-10 h-10 border border-gold rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 hidden md:block"
      />
    </>
  )
}
