import React from 'react'

interface RiskGaugeProps {
  score: number // 0 to 100
  level: string // CRITICAL, HIGH, MEDIUM, LOW
  className?: string
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score, level, className = '' }) => {
  const normalizedScore = Math.min(100, Math.max(0, score))

  const isHigh = normalizedScore >= 70 || level === 'HIGH' || level === 'CRITICAL'
  const isMedium = !isHigh && (normalizedScore >= 40 || level === 'MEDIUM')

  const barColor = isHigh ? 'bg-[#F87171]' : isMedium ? 'bg-[#FBBF24]' : 'bg-[#34D399]'
  const badgeClasses = isHigh
    ? 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/25'
    : isMedium
    ? 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/25'
    : 'bg-[#34D399]/10 text-[#34D399] border-[#34D399]/25'

  return (
    <div className={`w-full max-w-xs ${className}`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-[#94A3B8]">Risk Score</span>
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded border font-medium ${badgeClasses}`}
          >
            {level}
          </span>
          <span className="font-mono text-sm font-semibold text-[#E5E7EB] tabular-nums">
            {normalizedScore.toFixed(0)}/100
          </span>
        </div>
      </div>
      <div className="w-full h-2 bg-slate-800/90 border border-slate-700/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${normalizedScore}%` }}
        />
      </div>
    </div>
  )
}
