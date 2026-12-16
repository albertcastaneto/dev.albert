import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Headings and blocks swing up into place in 3D as they scroll into view
const REVEAL = '.section-eyebrow, .section-title, .projects-note, .web-project-card, .skills-sticky, .contact-form, .service-note, .about-inner > p'
// Cards that tilt toward the mouse (project cards have their own tilt in Projects.jsx)
const TILT = '.service-card, .stat-box'

function Reveal3D() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const items = gsap.utils.toArray(REVEAL)
    gsap.set(items, { opacity: 0 })
    const triggers = ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: batch => gsap.fromTo(batch,
        { opacity: 0, y: 70, z: -140, rotateX: -48, transformPerspective: 900, transformOrigin: '50% 100%' },
        { opacity: 1, y: 0, z: 0, rotateX: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' }),
    })

    const move = e => {
      if (e.pointerType !== 'mouse') return
      const el = e.target.closest?.(TILT)
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`)
    }
    const leave = e => {
      const el = e.target.closest?.(TILT)
      if (el && !el.contains(e.relatedTarget)) {
        el.style.setProperty('--rx', '0deg')
        el.style.setProperty('--ry', '0deg')
      }
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', leave, { passive: true })

    return () => {
      triggers.forEach(t => t.kill())
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
    }
  }, [])

  return null
}

export default Reveal3D
