interface Props {
  current: number
  total?: number
}

export default function ProgressBar({ current, total = 15 }: Props) {
  const pct = Math.min(100, Math.round((current / total) * 100))
  return (
    <div className="mb-8">
      <div className="flex justify-between text-xs text-muted mb-2">
        <span>Question {current}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1 bg-card-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
