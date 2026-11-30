'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import { useRef, Suspense } from 'react'
import * as THREE from 'three'

function IcosahedronCore() {
  const ref = useRef<THREE.Mesh | null>(null)

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.x = state.clock.elapsedTime * 0.15
    ref.current.rotation.y = state.clock.elapsedTime * 0.2
  })

  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[2, 2]} />
      <MeshDistortMaterial
        color="#7c3aed"
        distort={0.4}
        speed={2}
        metalness={0.8}
        roughness={0.1}
        emissive="#4c1d95"
        emissiveIntensity={0.4}
      />
    </mesh>
  )
}

function WireShell() {
  const ref = useRef<THREE.Mesh | null>(null)

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.x = -state.clock.elapsedTime * 0.08
    ref.current.rotation.y = state.clock.elapsedTime * 0.12
    ref.current.rotation.z = state.clock.elapsedTime * 0.05
  })

  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[2.6, 1]} />
      <meshBasicMaterial color="#06b6d4" wireframe={true} transparent={true} opacity={0.12} />
    </mesh>
  )
}

function OrbitRing({
  radius,
  color,
  speed,
  tiltX,
  tiltY,
}: {
  radius: number
  color: string
  speed: number
  tiltX: number
  tiltY: number
}) {
  const ref = useRef<THREE.Mesh | null>(null)

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.z = state.clock.elapsedTime * speed
  })

  return (
    <mesh ref={ref} rotation={[tiltX, tiltY, 0]}>
      <torusGeometry args={[radius, 0.025, 16, 128]} />
      <meshStandardMaterial
        color={color}
        metalness={1}
        roughness={0}
        emissive={color}
        emissiveIntensity={0.5}
      />
    </mesh>
  )
}

function FloatingAgent({
  position,
  color,
  phase,
}: {
  position: [number, number, number]
  color: string
  phase: number
}) {
  const ref = useRef<THREE.Mesh | null>(null)

  useFrame((state) => {
    if (!ref.current) return
    ref.current.position.set(
      position[0],
      position[1] + Math.sin(state.clock.elapsedTime * 0.8 + phase) * 0.4,
      position[2],
    )
    ref.current.rotation.y = state.clock.elapsedTime * 1.5
    ref.current.rotation.x = state.clock.elapsedTime * 0.8
  })

  return (
    <mesh ref={ref} position={position} scale={0.35}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={color}
        metalness={0.9}
        roughness={0.1}
        emissive={color}
        emissiveIntensity={0.4}
      />
    </mesh>
  )
}

function Scene() {
  return (
    <>
      <color attach="background" args={['#030308']} />
      <Stars radius={120} depth={60} count={2500} factor={4} saturation={0} fade speed={0.5} />
      <Sparkles count={35} scale={9} size={2} speed={0.3} color="#06b6d4" />

      <ambientLight intensity={0.1} color="#8b5cf6" />
      <pointLight position={[6, 6, 4]} intensity={3} color="#8b5cf6" distance={20} />
      <pointLight position={[-6, -4, 4]} intensity={2} color="#06b6d4" distance={20} />
      <pointLight position={[0, -6, 2]} intensity={1} color="#10b981" distance={15} />

      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
        <IcosahedronCore />
        <WireShell />
      </Float>

      <OrbitRing radius={3.5} color="#06b6d4" speed={0.4} tiltX={Math.PI / 4} tiltY={0} />
      <OrbitRing radius={4.5} color="#8b5cf6" speed={-0.25} tiltX={Math.PI / 3} tiltY={Math.PI / 6} />
      <OrbitRing radius={5.5} color="#10b981" speed={0.15} tiltX={Math.PI / 6} tiltY={Math.PI / 4} />

      <FloatingAgent position={[4.5, 0, 0]} color="#06b6d4" phase={0} />
      <FloatingAgent position={[-4.5, 1, -1]} color="#f59e0b" phase={1.2} />
      <FloatingAgent position={[2, 4, -2]} color="#10b981" phase={2.4} />
      <FloatingAgent position={[-2.5, -4, -1]} color="#ef4444" phase={3.6} />
      <FloatingAgent position={[0, -2, 4]} color="#8b5cf6" phase={4.8} />
      <FloatingAgent position={[-5, 2, 1]} color="#06b6d4" phase={0.8} />
    </>
  )
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 55 }} dpr={[1, 2]} performance={{ min: 0.5 }}>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Canvas>
  )
}
