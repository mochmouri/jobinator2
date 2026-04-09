import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import type { Profession } from '@/types'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import { CheckCircle } from 'lucide-react'

const MAX_CHARS = 200

interface Props {
  shownProfession: Profession
  onRestart: () => void
}

export default function TeachIt({ shownProfession, onRestart }: Props) {
  const [text, setText] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!text.trim() || submitting) return
    setSubmitting(true)
    await supabase.from('suggestions').insert({
      suggestion_text: text.trim(),
      shown_profession_id: shownProfession.id,
    })
    setSubmitted(true)
    setSubmitting(false)
  }

  return (
    <div className="min-h-svh flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full animate-fade-up">
        <h2 className="font-display text-3xl font-bold text-text mb-2">
          Help Jobinator get smarter
        </h2>
        <p className="text-muted mb-8 leading-relaxed">
          You were matched with <span className="font-semibold text-text">{shownProfession.name}</span>.
          What would have been a better result, and why?
        </p>

        {submitted ? (
          <div className="flex items-start gap-3 p-4 border border-card-border rounded-xl bg-white">
            <CheckCircle size={20} className="text-accent flex-shrink-0 mt-0.5" />
            <p className="text-text text-sm leading-relaxed">
              Thanks — your answer helps future students find their path.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <Textarea
              placeholder="e.g. I'd rather be a doctor because I love helping people directly..."
              value={text}
              onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted">{text.length}/{MAX_CHARS}</span>
              <Button onClick={handleSubmit} disabled={!text.trim() || submitting}>
                {submitting ? 'Sending…' : 'Send feedback'}
              </Button>
            </div>
          </div>
        )}

        <div className="text-center mt-10">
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
