import { useState } from 'react'
import { flushSync } from 'react-dom'

const LIGHT_VARS = {
  '--bg':           '#f8f7f2',
  '--bg2':          '#f0ede4',
  '--surface':      '#e8e4d9',
  '--surface2':     '#ddd9cc',
  '--border':       '#ccc8ba',
  '--border2':      '#b8b4a6',
  '--text':         '#1a1610',
  '--muted':        '#7a7568',
  '--amber':        '#b45309',
  '--amber-lt':     '#d97706',
  '--amber-pale':   'rgba(180,83,9,.08)',
  '--blue':         '#2563eb',
  '--hero-grad-a':  'rgba(248,247,242,0.95)',
  '--hero-grad-b':  'rgba(248,247,242,0.0)',
  '--hero-bg':      "url('/light-bg.png')",
}

function ThemeToggle() {
  const [isLight, setIsLight] = useState(false)

  const apply = next => {
    setIsLight(next)
    if (next) {
      document.documentElement.setAttribute('data-theme', 'light')
      Object.entries(LIGHT_VARS).forEach(([k, v]) =>
        document.documentElement.style.setProperty(k, v)
      )
    } else {
      document.documentElement.removeAttribute('data-theme')
      Object.keys(LIGHT_VARS).forEach(k =>
        document.documentElement.style.removeProperty(k)
      )
    }
  }

  // The new theme spreads out from the button as a growing circle.
  // Browsers without view transitions (or with reduced motion) just switch.
  const toggle = e => {
    const next = !isLight
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduced) {
      apply(next)
      return
    }

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    const transition = document.startViewTransition(() => flushSync(() => apply(next)))
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
  }

  return (
    <button
      className="theme-btn"
      onClick={toggle}
      aria-label="Toggle theme"
    >
      <i key={isLight ? 'moon' : 'sun'} className={`bx ${isLight ? 'bx-moon' : 'bx-sun'} theme-icon`} />
    </button>
  )
}

export default ThemeToggle
