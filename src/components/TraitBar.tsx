import { useEffect, useState } from 'react'
import type { TraitKey } from '@/types'

const TRAIT_LABELS: Record<TraitKey, string> = {
  analytical:     'Analytical',
  creative:       'Creative',
  social:         'Social',
  technical:      'Technical',
  physical:       'Physical',
  entrepreneurial:'Entrepreneurial',
  structured:     'Structured',
  humanitarian:   'Humanitarian',
  outdoors:       'Outdoors',
  leadership:     'Leadership',
}

interface Props {
  trait: TraitKey
  value: number
  delay?: number
}

export default function TraitBar({ trait, value, delay = 0 }: Props) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setWidth((value / 10) * 100), delay)
    return () => clearTimeout(t)
  }, [value, delay])

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted font-medium">{TRAIT_LABELS[trait]}</span>
        <span className="text-muted">{value}/10</span>
      </div>
      <div className="h-1.5 bg-card-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}
