import React, { useEffect, useRef } from 'react'

export const NetworkBackgroundCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let isVisible = true

    // Resize canvas to parent
    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      canvas.height = canvas.parentElement?.clientHeight || 600
    }
    resize()
    window.addEventListener('resize', resize)

    // Handle tab visibility to pause animation and save CPU
    const handleVisibility = () => {
      isVisible = !document.hidden
    }
    document.addEventListener('visibilitychange', handleVisibility)

    // Generate ~60 lightweight nodes
    const nodeCount = 55
    const nodes: Array<{
      x: number
      y: number
      vx: number
      vy: number
      radius: number
      isSuspicious: boolean
    }> = []

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.5 + 1.2,
        isSuspicious: i % 18 === 0, // A few nodes flagged
      })
    }

    let pulseTime = 0

    const render = () => {
      if (!isVisible) {
        animId = requestAnimationFrame(render)
        return
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pulseTime += 0.02

      // Update positions
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy

        if (n.x < 0 || n.x > canvas.width) n.vx *= -1
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1
      }

      // Draw connecting edges
      const maxDist = 120
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16
            const isSuspEdge = nodes[i].isSuspicious && nodes[j].isSuspicious

            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)

            if (isSuspEdge) {
              const redAlpha = 0.25 + 0.15 * Math.sin(pulseTime * 2)
              ctx.strokeStyle = `rgba(248, 113, 113, ${redAlpha})`
              ctx.lineWidth = 1.2
            } else {
              ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`
              ctx.lineWidth = 0.8
            }
            ctx.stroke()
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        if (n.isSuspicious) {
          ctx.fillStyle = 'rgba(248, 113, 113, 0.7)'
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.5)'
        }
        ctx.fill()
      }

      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-60"
    />
  )
}

