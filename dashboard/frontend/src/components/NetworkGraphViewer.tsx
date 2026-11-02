import React, { useState, useEffect, useRef } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Play, Pause, User, ArrowRight, ShieldAlert } from 'lucide-react'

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

  // Simulation physics state
  const nodesRef = useRef<NodeItem[]>([])

  useEffect(() => {
    // Layout initial nodes in a circle/force layout
    const width = 800
    const height = 550
    const count = initialNodes.length || 1

    const positioned = initialNodes.map((n, i) => {
      const angle = (i / count) * 2 * Math.PI
      const radius = n.is_suspicious ? 160 : 260
      return {
        ...n,
        x: width / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 40,
        y: height / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 40,
        vx: 0,
        vy: 0,
      }
    })
    nodesRef.current = positioned
  }, [initialNodes])

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()

      // Center and zoom
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.scale(zoom, zoom)
      ctx.translate(-canvas.width / 2, -canvas.height / 2)

      // Filter visible links based on time scrubber
      const activeLinkCount = Math.max(1, Math.floor((timeStep / 100) * links.length))
      const visibleLinks = links.slice(0, activeLinkCount)

      // Draw Links
      visibleLinks.forEach((link) => {
        const sourceNode = nodesRef.current.find((n) => n.id === link.source)
        const targetNode = nodesRef.current.find((n) => n.id === link.target)
        if (!sourceNode || !targetNode) return

        const isSusp = link.is_suspicious

        ctx.beginPath()
        ctx.moveTo(sourceNode.x!, sourceNode.y!)
        ctx.lineTo(targetNode.x!, targetNode.y!)

        if (isSusp) {
          ctx.strokeStyle = '#ef4444' // red alert
          ctx.lineWidth = 2.5
          ctx.shadowColor = '#ef4444'
          ctx.shadowBlur = 12
        } else {
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)' // cyan muted
          ctx.lineWidth = 1.2
          ctx.shadowBlur = 0
        }
        ctx.stroke()
        ctx.shadowBlur = 0

        // Arrow head
        const headlen = 8
        const angle = Math.atan2(targetNode.y! - sourceNode.y!, targetNode.x! - sourceNode.x!)
        ctx.beginPath()
        ctx.moveTo(
          targetNode.x! - Math.cos(angle) * 16,
          targetNode.y! - Math.sin(angle) * 16
        )
        ctx.lineTo(
          targetNode.x! - Math.cos(angle) * 16 - headlen * Math.cos(angle - Math.PI / 6),
          targetNode.y! - Math.sin(angle) * 16 - headlen * Math.sin(angle - Math.PI / 6)
        )
        ctx.lineTo(
          targetNode.x! - Math.cos(angle) * 16 - headlen * Math.cos(angle + Math.PI / 6),
          targetNode.y! - Math.sin(angle) * 16 - headlen * Math.sin(angle + Math.PI / 6)
        )
        ctx.fillStyle = isSusp ? '#ef4444' : '#06b6d4'
        ctx.fill()
      })

      // Draw Nodes
      nodesRef.current.forEach((node) => {
        const isCore = node.is_suspicious || highlightAccounts.includes(node.id)
        const isSelected = selectedNode?.id === node.id
        const radius = isCore ? 14 : 9

        // Outer glow
        if (isCore) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, radius + 6, 0, 2 * Math.PI)
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(node.x!, node.y!, radius, 0, 2 * Math.PI)
        ctx.fillStyle = isCore ? '#ef4444' : '#0e7490'
        if (isSelected) {
          ctx.strokeStyle = '#eab308' // gold selection
          ctx.lineWidth = 3
        } else {
          ctx.strokeStyle = isCore ? '#fee2e2' : '#22d3ee'
          ctx.lineWidth = 1.5
        }
        ctx.fill()
        ctx.stroke()

        // Node label
        ctx.font = '10px JetBrains Mono'
        ctx.fillStyle = '#f8fafc'
        ctx.textAlign = 'center'
        ctx.fillText(node.label, node.x!, node.y! + radius + 14)
      })

      ctx.restore()
      animId = requestAnimationFrame(render)
    }

    render()

    return () => cancelAnimationFrame(animId)
  }, [links, timeStep, zoom, selectedNode, highlightAccounts])

  // Canvas click to select node
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mouseX = (e.clientX - rect.left - canvas.width / 2) / zoom + canvas.width / 2
    const mouseY = (e.clientY - rect.top - canvas.height / 2) / zoom + canvas.height / 2

    const clicked = nodesRef.current.find((n) => {
      const dx = n.x! - mouseX
      const dy = n.y! - mouseY
      return Math.sqrt(dx * dx + dy * dy) <= 18
    })

    setSelectedNode(clicked || null)
  }

  return (
    <div className="relative w-full h-[580px] rounded-2xl glass-panel overflow-hidden border border-white/10 flex flex-col">
      {/* Top Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          <span className="text-xs font-mono text-slate-300">
            {caseId} Graph: {nodesRef.current.length} Nodes, {links.length} Edges
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md p-1 rounded-xl border border-white/10 pointer-events-auto">
          <button
            onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(1.0)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Canvas */}
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        onClick={handleCanvasClick}
        className="w-full flex-1 cursor-crosshair"
      />

      {/* Account Profile Slide-out Drawer */}
      {selectedNode && (
        <div className="absolute top-16 right-4 w-72 glass-panel-glow p-4 rounded-xl z-20 animate-in fade-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              <span className="font-mono text-xs font-bold text-white">{selectedNode.id}</span>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Network Status:</span>
              <span className={selectedNode.is_suspicious ? 'text-red-400 font-bold' : 'text-cyan-400'}>
                {selectedNode.is_suspicious ? 'SUSPICIOUS ENTITY' : 'COUNTERPARTY'}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>In-Degree:</span>
              <span className="font-mono text-slate-200">{selectedNode.in_degree} inward</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Out-Degree:</span>
              <span className="font-mono text-slate-200">{selectedNode.out_degree} outward</span>
            </div>
            <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400">
              Click surrounding connected edges to inspect transaction amount signatures.
            </div>
          </div>
        </div>
      )}

      {/* Bottom Time Scrubber */}
      <div className="p-3 bg-slate-950/90 border-t border-white/10 flex items-center gap-4 text-xs">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 font-medium"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Replay Flow'}</span>
        </button>

        <span className="text-slate-400 font-mono text-[11px]">Time Replay:</span>
        <input
          type="range"
          min="10"
          max="100"
          value={timeStep}
          onChange={(e) => setTimeStep(Number(e.target.value))}
          className="flex-1 accent-cyan-400 cursor-pointer"
        />
        <span className="font-mono text-cyan-400 text-[11px] w-12 text-right">{timeStep}%</span>
      </div>
    </div>
  )
}
