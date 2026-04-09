import type { TraitKey, Profession, Question, RankedProfession } from '@/types'
import { TRAIT_KEYS } from '@/types'

export type UserVector = Record<TraitKey, number>

export function initialVector(): UserVector {
  return Object.fromEntries(TRAIT_KEYS.map(k => [k, 5])) as UserVector
}

function applyWeights(
  vector: UserVector,
  weights: Partial<Record<TraitKey, number>>,
): UserVector {
  const next = { ...vector }
  for (const key of TRAIT_KEYS) {
    const delta = weights[key] ?? 0
    next[key] = Math.max(0, Math.min(10, next[key] + delta))
  }
  return next
}

function toArray(v: Record<TraitKey, number>): number[] {
  return TRAIT_KEYS.map(k => v[k])
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

export function rankProfessions(
  vector: UserVector,
  professions: Profession[],
): RankedProfession[] {
  const userArr = toArray(vector)
  return professions
    .map(p => ({
      profession: p,
      score: cosine(userArr, toArray(p.traits)),
    }))
    .sort((a, b) => b.score - a.score)
}

export function applyAnswer(
  vector: UserVector,
  question: Question,
  yes: boolean,
): UserVector {
  return applyWeights(vector, yes ? question.yes_weights : question.no_weights)
}

/** Discrimination score: how much this question would spread the top-10 apart */
export function discriminationScore(
  question: Question,
  vector: UserVector,
  professions: Profession[],
): number {
  const top10 = rankProfessions(vector, professions).slice(0, 10)
  const userArr = toArray(vector)
  const yesVec = toArray(applyWeights(vector, question.yes_weights))
  const noVec = toArray(applyWeights(vector, question.no_weights))

  let spread = 0
  for (const { profession: p } of top10) {
    const profArr = toArray(p.traits)
    const yesSim = cosine(yesVec, profArr)
    const noSim = cosine(noVec, profArr)
    // Also factor in current similarity to weight discriminability
    const currSim = cosine(userArr, profArr)
    spread += Math.abs(yesSim - noSim) * currSim
  }
  return spread
}

export function pickNextQuestion(
  questions: Question[],
  answeredIds: Set<string>,
  vector: UserVector,
  professions: Profession[],
): Question | null {
  const remaining = questions.filter(q => !answeredIds.has(q.id))
  if (remaining.length === 0) return null

  let best: Question = remaining[0]
  let bestScore = -Infinity
  for (const q of remaining) {
    const score = discriminationScore(q, vector, professions)
    if (score > bestScore) {
      bestScore = score
      best = q
    }
  }
  return best
}

export function shouldStop(
  ranked: RankedProfession[],
  answeredCount: number,
): boolean {
  if (answeredCount >= 15) return true
  if (ranked.length >= 2) {
    const gap = ranked[0].score - ranked[1].score
    if (answeredCount >= 6 && gap >= 0.12) return true
  }
  return false
}
