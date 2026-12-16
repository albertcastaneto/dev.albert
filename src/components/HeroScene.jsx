import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Real screenshots of the web apps, shown as floating panels
const PANELS = [
  { src: '/projects/school-of-fish.jpg', pos: [0.2, 0.55, 0], rot: [0.04, -0.38, 0.02], scale: 1.15 },
  { src: '/projects/resell-tracker.jpg', pos: [1.55, -0.75, -1.1], rot: [-0.05, -0.5, -0.03], scale: 0.95 },
  { src: '/projects/tanglaw.jpg', pos: [-1.25, -0.9, -0.6], rot: [0.06, -0.22, 0.03], scale: 0.85 },
  { src: '/projects/school-of-fish-myfish.jpg', pos: [1.9, 1.35, -2.2], rot: [0.02, -0.55, 0.02], scale: 0.8 },
]
const PANEL_W = 2.4
const PANEL_H = PANEL_W * 0.5625
const AMBER = new THREE.Color('#f59e0b')
const BLUE = new THREE.Color('#4f8ef7')

function Panel({ texture, pos, rot, scale, index, animate }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.elapsedTime + index * 1.7
    ref.current.position.y = pos[1] + Math.sin(t * 0.6) * 0.08
    ref.current.rotation.z = rot[2] + Math.sin(t * 0.4) * 0.015
  })
  return (
    <group ref={ref} position={pos} rotation={rot} scale={scale}>
      {/* glow frame */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[PANEL_W + 0.08, PANEL_H + 0.08]} />
        <meshBasicMaterial color={index % 2 ? BLUE : AMBER} transparent opacity={0.35} />
      </mesh>
      {/* body */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[PANEL_W + 0.04, PANEL_H + 0.04, 0.06]} />
        <meshStandardMaterial color="#151929" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh>
        <planeGeometry args={[PANEL_W, PANEL_H]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

// Built once, outside render: a loose shell of amber and blue points
function makeParticles(count) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 4 + Math.random() * 6
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6
    positions[i * 3 + 2] = r * Math.cos(phi) - 3
    const c = Math.random() < 0.7 ? AMBER : BLUE
    colors.set([c.r, c.g, c.b], i * 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return g
}
const particleGeometry = makeParticles(700)

function Particles({ animate }) {
  const ref = useRef()
  useFrame((_, delta) => { if (animate) ref.current.rotation.y += delta * 0.02 })
  return (
    <points ref={ref} geometry={particleGeometry}>
      <pointsMaterial size={0.035} vertexColors transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Rings({ animate }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (!animate) return
    ref.current.rotation.z += delta * 0.05
    ref.current.rotation.x += delta * 0.02
  })
  return (
    <group ref={ref} position={[0.5, 0, -2.5]} rotation={[1.1, 0.3, 0]}>
      <mesh>
        <torusGeometry args={[3.4, 0.006, 8, 160]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[0.5, 0.4, 0]}>
        <torusGeometry args={[4.1, 0.005, 8, 160]} />
        <meshBasicMaterial color={BLUE} transparent opacity={0.3} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshBasicMaterial color={AMBER} wireframe transparent opacity={0.12} />
      </mesh>
    </group>
  )
}

// The canvas takes no pointer events (the text sits over it), so follow the mouse on the window
const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', e => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
  }, { passive: true })
}

function Scene({ animate }) {
  const group = useRef()
  const { viewport } = useThree()
  const textures = useLoader(THREE.TextureLoader, PANELS.map(p => p.src))
  textures.forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4 })

  // Wide screens: the panels sit to the right of the text. Narrow screens get only the
  // rings and particles, so nothing busy sits behind the text.
  const wide = viewport.aspect > 1.1
  const offsetX = wide ? Math.min(viewport.width * 0.22, 2.6) : 0
  const fit = wide ? 1 : Math.min(1, viewport.width / 5.2)

  useFrame(() => {
    const g = group.current
    const scroll = Math.min(window.scrollY / window.innerHeight, 1)
    const tx = animate ? pointer.y * -0.12 + scroll * 0.35 : 0
    const ty = animate ? pointer.x * 0.25 : 0
    g.rotation.x += (tx - g.rotation.x) * 0.06
    g.rotation.y += (ty - g.rotation.y) * 0.06
    g.position.y = scroll * 1.2
  })

  return (
    <group ref={group} position={[offsetX, 0, 0]} scale={fit}>
      <Rings animate={animate} />
      {wide && PANELS.map((p, i) => (
        <Panel key={p.src} texture={textures[i]} index={i} animate={animate} {...p} />
      ))}
      <Particles animate={animate} />
    </group>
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

export default function HeroScene() {
  const wrapRef = useRef(null)
  const [visible, setVisible] = useState(true)
  const [supported] = useState(hasWebGL)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  // Stop rendering when the hero is scrolled out of view
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!supported) return null

  return (
    <div className="hero-scene" ref={wrapRef} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={!visible ? 'never' : reduced ? 'demand' : 'always'}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        <Suspense fallback={null}>
          <Scene animate={!reduced} />
        </Suspense>
      </Canvas>
    </div>
  )
}
