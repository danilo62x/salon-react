import { useTranslation } from 'react-i18next'
import EmptyState from '@/components/ui/EmptyState'
import type { Slot } from '@/data/query'

interface Props {
  slots: Slot[]
  value: string | null
  onSelect: (label: string) => void
}

/** Grid of selectable time slots (a single slot is rendered as a button). */
export default function TimeSlot({ slots, value, onSelect }: Props) {
  const { t } = useTranslation()

  if (slots.length === 0) {
    return <EmptyState icon="clock" title={t('booking.noSlots')} description={t('booking.noSlotsDesc')} />
  }

  const available = slots.filter((s) => s.available)
  if (available.length === 0) {
    return <EmptyState icon="clock" title={t('booking.fullDay')} description={t('booking.fullDayDesc')} />
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => {
        const active = value === slot.label
        return (
          <button
            key={slot.label}
            type="button"
            disabled={!slot.available}
            onClick={() => onSelect(slot.label)}
            className={`h-10 rounded-lg border text-sm font-medium transition ${
              active
                ? 'border-brand-500 bg-brand-500 text-white'
                : slot.available
                  ? 'border-themed text-body hover:border-brand-300 hover:text-brand-600'
                  : 'cursor-not-allowed border-transparent text-gray-300 line-through dark:text-gray-700'
            }`}
          >
            {slot.label}
          </button>
        )
      })}
    </div>
  )
}
