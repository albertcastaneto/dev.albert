import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Section titles wipe up from behind a mask
const TITLES = '.section-title'
// Everything else fades up out of a soft blur
const BLOCKS = '.section-eyebrow, .projects-note, .project-card, .contact-form, .service-note, .about-inner > p, .contact-inner > p'
// Cards whose glow follows the mouse (project cards do this in Projects.jsx)
const SPOTLIGHT = '.service-card, .stat-box'
// Buttons that lean toward the cursor
const MAGNETIC = '.cta'

function Reveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.utils.toArray(TITLES).forEach(el => {
        gsap.fromTo(el,
          { clipPath: 'inset(0 0 100% 0)', y: 50 },
          {
            clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.1, ease: 'expo.out', clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
      })

      const blocks = gsap.utils.toArray(BLOCKS)
      gsap.set(blocks, { opacity: 0, y: 36, filter: 'blur(8px)' })
      ScrollTrigger.batch(blocks, {
        start: 'top 92%',
        once: true,
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, filter: 'blur(0px)', duration: .9, stagger: .08, ease: 'power3.out',
          clearProps: 'filter,transform',
        }),
      })

      // Hero photo: eases in on load, then drifts slower than the page and gently zooms as you scroll past
      gsap.fromTo('.hero-photo', { scale: 1.14 }, { scale: 1, duration: 2.2, ease: 'power2.out' })
      gsap.to('.hero-photo', {
        yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
    })

    const fine = window.matchMedia('(pointer: fine)').matches
    const move = e => {
      if (!fine) return
      const card = e.target.closest?.(SPOTLIGHT)
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--gx', `${e.clientX - r.left}px`)
        card.style.setProperty('--gy', `${e.clientY - r.top}px`)
      }
      const btn = e.target.closest?.(MAGNETIC)
      if (btn) {
        const r = btn.getBoundingClientRect()
        gsap.to(btn, {
          x: (e.clientX - r.left - r.width / 2) * .25,
          y: (e.clientY - r.top - r.height / 2) * .35,
          duration: .4, ease: 'power3.out',
        })
      }
    }
    const out = e => {
      const btn = e.target.closest?.(MAGNETIC)
      if (btn && !btn.contains(e.relatedTarget)) {
        gsap.to(btn, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1, .4)' })
      }
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', out, { passive: true })

    return () => {
      ctx.revert()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', out)
    }
  }, [])

  return null
}

export default Reveal
