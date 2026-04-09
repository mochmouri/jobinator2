export type TraitKey =
  | 'analytical'
  | 'creative'
  | 'social'
  | 'technical'
  | 'physical'
  | 'entrepreneurial'
  | 'structured'
  | 'humanitarian'
  | 'outdoors'
  | 'leadership'

export const TRAIT_KEYS: TraitKey[] = [
  'analytical', 'creative', 'social', 'technical', 'physical',
  'entrepreneurial', 'structured', 'humanitarian', 'outdoors', 'leadership',
]

export interface Profession {
  id: string
  name: string
  category: string
  traits: Record<TraitKey, number>
  description: string
  why: string
  related_ids: string[]
  feedback_score: number
  created_at: string
}

export interface Question {
  id: string
  text: string
  yes_weights: Partial<Record<TraitKey, number>>
  no_weights: Partial<Record<TraitKey, number>>
}

export interface RankedProfession {
  profession: Profession
  score: number
}

export type View = 'landing' | 'question' | 'result' | 'teach'
