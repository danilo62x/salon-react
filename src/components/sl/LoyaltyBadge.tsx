import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface Props {
  points: number
  size?: 'sm' | 'md'
}

/** Tier from accumulated loyalty points. */
function tier(points: number): { key: string; color: string } {
  if (points >= 500) return { key: 'gold', color: 'text-warning-500 bg-warning-50 dark:bg-warning-500/15' }
  if (points >= 200) return { key: 'silver', color: 'text-gray-500 bg-gray-100 dark:bg-gray-800 dark:text-gray-300' }
  return { key: 'bronze', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' }
}

export default function LoyaltyBadge({ points, size = 'md' }: Props) {
  const { t } = useTranslation()
  const { key, color } = tier(points)
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad} ${color}`}>
      <IconBase name="award" size={size === 'sm' ? 12 : 14} />
      {t(`loyalty.${key}`)} · {points} {t('loyalty.points')}
    </span>
  )
}
