import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSalonStore } from '@/stores/salon'
import { professionalById, serviceById, clientById } from '@/data/query'
import { formatTime } from '@/lib/format'
import { formatDuration } from '@/lib/format'
import type { Appointment } from '@/data/types'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import StatusPill from './StatusPill'

interface Props {
  appointment: Appointment
  /** action buttons rendered in the footer */
  actions?: ReactNode
  onClick?: () => void
}

export default function AppointmentCard({ appointment: a, actions, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const services = useSalonStore((s) => s.services)
  const professionals = useSalonStore((s) => s.professionals)
  const clients = useSalonStore((s) => s.clients)

  const service = serviceById(services, a.serviceId)
  const pro = professionalById(professionals, a.professionalId)
  const client = clientById(clients, a.clientId)

  return (
    <div className="surface-card rounded-2xl border p-4">
      <button type="button" onClick={onClick} className="block w-full text-left">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <span className="text-[11px] font-medium uppercase">{t('common.at')}</span>
            <span className="text-lg font-bold leading-none">{formatTime(a.datetime, lang)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-heading">{service?.name}</p>
              <StatusPill status={a.status} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <IconBase name="user" size={14} /> {client?.name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconBase name="clock" size={14} /> {formatDuration(a.duration)}
              </span>
            </div>
            {pro && (
              <div className="mt-2.5 flex items-center gap-2">
                <Avatar src={pro.avatar} name={pro.name} size="xs" />
                <span className="text-sm text-body">{pro.name}</span>
              </div>
            )}
          </div>
        </div>
      </button>
      {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-themed pt-3">{actions}</div>}
    </div>
  )
}
