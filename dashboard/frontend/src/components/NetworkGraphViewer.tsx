import React, { useMemo } from 'react'
import { GraphLink, GraphNode } from '../store/useAmlStore'
import { formatCurrency } from '../utils/format'

interface NetworkGraphViewerProps {
  nodes: GraphNode[]
  links: GraphLink[]
  highlightAccounts?: string[]
}

interface PositionedNode extends GraphNode {
  x: number
  y: number
  isCaseAccount: boolean
}

export const NetworkGraphViewer: React.FC<NetworkGraphViewerProps> = ({
  nodes,
  links,
  highlightAccounts = [],
}) => {
  const width = 920
  const height = 420

  const layout = useMemo(() => {
    const accountSet = new Set(highlightAccounts)
    const caseNodes = nodes.filter((n) => n.is_suspicious || accountSet.has(n.id))
    const otherNodes = nodes.filter((n) => !(n.is_suspicious || accountSet.has(n.id)))

    const positioned: PositionedNode[] = []
    const cx = width / 2
    const cy = height / 2

    if (caseNodes.length === 1) {
      positioned.push({ ...caseNodes[0], x: cx, y: cy, isCaseAccount: true })
    } else if (caseNodes.length <= 8) {
      const rx = otherNodes.length > 0 ? 185 : 270
      const ry = otherNodes.length > 0 ? 105 : 130
      caseNodes.forEach((n, i) => {
        const angle = -Math.PI / 2 + (i / caseNodes.length) * 2 * Math.PI
        positioned.push({
          ...n,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          isCaseAccount: true,
        })
      })
    } else {
      const cols = Math.ceil(Math.sqrt(caseNodes.length))
      const rows = Math.ceil(caseNodes.length / cols)
      const xSpan = 420
      const ySpan = 210
      caseNodes.forEach((n, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = cx - xSpan / 2 + (cols > 1 ? (col / (cols - 1)) * xSpan : xSpan / 2)
        const y = cy - ySpan / 2 + (rows > 1 ? (row / (rows - 1)) * ySpan : ySpan / 2)
        positioned.push({ ...n, x, y, isCaseAccount: true })
      })
    }

    if (otherNodes.length > 0) {
      const rx = 385
      const ry = 168
      otherNodes.forEach((n, i) => {
        const angle = -Math.PI / 2 + (i / otherNodes.length) * 2 * Math.PI + Math.PI / otherNodes.length
        positioned.push({
          ...n,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          isCaseAccount: false,
        })
      })
    }

    const byId = new Map<string, PositionedNode>()
    positioned.forEach((n) => byId.set(n.id, n))

    // Track bidirectional edges so arrows & labels don't overlap
    const edgeSet = new Set(links.map((l) => `${l.source}=>${l.target}`))

    return { positioned, byId, edgeSet }
  }, [nodes, links, highlightAccounts])

  if (nodes.length === 0) {
    return (
      <div className="p-6 text-sm text-[#94A3B8] border border-[#263147] rounded-lg bg-[#0B1020]">
        No graph data available for this case.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-[#263147] rounded-lg bg-[#0B1020]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[680px] h-[380px] block"
          role="img"
          aria-label="Directed money flow graph showing accounts and transfers"
        >
          <defs>
            <marker
              id="arrow-suspicious"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F87171" />
            </marker>
            <marker
              id="arrow-other"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
            </marker>
          </defs>

          {/* Edges */}
          {links.map((link, idx) => {
            const src = layout.byId.get(link.source)
            const dst = layout.byId.get(link.target)
            if (!src || !dst) return null

            const dx = dst.x - src.x
            const dy = dst.y - src.y
            const dist = Math.hypot(dx, dy) || 1
            const ux = dx / dist
            const uy = dy / dist

            const srcPad = src.isCaseAccount ? 17 : 13
            const dstPad = dst.isCaseAccount ? 19 : 15

            const hasReverse = layout.edgeSet.has(`${link.target}=>${link.source}`)
            const curveOffset = hasReverse ? 22 : 0
            const nx = -uy
            const ny = ux

            const x1 = src.x + ux * srcPad
            const y1 = src.y + uy * srcPad
            const x2 = dst.x - ux * dstPad
            const y2 = dst.y - uy * dstPad

            const mx = (x1 + x2) / 2 + nx * curveOffset
            const my = (y1 + y2) / 2 + ny * curveOffset

            const pathD =
              curveOffset !== 0
                ? `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`
                : `M ${x1} ${y1} L ${x2} ${y2}`

            const labelX = curveOffset !== 0 ? (x1 + 2 * mx + x2) / 4 : (x1 + x2) / 2
            const labelY = curveOffset !== 0 ? (y1 + 2 * my + y2) / 4 : (y1 + y2) / 2

            const showAmount = link.is_suspicious && typeof link.amount === 'number'
            const amountText = showAmount ? formatCurrency(link.amount) : ''
            const labelWidth = Math.max(54, amountText.length * 6.8 + 10)

            return (
              <g key={`${link.source}-${link.target}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={link.is_suspicious ? '#F87171' : '#475569'}
                  strokeWidth={link.is_suspicious ? 2 : 1.25}
                  strokeOpacity={link.is_suspicious ? 0.95 : 0.6}
                  markerEnd={
                    link.is_suspicious ? 'url(#arrow-suspicious)' : 'url(#arrow-other)'
                  }
                />
                {showAmount && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-labelWidth / 2}
                      y={-10}
                      width={labelWidth}
                      height={18}
                      rx={4}
                      fill="#0B1020"
                      stroke="#334155"
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#F3F4F6"
                      fontFamily="Inter, sans-serif"
                    >
                      {amountText}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* Nodes */}
          {layout.positioned.map((node) => {
            const radius = node.isCaseAccount ? 14 : 10
            const labelY = node.y + radius + 16
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={node.isCaseAccount ? '#6366F1' : '#1E293B'}
                  stroke={node.isCaseAccount ? '#C7D2FE' : '#64748B'}
                  strokeWidth={node.isCaseAccount ? 2 : 1.5}
                />
                <text
                  x={node.x}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={node.isCaseAccount ? 600 : 400}
                  fill={node.isCaseAccount ? '#F3F4F6' : '#94A3B8'}
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  {node.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Short Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#94A3B8]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-[#6366F1] border border-[#C7D2FE]" />
          <span>Case account</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-[#1E293B] border border-[#64748B]" />
          <span>Connected account</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-5 h-0.5 bg-[#F87171]" />
          <span>Case transfer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-5 h-0.5 bg-[#475569]" />
          <span>Other transfer</span>
        </div>
      </div>
    </div>
  )
}
