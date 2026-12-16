import { useSyncExternalStore } from 'react'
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

// One theme for the whole page, shared by every toggle button
let isLight = false
const listeners = new Set()

function apply(next) {
  isLight = next
  const root = document.documentElement
  if (next) {
    root.setAttribute('data-theme', 'light')
    Object.entries(LIGHT_VARS).forEach(([k, v]) => root.style.setProperty(k, v))
  } else {
    root.removeAttribute('data-theme')
    Object.keys(LIGHT_VARS).forEach(k => root.style.removeProperty(k))
  }
  listeners.forEach(l => l())
}

const subscribe = l => { listeners.add(l); return () => listeners.delete(l) }
export const useIsLight = () => useSyncExternalStore(subscribe, () => isLight)

// Flip the theme. The new theme spreads out from (x, y) as a growing circle;
// browsers without view transitions, or with reduced motion on, just switch.
export function toggleTheme(x = innerWidth / 2, y = innerHeight / 2) {
  const next = !isLight
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced) {
    apply(next)
    return
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const transition = document.startViewTransition(() => flushSync(() => apply(next)))
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
    )
  })
}

// Toggle from a click, growing the circle out of the clicked button
export function toggleThemeFrom(e) {
  const r = e.currentTarget.getBoundingClientRect()
  toggleTheme(r.left + r.width / 2, r.top + r.height / 2)
}
