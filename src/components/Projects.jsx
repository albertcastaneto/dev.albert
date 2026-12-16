import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import projects from '../data/projects'

gsap.registerPlugin(ScrollTrigger)

const featuredProjects = projects.filter(p => p.section === 'featured')
const websiteProjects = projects.filter(p => p.section === 'websites')
const moreProjects = projects.filter(p => p.section === 'more')

export function ProjectFlow({ steps }) {
  return (
    <div className="project-flow" aria-label={`Process: ${steps.join(', then ')}`}>
      {steps.map((step, i) => (
        <div className="project-flow-step" key={step}>
          <span className="project-flow-node">{step}</span>
          {i < steps.length - 1 && <i className="bx bx-right-arrow-alt" aria-hidden="true"></i>}
        </div>
      ))}
    </div>
  )
}

export function ProjectLinks({ project }) {
  const { live, repo } = project.links || {}
  return (
    <div className="project-links">
      {live && (
        <a className="project-live-link" href={live} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
          <i className="bx bx-link-external"></i> Live demo
        </a>
      )}
      {repo && (
        <a className="project-live-link" href={repo} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
          <i className="bx bxl-github"></i> Source
        </a>
      )}
      {!live && !repo && (
        <div className="project-private-badge">
          <i className="bx bx-lock-alt"></i> {project.status}
        </div>
      )}
    </div>
  )
}

const canTilt = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Tilt the card toward the mouse, with a glare that follows it
function tilt(e) {
  if (!canTilt || e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  el.style.setProperty('--ry', `${(x - 0.5) * 8}deg`)
  el.style.setProperty('--rx', `${(0.5 - y) * 6}deg`)
  el.style.setProperty('--gx', `${x * 100}%`)
  el.style.setProperty('--gy', `${y * 100}%`)
}

function untilt(e) {
  const el = e.currentTarget
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
}

function ProjectCard({ project, onClick }) {
  return (
    <div
      className="project-card"
      onClick={onClick}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } }}
      role="button"
      tabIndex={0}
      aria-label={`${project.title}: view details`}
    >
      <div className="project-img">
        {project.img ? (
          <img src={project.img} alt={project.imgAlt} loading="lazy" />
        ) : (
          <div className="project-img-diagram">
            <ProjectFlow steps={project.flow} />
          </div>
        )}
        <span className="project-img-label">{project.label}</span>
        {project.status && (project.links?.live || project.links?.repo) && (
          <span className="project-status">{project.status}</span>
        )}
        <div className="project-view-overlay">
          <span><i className="bx bx-expand-alt"></i> View details</span>
        </div>
      </div>
      <div className="project-body">
        <div className="project-icon">
          <i className={`bx ${project.icon}`}></i>
        </div>
        <h3>{project.title}</h3>
        <p>{project.desc}</p>
        <div className="project-tags">
          {project.tags.map(tag => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>
        <div className="project-impact">
          <i className="bx bx-trending-up"></i> {project.impact}
        </div>
        <ProjectLinks project={project} />
      </div>
    </div>
  )
}

function Projects({ onProjectClick }) {
  const trackRef = useRef(null)
  const hasDragged = useRef(false)

  useEffect(() => {
    const track = trackRef.current
    const trackWrap = track.parentElement
    let isDragging = false
    let startX, scrollLeft

    // Coverflow: cards turn toward the centre of the track and recede as they move away from it
    const coverflow = () => {
      const wrapBox = trackWrap.getBoundingClientRect()
      const mid = wrapBox.left + wrapBox.width / 2
      track.querySelectorAll('.project-card').forEach(card => {
        const box = card.getBoundingClientRect()
        const d = Math.max(-1.5, Math.min(1.5, (box.left + box.width / 2 - mid) / wrapBox.width))
        card.style.setProperty('--cf', `${(-d * 28).toFixed(2)}deg`)
        card.style.setProperty('--cz', `${(-Math.abs(d) * 120).toFixed(1)}px`)
      })
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced) {
      coverflow()
      trackWrap.addEventListener('scroll', coverflow, { passive: true })
      window.addEventListener('resize', coverflow)
    }

    const onMouseDown = e => {
      isDragging = true
      hasDragged.current = false
      startX = e.pageX - track.offsetLeft
      scrollLeft = trackWrap.scrollLeft
      track.style.cursor = 'grabbing'
    }
    const onMouseLeave = () => { isDragging = false; track.style.cursor = 'grab' }
    const onMouseUp = () => { isDragging = false; track.style.cursor = 'grab' }
    const onMouseMove = e => {
      if (!isDragging) return
      e.preventDefault()
      if (Math.abs(e.pageX - track.offsetLeft - startX) > 5) hasDragged.current = true
      trackWrap.scrollLeft = scrollLeft - (e.pageX - track.offsetLeft - startX) * 1.5
    }
    const onTouchStart = e => {
      startX = e.touches[0].pageX
      scrollLeft = trackWrap.scrollLeft
      hasDragged.current = false
    }
    const onTouchMove = e => {
      hasDragged.current = true
      trackWrap.scrollLeft = scrollLeft - (e.touches[0].pageX - startX)
    }

    track.style.cursor = 'grab'
    track.addEventListener('mousedown', onMouseDown)
    track.addEventListener('mouseleave', onMouseLeave)
    track.addEventListener('mouseup', onMouseUp)
    track.addEventListener('mousemove', onMouseMove)
    track.addEventListener('touchstart', onTouchStart)
    track.addEventListener('touchmove', onTouchMove)

    return () => {
      track.removeEventListener('mousedown', onMouseDown)
      track.removeEventListener('mouseleave', onMouseLeave)
      track.removeEventListener('mouseup', onMouseUp)
      track.removeEventListener('mousemove', onMouseMove)
      track.removeEventListener('touchstart', onTouchStart)
      track.removeEventListener('touchmove', onTouchMove)
      trackWrap.removeEventListener('scroll', coverflow)
      window.removeEventListener('resize', coverflow)
      ScrollTrigger.getAll().forEach(t => t.kill())
    }
  }, [])

  return (
    <section id="projects">

      {/* ── Featured ── */}
      <div className="projects-header">
        <p className="section-eyebrow">Selected Work</p>
        <h2 className="section-title" style={{ marginBottom: '12px' }}>Featured Web Apps</h2>
        <p className="projects-note">
          Web applications are my main work. Systems built for my employer are shown with made-up
          data and their company branding removed.
        </p>
      </div>

      <div className="projects-track-wrap">
        <div className="projects-track" id="projectsTrack" ref={trackRef}>
          {featuredProjects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => {
                if (hasDragged.current) return
                onProjectClick(project)
              }}
            />
          ))}
        </div>
      </div>
      <div className="drag-hint">
        <i className='bx bx-right-arrow-alt'></i> Drag to explore &nbsp;·&nbsp; Click any card to view details
      </div>

      {/* ── Websites ── */}
      <div className="projects-header" style={{ marginTop: '72px' }}>
        <p className="section-eyebrow">Sites</p>
        <h2 className="section-title" style={{ marginBottom: '32px' }}>Websites</h2>
      </div>

      <div className="web-projects-grid" style={{ padding: '0 var(--gutter)' }}>
        {websiteProjects.map(project => (
          <div key={project.id} className="web-project-card">
            <ProjectCard project={project} onClick={() => onProjectClick(project)} />
          </div>
        ))}
      </div>

      {/* ── More projects ── */}
      <div className="projects-header" style={{ marginTop: '72px' }}>
        <p className="section-eyebrow">Also built</p>
        <h2 className="section-title" style={{ marginBottom: '32px' }}>Games &amp; Side Projects</h2>
      </div>

      <div className="web-projects-grid" style={{ padding: '0 var(--gutter)' }}>
        {moreProjects.map(project => (
          <div key={project.id} className="web-project-card">
            <ProjectCard project={project} onClick={() => onProjectClick(project)} />
          </div>
        ))}
      </div>

    </section>
  )
}

export default Projects
