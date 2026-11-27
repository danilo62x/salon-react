import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { dateFromYmd, professionalById, serviceById, ymd } from '@/data/query'
import type { Appointment } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ScheduleGrid from '@/components/sl/ScheduleGrid'
import StatusPill from '@/components/sl/StatusPill'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { SelectField, TextField, TextAreaField } from '@/components/ui/FormikField'
import { formatTime } from '@/lib/format'

interface Draft {
  clientId: string
  serviceId: string
  professionalId: string
  date: string
  time: string
  notes: string
}

export default function AgendaPage() {
  const { t } = useTranslation()
  usePageTitle(t('agenda.title'))
  const navigate = useNavigate()

  const services = useSalonStore((s) => s.services)
  const allProfessionals = useSalonStore((s) => s.professionals)
  const professionals = useMemo(() => allProfessionals.filter((p) => p.active), [allProfessionals])
  const clients = useSalonStore((s) => s.clients)
  const bookAppointment = useSalonStore((s) => s.bookAppointment)
  const setStatus = useSalonStore((s) => s.setAppointmentStatus)
  const openCommand = useSalonStore((s) => s.openCommand)
  const notify = useUiStore((s) => s.notifySuccess)

  const [dayKey, setDayKey] = useState(() => ymd(new Date()))
  const [createOpen, setCreateOpen] = useState(false)
  const [selected, setSelected] = useState<Appointment | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)

  const dayLabel = useMemo(
    () => dateFromYmd(dayKey).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }),
    [dayKey]
  )

  function shiftDay(delta: number) {
    const d = dateFromYmd(dayKey)
    d.setDate(d.getDate() + delta)
    setDayKey(ymd(d))
  }

  function openCreate(professionalId?: number, time?: string) {
    setDraft({
      clientId: String(clients[0]?.id ?? ''),
      serviceId: String(services[0]?.id ?? ''),
      professionalId: String(professionalId ?? professionals[0]?.id ?? ''),
      date: dayKey,
      time: time ?? '09:00',
      notes: '',
    })
    setCreateOpen(true)
  }

  function handleCreate(values: Draft) {
    const svc = serviceById(services, Number(values.serviceId))
    if (!svc) return
    const [h, m] = values.time.split(':').map(Number)
    const dt = dateFromYmd(values.date)
    dt.setHours(h, m, 0, 0)
    bookAppointment({
      serviceId: Number(values.serviceId),
      professionalId: Number(values.professionalId),
      clientId: Number(values.clientId),
      datetime: dt.toISOString(),
      duration: svc.duration,
      price: svc.price,
      status: 'agendado',
      notes: values.notes,
    })
    notify(t('agenda.modal.created'))
    setCreateOpen(false)
  }

  function startAttendance(a: Appointment) {
    const cmd = openCommand(a.clientId, a.professionalId, a.id)
    notify(t('agenda.startedCommand', { code: cmd.code }))
    setSelected(null)
    navigate('/app/comandas')
  }

  const selService = selected ? serviceById(services, selected.serviceId) : undefined
  const selPro = selected ? professionalById(professionals, selected.professionalId) : undefined
  const selClient = selected ? clients.find((c) => c.id === selected.clientId) : undefined

  return (
    <>
      <PageHeader
        title={t('agenda.title')}
        subtitle={t('agenda.subtitle')}
        action={
          <button
            type="button"
            onClick={() => openCreate()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} /> {t('agenda.newAppointment')}
          </button>
        }
      />

      {/* day navigator */}
      <div className="mb-5 flex items-center gap-3">
        <button type="button" onClick={() => shiftDay(-1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
          <IconBase name="chevron-left" size={16} />
        </button>
        <span className="min-w-48 text-center text-sm font-semibold capitalize text-heading">{dayLabel}</span>
        <button type="button" onClick={() => shiftDay(1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
          <IconBase name="chevron-right" size={16} />
        </button>
        <button type="button" onClick={() => setDayKey(ymd(new Date()))} className="ml-1 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
          {t('agenda.today')}
        </button>
      </div>

      <ScheduleGrid
        dayKey={dayKey}
        onSelectAppointment={(a) => setSelected(a)}
        onCreate={(professionalId, time) => openCreate(professionalId, time)}
      />

      {/* Create appointment modal */}
      {draft && (
        <ModalBase open={createOpen} onClose={() => setCreateOpen(false)} title={t('agenda.modal.createTitle')} size="md">
          <Formik
            initialValues={draft}
            validationSchema={Yup.object({
              clientId: Yup.string().required(t('validation.required')),
              serviceId: Yup.string().required(t('validation.required')),
              professionalId: Yup.string().required(t('validation.required')),
              date: Yup.string().required(t('validation.required')),
              time: Yup.string().required(t('validation.required')),
            })}
            onSubmit={handleCreate}
          >
            <Form className="space-y-4">
              <SelectField label={t('agenda.modal.client')} name="clientId">
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectField>
              <SelectField label={t('agenda.modal.service')} name="serviceId">
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </SelectField>
              <SelectField label={t('agenda.modal.professional')} name="professionalId">
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </SelectField>
              <div className="grid grid-cols-2 gap-4">
                <TextField label={t('agenda.modal.date')} name="date" type="date" />
                <TextField label={t('agenda.modal.time')} name="time" type="time" />
              </div>
              <TextAreaField label={t('agenda.modal.notes')} name="notes" rows={2} />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {t('common.save')}
                </button>
              </div>
            </Form>
          </Formik>
        </ModalBase>
      )}

      {/* Appointment detail modal */}
      <ModalBase
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selService?.name}
        subtitle={selected ? formatTime(selected.datetime) : undefined}
        size="sm"
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{t('common.status')}</span>
              <StatusPill status={selected.status} />
            </div>
            <Row label={t('agenda.modal.client')} value={selClient?.name ?? '—'} />
            <Row label={t('agenda.modal.professional')} value={selPro?.name ?? '—'} />

            <div className="flex flex-wrap gap-2 border-t border-themed pt-4">
              {selected.status === 'agendado' && (
                <button type="button" onClick={() => { setStatus(selected.id, 'confirmado'); setSelected(null) }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  <IconBase name="check" size={15} /> {t('agenda.actions.confirm')}
                </button>
              )}
              {(selected.status === 'agendado' || selected.status === 'confirmado') && !selected.commandId && (
                <button type="button" onClick={() => startAttendance(selected)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600">
                  <IconBase name="scissors" size={15} /> {t('agenda.actions.start')}
                </button>
              )}
              {selected.commandId && (
                <button type="button" onClick={() => navigate('/app/comandas')} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600">
                  <IconBase name="receipt" size={15} /> {t('agenda.actions.viewCommand')}
                </button>
              )}
              {selected.status !== 'cancelado' && selected.status !== 'concluido' && (
                <button type="button" onClick={() => { setStatus(selected.id, 'cancelado'); setSelected(null) }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-error-200 px-3 text-sm font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">
                  <IconBase name="x" size={15} /> {t('agenda.actions.cancel')}
                </button>
              )}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-heading">{value}</span>
    </div>
  )
}
