import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export const ThreeHeroScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x040711, 0.002)

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 160)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Normal transaction nodes (cyan / teal particles)
    const particleCount = 1200
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    const colorNormal = new THREE.Color(0x06b6d4) // cyan
    const colorTeal = new THREE.Color(0x14b8a6)   // teal

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 350
      positions[i * 3 + 1] = (Math.random() - 0.5) * 200
      positions[i * 3 + 2] = (Math.random() - 0.5) * 250

      const c = Math.random() > 0.5 ? colorNormal : colorTeal
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMaterial = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    })

    const pointCloud = new THREE.Points(geometry, particleMaterial)
    scene.add(pointCloud)

    // Suspicious circular laundering loop (glowing red cycle)
    const cycleRadius = 28
    const cycleSegments = 64
    const cycleCurve = new THREE.EllipseCurve(
      0, 0,
      cycleRadius, cycleRadius * 0.75,
      0, 2 * Math.PI,
      false,
      0
    )
    const cyclePoints = cycleCurve.getPoints(cycleSegments)
    const cycleGeom = new THREE.BufferGeometry().setFromPoints(cyclePoints)
    const cycleMat = new THREE.LineBasicMaterial({
      color: 0xef4444, // hot crimson red
      linewidth: 2,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    })
    const cycleLine = new THREE.LineLoop(cycleGeom, cycleMat)
    cycleLine.position.set(-20, 10, 20)
    cycleLine.rotation.x = Math.PI / 4
    scene.add(cycleLine)

    // Cycle nodes
    const cycleNodeGeom = new THREE.SphereGeometry(1.5, 12, 12)
    const cycleNodeMat = new THREE.MeshBasicMaterial({ color: 0xff3344 })
    const cycleNodes: THREE.Mesh[] = []
    for (let k = 0; k < 5; k++) {
      const mesh = new THREE.Mesh(cycleNodeGeom, cycleNodeMat)
      scene.add(mesh)
      cycleNodes.push(mesh)
    }

    // Scanning radar / laser beam
    const scanPlaneGeom = new THREE.PlaneGeometry(350, 2)
    const scanPlaneMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
    const scanBeam = new THREE.Mesh(scanPlaneGeom, scanPlaneMat)
    scanBeam.rotation.x = Math.PI / 2
    scene.add(scanBeam)

    // Normal transaction network lines
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
    })
    const lineGeom = new THREE.BufferGeometry()
    const linePositions: number[] = []
    for (let i = 0; i < 70; i++) {
      const idx1 = Math.floor(Math.random() * particleCount)
      const idx2 = Math.floor(Math.random() * particleCount)
      linePositions.push(
        positions[idx1 * 3], positions[idx1 * 3 + 1], positions[idx1 * 3 + 2],
        positions[idx2 * 3], positions[idx2 * 3 + 1], positions[idx2 * 3 + 2]
      )
    }
    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    const meshLines = new THREE.LineSegments(lineGeom, lineMat)
    scene.add(meshLines)

    let animationId: number
    let clock = new THREE.Clock()

    const animate = () => {
      animationId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      // Slow background particle rotation
      pointCloud.rotation.y = elapsed * 0.03
      pointCloud.rotation.x = Math.sin(elapsed * 0.02) * 0.05
      meshLines.rotation.y = elapsed * 0.03

      // Rotate suspicious cycle
      cycleLine.rotation.z = -elapsed * 0.6
      cycleLine.rotation.y = Math.sin(elapsed * 0.5) * 0.3

      // Position cycle nodes along ring
      cycleNodes.forEach((node, i) => {
        const angle = -elapsed * 0.6 + (i * (2 * Math.PI / cycleNodes.length))
        const x = -20 + Math.cos(angle) * cycleRadius
        const y = 10 + Math.sin(angle) * (cycleRadius * 0.75) * Math.cos(Math.PI / 4)
        const z = 20 + Math.sin(angle) * (cycleRadius * 0.75) * Math.sin(Math.PI / 4)
        node.position.set(x, y, z)
      })

      // Scanning beam sweeping up and down
      scanBeam.position.y = Math.sin(elapsed * 0.8) * 80
      scanBeam.position.z = Math.cos(elapsed * 0.4) * 40

      renderer.render(scene, camera)
    }

    animate()

    const handleResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      geometry.dispose()
      particleMaterial.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none opacity-80"
      style={{ filter: 'contrast(1.15) brightness(1.1)' }}
    />
  )
}
