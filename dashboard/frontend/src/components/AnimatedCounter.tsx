import React, { useEffect, useState, useRef } from 'react'

interface AnimatedCounterProps {
  value: number
  decimals?: number
  suffix?: string
  duration?: number // ms
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 4,
  suffix = '',
  duration = 1000,
}) => {
  const [displayValue, setDisplayValue] = useState<number>(0)
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          const startTime = performance.now()

          const update = (now: number) => {
            const elapsed = now - startTime
            const progress = Math.min(1, elapsed / duration)
            const easeOutProgress = 1 - Math.pow(1 - progress, 3)
            const current = easeOutProgress * value
            setDisplayValue(current)

            if (progress < 1) {
              requestAnimationFrame(update)
            } else {
              setDisplayValue(value)
            }
          }

          requestAnimationFrame(update)
        }
      },
      { threshold: 0.1 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [value, duration])

  return (
    <span ref={ref} className="font-mono tabular-nums">
      {displayValue.toFixed(decimals)}
      {suffix}
    </span>
  )
}

