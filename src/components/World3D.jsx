import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// A 3D space behind the whole page. Scrolling flies the camera forward through it;
// the mouse turns the view a little.

const DEPTH = 70 // how far the camera travels from the top of the page to the bottom
const THEMES = {
  dark: { bg: '#0b0e1a', a: '#f59e0b', b: '#4f8ef7', blend: THREE.AdditiveBlending, grid: 0.22 },
  light: { bg: '#f8f7f2', a: '#b45309', b: '#2563eb', blend: THREE.NormalBlending, grid: 0.28 },
}

// Seeded random numbers, so the layout is the same on every visit and render stays pure
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const SHAPES = (() => {
  const r = rng(11)
  const kinds = ['ico', 'torus', 'octa', 'knot', 'dodeca', 'ring']
  return Array.from({ length: 22 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    return {
      kind: kinds[i % kinds.length],
      pos: [side * (3.2 + r() * 4), (r() - 0.5) * 5, 2 - i * (DEPTH / 22) - r() * 2],
      scale: 0.5 + r() * 0.9,
      speed: 0.1 + r() * 0.25,
      tint: i % 3 === 0 ? 'b' : 'a',
      solid: i % 4 === 1,
    }
  })
})()

function makeParticles(count) {
  const r = rng(5)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (r() - 0.5) * 30
    positions[i * 3 + 1] = (r() - 0.5) * 16
    positions[i * 3 + 2] = 10 - r() * (DEPTH + 25)
    colors[i * 3] = r() < 0.7 ? 1 : 0 // 1 = accent colour, 0 = second colour (set per theme in Particles)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.userData.mix = colors
  return g
}

function Geometry({ kind }) {
  switch (kind) {
    case 'torus': return <torusGeometry args={[0.9, 0.28, 16, 48]} />
    case 'octa': return <octahedronGeometry args={[1, 0]} />
    case 'knot': return <torusKnotGeometry args={[0.7, 0.2, 96, 12]} />
    case 'dodeca': return <dodecahedronGeometry args={[1, 0]} />
    case 'ring': return <torusGeometry args={[1.3, 0.02, 8, 96]} />
    default: return <icosahedronGeometry args={[1, 1]} />
  }
}

function Shape({ kind, pos, scale, speed, tint, solid, theme, animate }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.elapsedTime * speed
    ref.current.rotation.x = t
    ref.current.rotation.y = t * 1.3
    ref.current.position.y = pos[1] + Math.sin(clock.elapsedTime * speed * 2) * 0.25
  })
  const color = theme[tint]
  return (
    <mesh ref={ref} position={pos} scale={scale} rotation={[pos[0], pos[1], 0]}>
      <Geometry kind={kind} />
      {solid ? (
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} transparent opacity={0.55} />
      ) : (
        <meshBasicMaterial color={color} wireframe transparent opacity={kind === 'ring' ? 0.6 : 0.32} />
      )}
    </mesh>
  )
}

function Particles({ count, theme }) {
  const geometry = useMemo(() => makeParticles(count), [count])
  useEffect(() => {
    const a = new THREE.Color(theme.a), b = new THREE.Color(theme.b)
    const mix = geometry.userData.mix
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const c = mix[i * 3] ? a : b
      colors.set([c.r, c.g, c.b], i * 3)
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  }, [geometry, theme, count])
  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.05} vertexColors transparent opacity={0.85} depthWrite={false} blending={theme.blend} />
    </points>
  )
}

function Rig({ animate }) {
  const invalidate = useThree(state => state.invalidate)
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = e => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const redraw = () => invalidate()
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', redraw, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', redraw)
    }
  }, [invalidate])
  useFrame(({ camera }) => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? window.scrollY / max : 0
    const z = 8 - p * DEPTH
    const x = Math.sin(p * Math.PI * 3) * 1.2
    const k = animate ? 0.08 : 1
    camera.position.z += (z - camera.position.z) * k
    camera.position.x += (x - camera.position.x) * k
    const ry = animate ? -pointer.current.x * 0.12 : 0
    const rx = animate ? -pointer.current.y * 0.06 : 0
    camera.rotation.y += (ry - camera.rotation.y) * 0.05
    camera.rotation.x += (rx - camera.rotation.x) * 0.05
  })
  return null
}

// A floor grid running the length of the page, for a sense of depth
function makeGrid(theme) {
  const g = new THREE.GridHelper(40, 40, theme.a, theme.b)
  g.material.transparent = true
  g.material.opacity = theme.grid
  return g
}

function Grid({ theme }) {
  const grid = useMemo(() => makeGrid(theme), [theme])
  return <primitive object={grid} position={[0, -4.5, -DEPTH / 2]} scale={[1, 1, (DEPTH + 30) / 40]} />
}

function Scene({ theme, animate, particles }) {
  return (
    <>
      <color key={`bg-${theme.bg}`} attach="background" args={[theme.bg]} />
      <fog key={`fog-${theme.bg}`} attach="fog" args={[theme.bg, 6, 26]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 6]} intensity={1.4} />
      <pointLight position={[0, 0, -30]} intensity={40} color={theme.a} />
      <Rig animate={animate} />
      <Grid theme={theme} />
      <Particles count={particles} theme={theme} />
      {SHAPES.map((s, i) => <Shape key={i} {...s} theme={theme} animate={animate} />)}
    </>
  )
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function World3D() {
  const [supported] = useState(hasWebGL)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [small] = useState(() => window.innerWidth < 760)
  const [light, setLight] = useState(() => document.documentElement.getAttribute('data-theme') === 'light')

  // Follow the theme toggle
  useEffect(() => {
    const mo = new MutationObserver(() =>
      setLight(document.documentElement.getAttribute('data-theme') === 'light'))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  if (!supported) return null
  return (
    <div className="world-3d" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 60 }}
        dpr={small ? [1, 1.25] : [1, 1.5]}
        gl={{ antialias: !small, powerPreference: 'high-performance' }}
        frameloop={reduced ? 'demand' : 'always'}
      >
        <Scene theme={light ? THEMES.light : THEMES.dark} animate={!reduced} particles={small ? 1200 : 2600} />
      </Canvas>
    </div>
  )
}
