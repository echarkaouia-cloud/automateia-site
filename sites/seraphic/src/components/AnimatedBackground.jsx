import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
const PARTICLE_COUNT = isMobile ? 500 : 1400

const Particles = () => {
  const pointsRef = useRef()
  const mouse = useRef({ x: 0, y: 0 })

  const { positions, sizes } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const siz = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = 6 + Math.random() * 10
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi) - 2
      siz[i] = Math.random() * 1.6 + 0.4
    }
    return { positions: pos, sizes: siz }
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.035
    pointsRef.current.rotation.x += delta * 0.012

    const mx = (state.mouse.x || 0) * 0.35
    const my = (state.mouse.y || 0) * 0.35
    mouse.current.x += (mx - mouse.current.x) * 0.05
    mouse.current.y += (my - mouse.current.y) * 0.05
    pointsRef.current.position.x = mouse.current.x
    pointsRef.current.position.y = mouse.current.y
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#E8C98A"
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

const Ribbon = ({ offset = 0, color = '#C9A96E' }) => {
  const meshRef = useRef()

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      Array.from({ length: 20 }, (_, i) => {
        const t = i / 19
        return new THREE.Vector3(
          Math.sin(t * Math.PI * 2 + offset) * 8,
          Math.cos(t * Math.PI * 2 + offset * 1.3) * 4,
          (t - 0.5) * 12
        )
      }),
      true
    )
    return new THREE.TubeGeometry(curve, 200, 0.04, 8, true)
  }, [offset])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.z += delta * 0.06
    meshRef.current.rotation.y += delta * 0.04
  })

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

export const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* CSS animated gradient fallback — always visible even without WebGL */}
      <div className="absolute inset-0 animate-[gradientShift_18s_ease-in-out_infinite]"
        style={{
          background:
            'radial-gradient(ellipse at 20% 20%, rgba(201,169,110,0.18), transparent 55%), radial-gradient(ellipse at 80% 80%, rgba(232,201,138,0.12), transparent 55%), #0a0a0a'
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <fog attach="fog" args={['#0A0A0A', 8, 22]} />
        <Particles />
        <Ribbon offset={0} color="#C9A96E" />
        <Ribbon offset={2.1} color="#E8C98A" />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-dark/30 via-transparent to-dark/70 pointer-events-none" />
    </div>
  )
}
