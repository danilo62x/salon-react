import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import type { Professional } from '@/data/types'

interface Props {
  professional: Professional
  selected?: boolean
  onSelect?: (p: Professional) => void
  /** compact card used in the wizard selection grid */
  selectable?: boolean
}

export default function ProfessionalCard({ professional, selected, onSelect, selectable }: Props) {
  const { t } = useTranslation()

  const body = (
    <>
      <Avatar src={professional.avatar} name={professional.name} size="lg" status={professional.active ? 'online' : 'offline'} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-heading">{professional.name}</p>
        <p className="truncate text-sm text-muted">{t(`specialties.${professional.specialty}`)}</p>
        <div className="mt-1 flex items-center gap-1 text-sm text-warning-500">
          <IconBase name="star" size={14} />
          <span className="font-medium text-heading">{professional.rating.toFixed(1)}</span>
        </div>
      </div>
    </>
  )

  if (selectable) {
    return (
      <button
        type="button"
        onClick={() => onSelect?.(professional)}
        className={`surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300 ${
          selected ? 'border-brand-500 ring-1 ring-brand-500' : ''
        }`}
      >
        {body}
        {selected && (
          <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white">
            <IconBase name="check" size={14} strokeWidth={2.5} />
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="surface-card flex flex-col items-center rounded-2xl border p-6 text-center">
      <Avatar src={professional.avatar} name={professional.name} size="xl" />
      <p className="mt-4 font-semibold text-heading">{professional.name}</p>
      <p className="text-sm text-muted">{t(`specialties.${professional.specialty}`)}</p>
      <div className="mt-2 flex items-center gap-1 text-sm text-warning-500">
        <IconBase name="star" size={15} />
        <span className="font-medium text-heading">{professional.rating.toFixed(1)}</span>
      </div>
      <p className="mt-3 text-sm text-muted">{professional.bio}</p>
    </div>
  )
}
