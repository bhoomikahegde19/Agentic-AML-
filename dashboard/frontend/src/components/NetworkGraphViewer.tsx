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
  const width = 940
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
      const rx = otherNodes.length > 0 ? 190 : 280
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
      const xSpan = 430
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
      const rx = 390
      const ry = 170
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
    const edgeSet = new Set(links.map((l) => `${l.source}=>${l.target}`))

    return { positioned, byId, edgeSet }
  }, [nodes, links, highlightAccounts])

  if (nodes.length === 0) {
    return (
      <div
        className="p-6 text-[15px]"
        style={{
          backgroundColor: 'var(--graph-bg)',
          border: '1px solid var(--border)',
          color: 'var(--text-secondary)',
        }}
      >
        No graph data available for this case.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div
        className="overflow-x-auto"
        style={{
          backgroundColor: 'var(--graph-bg)',
          border: '1px solid var(--border)',
        }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[680px] h-[390px] block"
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
              <path d="M 0 1 L 10 5 L 0 9 z" style={{ fill: 'var(--graph-edge-susp)' }} />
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
              <path d="M 0 1 L 10 5 L 0 9 z" style={{ fill: 'var(--graph-edge-other)' }} />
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
            const dstPad = dst.isCaseAccount ? 20 : 15

            const hasReverse = layout.edgeSet.has(`${link.target}=>${link.source}`)
            const curveOffset = hasReverse ? 24 : 0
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
            const labelWidth = Math.max(60, amountText.length * 7.2 + 12)

            return (
              <g key={`${link.source}-${link.target}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  style={{
                    stroke: link.is_suspicious
                      ? 'var(--graph-edge-susp)'
                      : 'var(--graph-edge-other)',
                  }}
                  strokeWidth={link.is_suspicious ? 2.2 : 1.3}
                  strokeOpacity={link.is_suspicious ? 0.95 : 0.6}
                  markerEnd={
                    link.is_suspicious ? 'url(#arrow-suspicious)' : 'url(#arrow-other)'
                  }
                />
                {showAmount && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-labelWidth / 2}
                      y={-11}
                      width={labelWidth}
                      height={20}
                      rx={2}
                      style={{
                        fill: 'var(--graph-label-bg)',
                        stroke: 'var(--graph-label-border)',
                      }}
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight={500}
                      style={{ fill: 'var(--text-primary)' }}
                      fontFamily="Inter, system-ui, sans-serif"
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
            const labelY = node.y + radius + 17
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  style={{
                    fill: node.isCaseAccount
                      ? 'var(--graph-case-fill)'
                      : 'var(--graph-other-fill)',
                    stroke: node.isCaseAccount
                      ? 'var(--graph-case-stroke)'
                      : 'var(--graph-other-stroke)',
                  }}
                  strokeWidth={node.isCaseAccount ? 2 : 1.5}
                />
                <text
                  x={node.x}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={node.isCaseAccount ? 600 : 400}
                  style={{
                    fill: node.isCaseAccount
                      ? 'var(--text-primary)'
                      : 'var(--text-secondary)',
                  }}
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {node.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div
        className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: 'var(--graph-case-fill)',
              border: '1.5px solid var(--graph-case-stroke)',
            }}
          />
          <span>Case account</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-3.5 h-3.5 rounded-full"
            style={{
              backgroundColor: 'var(--graph-other-fill)',
              border: '1.5px solid var(--graph-other-stroke)',
            }}
          />
          <span>Connected account</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-6 h-[2.5px]"
            style={{ backgroundColor: 'var(--graph-edge-susp)' }}
          />
          <span>Case transfer</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-6 h-[1.5px]"
            style={{ backgroundColor: 'var(--graph-edge-other)' }}
          />
          <span>Other transfer</span>
        </div>
      </div>
    </div>
  )
}
