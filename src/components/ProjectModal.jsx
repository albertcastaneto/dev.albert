import { useEffect, useState } from 'react'
import { ProjectFlow, ProjectLinks } from './Projects'

function ProjectModal({ project, onClose }) {
  // First slide: the screenshot, or the flow diagram for confidential systems
  const shots = [
    project?.img ? { src: project.img, alt: project.imgAlt } : { flow: true, alt: 'How it works' },
    ...(project?.gallery || []),
  ]
  const [active, setActive] = useState(0)

  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!project) return null
  const current = shots[active]

  return (
    <div
      className="project-modal active"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={e => { if (e.target.classList.contains('project-modal')) onClose() }}
    >
      <div className="project-modal-content">
        <div className={`pm-image${current.flow ? ' pm-image-diagram' : ''}`}>
          {current.flow ? (
            <ProjectFlow steps={project.flow} />
          ) : (
            <img src={current.src} alt={current.alt} />
          )}
          <span className="pm-image-label">{project.label}</span>
          <button className="pm-close" onClick={onClose} aria-label="Close">
            <i className='bx bx-x'></i>
          </button>
        </div>
        {shots.length > 1 && (
          <div className="pm-gallery">
            {shots.map((shot, i) => (
              <button
                key={shot.src || 'flow'}
                className={`pm-thumb${i === active ? ' active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show screenshot: ${shot.alt}`}
                aria-pressed={i === active}
              >
                {shot.flow
                  ? <span className="pm-thumb-flow"><i className="bx bx-git-merge"></i> Flow</span>
                  : <img src={shot.src} alt="" loading="lazy" />}
              </button>
            ))}
          </div>
        )}
        <div className="pm-body">
          <div className="pm-header">
            <div className="pm-icon">
              <i className={`bx ${project.icon}`}></i>
            </div>
            <div>
              <div className="pm-title">{project.title}</div>
              <div className="pm-subtitle">{project.subtitle}</div>
              {project.status && <div className="pm-status">{project.status}</div>}
            </div>
          </div>
          <div className="pm-section">
            <div className="pm-section-label">Overview</div>
            <p className="pm-desc">{project.desc}</p>
          </div>
          <div className="pm-section">
            <div className="pm-section-label">Key Features</div>
            <div className="pm-highlights">
              {project.highlights.map(h => (
                <div className="pm-highlight" key={h}>{h}</div>
              ))}
            </div>
          </div>
          <div className="pm-section">
            <div className="pm-section-label">Stack</div>
            <div className="pm-tags">
              {project.tags.map(tag => (
                <span className="pm-tag" key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="pm-section">
            <div className="pm-section-label">Impact</div>
            <div className="pm-impact-box">
              <i className='bx bx-trending-up'></i>
              <p className="pm-impact-text">{project.impact}</p>
            </div>
          </div>
          {(project.links?.live || project.links?.repo) && (
            <div className="pm-section">
              <div className="pm-section-label">Links</div>
              <ProjectLinks project={project} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectModal
