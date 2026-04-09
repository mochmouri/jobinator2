import type { Profession, RankedProfession } from '@/types'
import { TRAIT_KEYS } from '@/types'
import { Card, CardHeader, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import TraitBar from './TraitBar'

interface PrimaryProps {
  variant: 'primary'
  ranked: RankedProfession
  relatedProfessions: Profession[]
}

interface SecondaryProps {
  variant: 'secondary'
  ranked: RankedProfession
}

type Props = PrimaryProps | SecondaryProps

export default function CareerCard(props: Props) {
  const { ranked } = props
  const { profession: p } = ranked

  if (props.variant === 'secondary') {
    return (
      <Card className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <Badge className="mb-2">{p.category}</Badge>
            <h3 className="font-display font-bold text-lg text-text leading-tight mb-1">{p.name}</h3>
            <p className="text-sm text-muted leading-relaxed line-clamp-2">{p.description}</p>
          </div>
          <span className="text-xs text-muted flex-shrink-0 mt-1">
            {Math.round(ranked.score * 100)}% match
          </span>
        </div>
      </Card>
    )
  }

  const related = props.relatedProfessions

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-1">
          <Badge>{p.category}</Badge>
          <span className="text-xs text-muted">{Math.round(ranked.score * 100)}% match</span>
        </div>
        <h2 className="font-display text-3xl font-bold text-text leading-tight mt-2">{p.name}</h2>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-text leading-relaxed mb-2">{p.description}</p>
          <p className="text-muted italic text-sm leading-relaxed">{p.why}</p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Trait profile</p>
          {TRAIT_KEYS.map((trait, i) => (
            <TraitBar
              key={trait}
              trait={trait}
              value={p.traits[trait]}
              delay={i * 60}
            />
          ))}
        </div>

        {related.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">
              Also worth exploring
            </p>
            <div className="flex flex-wrap gap-2">
              {related.map(r => (
                <span
                  key={r.id}
                  className="px-3 py-1 rounded-full border border-card-border text-sm text-text bg-bg"
                >
                  {r.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
