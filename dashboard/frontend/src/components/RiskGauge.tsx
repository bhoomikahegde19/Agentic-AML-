import React from 'react'

interface RiskGaugeProps {
  score: number // 0 to 100
  level: string // CRITICAL, HIGH, MEDIUM, LOW
  size?: number
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score, level, size = 160 }) => {
  const strokeWidth = 12
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  let strokeColor = '#10b981' // green
  if (score >= 80) strokeColor = '#ef4444' // red
  else if (score >= 65) strokeColor = '#f97316' // orange
  else if (score >= 45) strokeColor = '#f59e0b' // amber

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated value arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 10px ${strokeColor}66)`,
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold tracking-tight font-mono text-white">
          {score.toFixed(0)}
        </span>
        <span className="text-[10px] font-mono tracking-widest uppercase font-bold" style={{ color: strokeColor }}>
          {level}
        </span>
      </div>
    </div>
  )
}
