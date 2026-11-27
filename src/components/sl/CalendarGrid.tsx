import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { ymd } from '@/data/query'

interface Props {
  /** currently selected day (YYYY-MM-DD) */
  value: string | null
  onSelect: (dayKey: string) => void
  /** disable days before today */
  minToday?: boolean
  /** optional per-day decorator (e.g. dot when appointments exist) */
  dayBadge?: (dayKey: string) => number | undefined
}

/** Custom month calendar (no external lib). Reused by the booking wizard and
 *  the admin agenda. Weekday labels come from i18n `calendar.weekdays`. */
export default function CalendarGrid({ value, onSelect, minToday = false, dayBadge }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [cursor, setCursor] = useState(() => {
    const base = value ? new Date(value) : new Date()
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const weekdays = t('calendar.weekdays', { returnObjects: true }) as string[]
  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const todayKey = ymd(new Date())

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-heading">
          {cursor.toLocaleDateString(lang, { month: 'long', year: 'numeric' })}
        </h4>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            aria-label={t('calendar.prevMonth')}
          >
            <IconBase name="chevron-left" size={16} />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            aria-label={t('calendar.nextMonth')}
          >
            <IconBase name="chevron-right" size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {weekdays.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />
          const key = ymd(new Date(year, month, d))
          const isPast = minToday && key < todayKey
          const active = value === key
          const isToday = key === todayKey
          const badge = dayBadge?.(key)
          return (
            <button
              key={i}
              type="button"
              disabled={isPast}
              onClick={() => onSelect(key)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-sm transition ${
                active
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : isPast
                    ? 'cursor-not-allowed border-transparent text-gray-300 dark:text-gray-700'
                    : `border-transparent hover:border-brand-300 ${isToday ? 'font-bold text-brand-600 dark:text-brand-400' : 'text-body'}`
              }`}
            >
              <span>{d}</span>
              {badge != null && badge > 0 && (
                <span
                  className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-brand-500'}`}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
