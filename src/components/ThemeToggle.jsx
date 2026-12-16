import { toggleThemeFrom, useIsLight } from '../theme'

function ThemeToggle() {
  const isLight = useIsLight()
  return (
    <button
      className="theme-btn"
      onClick={toggleThemeFrom}
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
    >
      <i key={isLight ? 'moon' : 'sun'} className={`bx ${isLight ? 'bx-moon' : 'bx-sun'} theme-icon`} />
    </button>
  )
}

export default ThemeToggle
