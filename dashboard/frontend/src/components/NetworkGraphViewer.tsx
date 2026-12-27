import React, { useState, useEffect, useRef } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Play, Pause, X } from 'lucide-react'

interface NodeItem {
  id: string
  label: string
  is_suspicious: boolean
  in_degree: number
  out_degree: number
  x?: number
  y?: number
  vx?: number
  vy?: number
}

interface LinkItem {
  source: string
  target: string
  amount: number
  timestamp: string
  is_suspicious: boolean
}

interface NetworkGraphViewerProps {
  nodes: NodeItem[]
  links: LinkItem[]
  caseId: string
  highlightAccounts?: string[]
}

export const NetworkGraphViewer: React.FC<NetworkGraphViewerProps> = ({
  nodes: initialNodes,
  links,
  caseId,
  highlightAccounts = [],
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedNode, setSelectedNode] = useState<NodeItem | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeStep, setTimeStep] = useState(100) // percentage
  const [zoom, setZoom] = useState(1.0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const nodesRef = useRef<NodeItem[]>([])

  useEffect(() => {
    const width = 800
    const height = 520
    const count = initialNodes.length || 1

    const positioned = initialNodes.map((n, i) => {
      const angle = (i / count) * 2 * Math.PI
      const radius = n.is_suspicious ? 150 : 230
      return {
        ...n,
        x: width / 2 + Math.cos(angle) * radius,
        y: height / 2 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
      }
    })
    nodesRef.current = positioned
  }, [initialNodes])

  // Play timeline animation
  useEffect(() => {
    let interval: any
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeStep((prev) => {
          if (prev >= 100) {
            setIsPlaying(false)
            return 100
          }
          return prev + 5
        })
      }, 400)
    }
    return () => clearInterval(interval)
  }, [isPlaying])

  // Render loop on canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()

      // Center, pan, and zoom
      ctx.translate(canvas.width / 2 + offset.x, canvas.height / 2 + offset.y)
      ctx.scale(zoom, zoom)
      ctx.translate(-canvas.width / 2, -canvas.height / 2)

      const activeLinkCount = Math.max(1, Math.floor((timeStep / 100) * links.length))
      const visibleLinks = links.slice(0, activeLinkCount)

      // 1. Draw Links
      visibleLinks.forEach((link) => {
        const sourceNode = nodesRef.current.find((n) => n.id === link.source)
        const targetNode = nodesRef.current.find((n) => n.id === link.target)
        if (!sourceNode || !targetNode) return

        const isSusp = link.is_suspicious

        ctx.beginPath()
        ctx.moveTo(sourceNode.x!, sourceNode.y!)
        ctx.lineTo(targetNode.x!, targetNode.y!)

        if (isSusp) {
          ctx.strokeStyle = '#F87171'
          ctx.lineWidth = 2.2
          ctx.shadowColor = 'rgba(248, 113, 113, 0.45)'
          ctx.shadowBlur = 8
        } else {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
          ctx.lineWidth = 1.0
          ctx.shadowBlur = 0
        }
        ctx.stroke()
        ctx.shadowBlur = 0

        // Arrow head
        const headlen = 7
        const angle = Math.atan2(targetNode.y! - sourceNode.y!, targetNode.x! - sourceNode.x!)
        ctx.beginPath()
        ctx.moveTo(
          targetNode.x! - Math.cos(angle) * 14,
          targetNode.y! - Math.sin(angle) * 14
        )
        ctx.lineTo(
          targetNode.x! - Math.cos(angle) * 14 - headlen * Math.cos(angle - Math.PI / 6),
          targetNode.y! - Math.sin(angle) * 14 - headlen * Math.sin(angle - Math.PI / 6)
        )
        ctx.lineTo(
          targetNode.x! - Math.cos(angle) * 14 - headlen * Math.cos(angle + Math.PI / 6),
          targetNode.y! - Math.sin(angle) * 14 - headlen * Math.sin(angle + Math.PI / 6)
        )
        ctx.fillStyle = isSusp ? '#F87171' : 'rgba(148, 163, 184, 0.4)'
        ctx.fill()
      })

      // 2. Draw Nodes
      nodesRef.current.forEach((node) => {
        const isCore = node.is_suspicious || highlightAccounts.includes(node.id)
        const isSelected = selectedNode?.id === node.id
        const radius = isCore ? 12 : 8

        // Soft outer glow for selected or core nodes
        if (isSelected) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, radius + 5, 0, 2 * Math.PI)
          ctx.fillStyle = 'rgba(99, 102, 241, 0.25)'
          ctx.fill()
        } else if (isCore) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, radius + 4, 0, 2 * Math.PI)
          ctx.fillStyle = 'rgba(248, 113, 113, 0.18)'
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(node.x!, node.y!, radius, 0, 2 * Math.PI)

        if (isSelected) {
          ctx.fillStyle = '#6366F1'
          ctx.strokeStyle = '#22D3EE'
          ctx.lineWidth = 2.5
        } else if (isCore) {
          ctx.fillStyle = '#F87171'
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.4)'
          ctx.lineWidth = 2
        } else {
          ctx.fillStyle = '#1E293B'
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
          ctx.lineWidth = 1.5
        }
        ctx.fill()
        ctx.stroke()

        // Label
        ctx.font = '10px JetBrains Mono'
        ctx.fillStyle = isSelected ? '#FFFFFF' : isCore ? '#FCA5A5' : '#94A3B8'
        ctx.textAlign = 'center'
        ctx.fillText(node.label, node.x!, node.y! + radius + 13)
      })

      ctx.restore()
      animId = requestAnimationFrame(render)
    }

    render()
    return () => cancelAnimationFrame(animId)
  }, [links, timeStep, zoom, offset, selectedNode, highlightAccounts])

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true
    dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return
    setOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    })
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mouseX =
      (e.clientX - rect.left - (canvas.width / 2 + offset.x)) / zoom + canvas.width / 2
    const mouseY =
      (e.clientY - rect.top - (canvas.height / 2 + offset.y)) / zoom + canvas.height / 2

    const clicked = nodesRef.current.find((n) => {
      const dx = n.x! - mouseX
      const dy = n.y! - mouseY
      return Math.sqrt(dx * dx + dy * dy) <= 18
    })

    setSelectedNode(clicked || null)
  }

  return (
    <div className="relative w-full h-[540px] rounded-xl bg-[#121A2E] border border-slate-700/50 flex flex-col overflow-hidden shadow-card">
      {/* Header bar */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between text-xs bg-[#182238]/60 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#E5E7EB]">{caseId} Topology Graph</span>
          <span className="text-[#94A3B8] font-mono">
            {nodesRef.current.length} nodes &bull; {links.length} edges
          </span>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
            className="p-1.5 rounded hover:bg-slate-700/50 text-[#94A3B8] hover:text-[#E5E7EB] transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
            className="p-1.5 rounded hover:bg-slate-700/50 text-[#94A3B8] hover:text-[#E5E7EB] transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setZoom(1.0)
              setOffset({ x: 0, y: 0 })
            }}
            className="p-1.5 rounded hover:bg-slate-700/50 text-[#94A3B8] hover:text-[#E5E7EB] transition-colors"
            title="Reset view"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="relative flex-1 bg-[#0B1020] cursor-grab active:cursor-grabbing">
        <canvas
          ref={canvasRef}
          width={800}
          height={440}
          className="w-full h-full block"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={handleCanvasClick}
        />

        {/* Selected Node Drawer */}
        {selectedNode && (
          <div className="absolute top-3 right-3 w-64 bg-[#182238] border border-slate-700/70 rounded-xl p-3.5 text-xs shadow-popover backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-2 mb-2.5">
              <span className="font-semibold text-[#E5E7EB]">Account Profile</span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-[#94A3B8] hover:text-[#E5E7EB] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-1.5 font-mono text-[11px]">
              <div>
                <span className="text-[#94A3B8]">Entity ID:</span>{' '}
                <span className="font-semibold text-[#E5E7EB]">{selectedNode.label}</span>
              </div>
              <div>
                <span className="text-[#94A3B8]">Risk Flag:</span>{' '}
                <span
                  className={
                    selectedNode.is_suspicious
                      ? 'text-[#F87171] font-semibold'
                      : 'text-[#34D399]'
                  }
                >
                  {selectedNode.is_suspicious ? 'Suspicious Node' : 'Normal Entity'}
                </span>
              </div>
              <div>
                <span className="text-[#94A3B8]">In-degree:</span> {selectedNode.in_degree}
              </div>
              <div>
                <span className="text-[#94A3B8]">Out-degree:</span> {selectedNode.out_degree}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Timeline Scrubber */}
      <div className="px-4 py-2.5 border-t border-slate-800/80 bg-[#182238]/60 flex items-center gap-3">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-1.5 rounded-lg border border-slate-700/60 bg-[#121A2E] hover:bg-slate-700/50 text-[#E5E7EB] transition-colors"
          title={isPlaying ? 'Pause replay' : 'Play replay'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <span className="text-xs text-[#94A3B8] font-medium">Replay Money Flow</span>
        <input
          type="range"
          min="10"
          max="100"
          value={timeStep}
          onChange={(e) => setTimeStep(Number(e.target.value))}
          className="flex-1 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <span className="text-xs font-mono text-[#94A3B8] w-12 text-right tabular-nums">
          {timeStep}%
        </span>
      </div>
    </div>
  )
}
