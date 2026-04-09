import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import type { RankedProfession, Profession } from '@/types'
import CareerCard from './CareerCard'
import { Button } from './ui/button'

interface Props {
  top3: RankedProfession[]
  allProfessions: Profession[]
  onRestart: () => void
  onTeach: () => void
}

export default function Result({ top3, allProfessions, onRestart, onTeach }: Props) {
  const [liked, setLiked] = useState(false)

  if (top3.length === 0) return null

  const [first, ...rest] = top3

  const related = first.profession.related_ids
    .map(id => allProfessions.find(p => p.id === id))
    .filter((p): p is Profession => p !== undefined)

  async function handleFits() {
    if (liked) return
    setLiked(true)
    await supabase
      .from('professions')
      .update({ feedback_score: first.profession.feedback_score + 1 })
      .eq('id', first.profession.id)
    setTimeout(onRestart, 1200)
  }

  return (
    <div className="min-h-svh px-6 py-12">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="animate-fade-up">
          <p className="text-muted text-sm mb-1">We think you'd thrive as a…</p>
          <CareerCard
            variant="primary"
            ranked={first}
            relatedProfessions={related}
          />
        </div>

        {rest.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted uppercase tracking-wide">
              Other strong matches
            </p>
            {rest.map(r => (
              <CareerCard key={r.profession.id} variant="secondary" ranked={r} />
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            size="lg"
            className="flex-1"
            onClick={handleFits}
            disabled={liked}
          >
            {liked ? 'Brilliant!' : 'This fits me'}
          </Button>
          <Button size="lg" variant="ghost" className="flex-1" onClick={onTeach}>
            This doesn't fit me
          </Button>
        </div>

        <div className="text-center">
          <button
            onClick={onRestart}
            className="text-muted text-sm underline-offset-4 hover:text-text hover:underline transition-colors"
          >
            Start over
          </button>
        </div>
      </div>
    </div>
  )
}
