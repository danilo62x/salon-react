import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSalonStore } from '@/stores/salon'
import { appointmentsForDay, serviceById, clientById, ymd } from '@/data/query'
import type { Appointment, Professional } from '@/data/types'
import Avatar from '@/components/ui/Avatar'

interface Props {
  /** YYYY-MM-DD */
  dayKey: string
  /** click an existing appointment block */
  onSelectAppointment?: (a: Appointment) => void
  /** click an empty cell to create at (professionalId, "HH:mm") */
  onCreate?: (professionalId: number, time: string) => void
}

const OPEN_HOUR = 8
const CLOSE_HOUR = 21
const SLOT_MIN = 30
const PX_PER_MIN = 1.1 // visual scale

const STATUS_BG: Record<Appointment['status'], string> = {
  agendado: 'bg-gray-100 border-gray-300 text-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600',
  confirmado: 'bg-brand-50 border-brand-300 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  em_atendimento: 'bg-warning-50 border-warning-300 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
  concluido: 'bg-success-50 border-success-300 text-success-700 dark:bg-success-500/15 dark:text-success-400',
  cancelado: 'bg-error-50 border-error-200 text-error-600 line-through opacity-70 dark:bg-error-500/10',
}

function minsFromOpen(iso: string): number {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes() - OPEN_HOUR * 60
}

export default function ScheduleGrid({ dayKey, onSelectAppointment, onCreate }: Props) {
  const { t } = useTranslation()
  const allProfessionals = useSalonStore((s) => s.professionals)
  const professionals = useMemo(() => allProfessionals.filter((p) => p.active), [allProfessionals])
  const services = useSalonStore((s) => s.services)
  const clients = useSalonStore((s) => s.clients)
  const appointments = useSalonStore((s) => s.appointments)

  const dayAppts = useMemo(() => appointmentsForDay(appointments, dayKey), [appointments, dayKey])
  const weekday = useMemo(() => {
    const [y, m, d] = dayKey.split('-').map(Number)
    return new Date(y, m - 1, d).getDay()
  }, [dayKey])

  const hours: number[] = []
  for (let h = OPEN_HOUR; h <= CLOSE_HOUR; h++) hours.push(h)
  const totalMin = (CLOSE_HOUR - OPEN_HOUR) * 60
  const gridHeight = totalMin * PX_PER_MIN
  const isToday = dayKey === ymd(new Date())
  const nowOffset = isToday ? (new Date().getHours() * 60 + new Date().getMinutes() - OPEN_HOUR * 60) * PX_PER_MIN : -1

  function apptsFor(pro: Professional) {
    return dayAppts.filter((a) => a.professionalId === pro.id)
  }

  function handleCellClick(pro: Professional, hour: number, half: 0 | 1) {
    if (!onCreate) return
    const time = `${String(hour).padStart(2, '0')}:${half === 0 ? '00' : '30'}`
    onCreate(pro.id, time)
  }

  return (
    <div className="surface-card overflow-hidden rounded-2xl border">
      <div className="overflow-x-auto">
        <div className="flex min-w-max">
          {/* time gutter */}
          <div className="sticky left-0 z-10 w-16 shrink-0 border-r border-themed bg-card-bg surface-card">
            <div className="h-16 border-b border-themed" />
            <div className="relative" style={{ height: gridHeight }}>
              {hours.map((h) => (
                <div
                  key={h}
                  className="absolute right-2 -translate-y-1/2 text-xs text-muted"
                  style={{ top: (h - OPEN_HOUR) * 60 * PX_PER_MIN }}
                >
                  {String(h).padStart(2, '0')}:00
                </div>
              ))}
            </div>
          </div>

          {/* one column per professional */}
          {professionals.map((pro) => {
            const window = pro.schedule[weekday]
            return (
              <div key={pro.id} className="w-48 shrink-0 border-r border-themed last:border-r-0">
                <div className="flex h-16 items-center gap-2 border-b border-themed px-3">
                  <Avatar src={pro.avatar} name={pro.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{pro.name.split(' ')[0]}</p>
                    <p className="truncate text-xs text-muted">{t(`specialties.${pro.specialty}`)}</p>
                  </div>
                </div>

                <div className="relative" style={{ height: gridHeight }}>
                  {/* clickable half-hour cells / off-hours shading */}
                  {hours.slice(0, -1).flatMap((h) =>
                    ([0, 1] as const).map((half) => {
                      const cellMin = (h - OPEN_HOUR) * 60 + half * SLOT_MIN
                      const inWindow = window && h >= window[0] && h < window[1]
                      return (
                        <button
                          key={`${h}-${half}`}
                          type="button"
                          disabled={!inWindow || !onCreate}
                          onClick={() => handleCellClick(pro, h, half)}
                          className={`absolute left-0 w-full border-b border-dashed border-[color:var(--tx-border-subtle)] transition ${
                            inWindow ? 'hover:bg-brand-50/60 dark:hover:bg-brand-500/10' : 'bg-gray-50/70 dark:bg-gray-900/40'
                          }`}
                          style={{ top: cellMin * PX_PER_MIN, height: SLOT_MIN * PX_PER_MIN }}
                          aria-label={`${pro.name} ${String(h).padStart(2, '0')}:${half ? '30' : '00'}`}
                        />
                      )
                    })
                  )}

                  {/* appointment blocks */}
                  {apptsFor(pro).map((a) => {
                    const top = minsFromOpen(a.datetime) * PX_PER_MIN
                    const height = Math.max(a.duration * PX_PER_MIN - 2, 18)
                    const svc = serviceById(services, a.serviceId)
                    const cli = clientById(clients, a.clientId)
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => onSelectAppointment?.(a)}
                        className={`absolute left-1 right-1 overflow-hidden rounded-md border px-2 py-1 text-left text-xs transition hover:shadow-theme-sm ${STATUS_BG[a.status]}`}
                        style={{ top, height }}
                      >
                        <p className="truncate font-semibold">{svc?.name}</p>
                        <p className="truncate opacity-80">{cli?.name}</p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {nowOffset >= 0 && nowOffset <= gridHeight && (
        <p className="border-t border-themed px-4 py-2 text-xs text-muted">
          {t('agenda.nowLine')}
        </p>
      )}
    </div>
  )
}
