import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Landing from '@/components/Landing'
import QuestionFlow from '@/components/QuestionFlow'
import Result from '@/components/Result'
import TeachIt from '@/components/TeachIt'
import type { View, Profession, RankedProfession } from '@/types'
import {
  initialVector,
  applyAnswer,
  rankProfessions,
  pickNextQuestion,
  shouldStop,
  type UserVector,
} from '@/lib/scorer'
import { QUESTIONS } from '@/data/questions'
import type { Question } from '@/types'

export default function App() {
  const [view, setView] = useState<View>('landing')
  const [professions, setProfessions] = useState<Profession[]>([])
  const [loadingProfs, setLoadingProfs] = useState(true)

  const [vector, setVector] = useState<UserVector>(initialVector())
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set())
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [stepNumber, setStepNumber] = useState(1)

  const [top3, setTop3] = useState<RankedProfession[]>([])

  useEffect(() => {
    supabase
      .from('professions')
      .select('*')
      .then(({ data }) => {
        if (data) setProfessions(data as Profession[])
        setLoadingProfs(false)
      })
  }, [])

  function startGame() {
    const freshVector = initialVector()
    const freshAnswered = new Set<string>()
    setVector(freshVector)
    setAnsweredIds(freshAnswered)
    setStepNumber(1)
    setTop3([])
    const q = pickNextQuestion(QUESTIONS, freshAnswered, freshVector, professions)
    setCurrentQuestion(q)
    setView('question')
  }

  function handleAnswer(yes: boolean) {
    if (!currentQuestion) return

    const newVector = applyAnswer(vector, currentQuestion, yes)
    const newAnswered = new Set(answeredIds)
    newAnswered.add(currentQuestion.id)

    const ranked = rankProfessions(newVector, professions)

    if (shouldStop(ranked, newAnswered.size)) {
      setTop3(ranked.slice(0, 3))
      setVector(newVector)
      setAnsweredIds(newAnswered)
      setView('result')
      return
    }

    const next = pickNextQuestion(QUESTIONS, newAnswered, newVector, professions)
    setVector(newVector)
    setAnsweredIds(newAnswered)
    setCurrentQuestion(next)
    setStepNumber(s => s + 1)

    if (!next) {
      setTop3(ranked.slice(0, 3))
      setView('result')
    }
  }

  function handleRestart() {
    setView('landing')
    setTop3([])
    setCurrentQuestion(null)
    setVector(initialVector())
    setAnsweredIds(new Set())
    setStepNumber(1)
  }

  if (loadingProfs) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-bg">
        <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-bg font-sans text-text">
      {view === 'landing' && <Landing onStart={startGame} />}

      {view === 'question' && currentQuestion && (
        <QuestionFlow
          key={currentQuestion.id}
          question={currentQuestion}
          stepNumber={stepNumber}
          onAnswer={handleAnswer}
          onRestart={handleRestart}
        />
      )}

      {view === 'result' && (
        <Result
          top3={top3}
          allProfessions={professions}
          onRestart={handleRestart}
          onTeach={() => setView('teach')}
        />
      )}

      {view === 'teach' && top3[0] && (
        <TeachIt
          shownProfession={top3[0].profession}
          onRestart={handleRestart}
        />
      )}
    </div>
  )
}
