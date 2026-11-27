import { useMemo } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { useSalonStore } from '@/stores/salon'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import {
  dateFromYmd,
  generateSlots,
  professionalById,
  professionalsForService,
  serviceById,
  ymd,
} from '@/data/query'
import { formatCurrency, formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import StepIndicator from './StepIndicator'
import ServiceCard from './ServiceCard'
import ProfessionalCard from './ProfessionalCard'
import CalendarGrid from './CalendarGrid'
import TimeSlot from './TimeSlot'

const STEP_KEYS = [
  'booking.steps.service',
  'booking.steps.professional',
  'booking.steps.datetime',
  'booking.steps.details',
  'booking.steps.confirm',
]

export default function BookingWizard({ onConfirm }: { onConfirm: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  const allServices = useSalonStore((s) => s.services)
  const services = useMemo(() => allServices.filter((x) => x.active), [allServices])
  const professionals = useSalonStore((s) => s.professionals)
  const appointments = useSalonStore((s) => s.appointments)
  const bookAppointment = useSalonStore((s) => s.bookAppointment)
  const addClient = useSalonStore((s) => s.addClient)
  const clients = useSalonStore((s) => s.clients)
  const notify = useUiStore((s) => s.notifySuccess)

  const {
    step, serviceId, professionalId, date, time, contact,
    setStep, next, back, setService, setProfessional, setDate, setTime, setContact, reset,
  } = useBookingStore()

  const service = serviceId != null ? serviceById(services, serviceId) : undefined
  const pro = professionalId != null ? professionalById(professionals, professionalId) : undefined
  const eligiblePros = useMemo(
    () => (serviceId != null ? professionalsForService(professionals, serviceId) : []),
    [professionals, serviceId]
  )

  const slots = useMemo(() => {
    if (!service || !pro || !date) return []
    return generateSlots(pro, service, date, appointments)
  }, [service, pro, date, appointments])

  const canNext =
    (step === 0 && serviceId != null) ||
    (step === 1 && professionalId != null) ||
    (step === 2 && date != null && time != null) ||
    step === 3 ||
    step === 4

  function finalize(values: typeof contact) {
    if (!service || !pro || !date || !time) return
    // reuse an existing client by email or create a fresh one
    const existing = clients.find((c) => c.email.toLowerCase() === values.email.toLowerCase())
    const client = existing ?? addClient({ name: values.name, email: values.email, phone: values.phone, notes: values.notes })
    const [h, m] = time.split(':').map(Number)
    const dt = dateFromYmd(date)
    dt.setHours(h, m, 0, 0)
    bookAppointment({
      serviceId: service.id,
      professionalId: pro.id,
      clientId: client.id,
      datetime: dt.toISOString(),
      duration: service.duration,
      price: service.price,
      status: 'agendado',
      notes: values.notes,
    })
    notify(t('booking.success'))
    next()
  }

  return (
    <div>
      <div className="mb-8">
        <StepIndicator steps={STEP_KEYS} current={step} onStep={setStep} />
      </div>

      {/* Step 0 — service */}
      {step === 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} onBook={(svc) => { setService(svc.id); next() }} />
          ))}
        </div>
      )}

      {/* Step 1 — professional */}
      {step === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {eligiblePros.length === 0 && (
            <p className="text-sm text-muted">{t('booking.noProfessionals')}</p>
          )}
          {eligiblePros.map((p) => (
            <ProfessionalCard
              key={p.id}
              professional={p}
              selectable
              selected={professionalId === p.id}
              onSelect={(prof) => setProfessional(prof.id)}
            />
          ))}
        </div>
      )}

      {/* Step 2 — date + time */}
      {step === 2 && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="surface-card rounded-2xl border p-5">
            <CalendarGrid value={date} onSelect={setDate} minToday />
          </div>
          <div className="surface-card rounded-2xl border p-5">
            <h4 className="mb-4 text-sm font-semibold text-heading">
              {date ? t('booking.pickTime') : t('booking.pickDateFirst')}
            </h4>
            {date && <TimeSlot slots={slots} value={time} onSelect={setTime} />}
          </div>
        </div>
      )}

      {/* Step 3 — contact details */}
      {step === 3 && (
        <Formik
          initialValues={contact}
          validationSchema={Yup.object({
            name: Yup.string().required(t('validation.required')),
            email: Yup.string().email(t('validation.email')).required(t('validation.required')),
            phone: Yup.string().required(t('validation.required')),
          })}
          onSubmit={(values) => { setContact(values); finalize(values) }}
        >
          <Form className="mx-auto max-w-lg space-y-5">
            <TextField label={t('booking.fields.name')} name="name" placeholder={t('booking.fields.namePlaceholder')} />
            <TextField label={t('booking.fields.email')} name="email" type="email" placeholder="email@exemplo.com" />
            <TextField label={t('booking.fields.phone')} name="phone" placeholder="+55 11 90000-0000" />
            <TextAreaField label={t('booking.fields.notes')} name="notes" rows={3} placeholder={t('booking.fields.notesPlaceholder')} />
            <div className="flex items-center justify-between gap-3 pt-2">
              <button type="button" onClick={back} className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <IconBase name="chevron-left" size={16} /> {t('common.back')}
              </button>
              <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('booking.confirm')} <IconBase name="check" size={16} strokeWidth={2.5} />
              </button>
            </div>
          </Form>
        </Formik>
      )}

      {/* Step 4 — confirmation */}
      {step === 4 && service && pro && date && time && (
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="check-circle" size={34} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-heading">{t('booking.confirmedTitle')}</h3>
          <p className="mt-2 text-sm text-muted">{t('booking.confirmedDesc')}</p>
          <div className="surface-card mt-6 rounded-2xl border p-5 text-left text-sm">
            <Row label={t('booking.steps.service')} value={service.name} />
            <Row label={t('booking.steps.professional')} value={pro.name} />
            <Row label={t('common.date')} value={dateFromYmd(date).toLocaleDateString(lang, { dateStyle: 'full' } as Intl.DateTimeFormatOptions)} />
            <Row label={t('common.time')} value={`${time} · ${formatDuration(service.duration)}`} />
            <div className="mt-3 flex items-center justify-between border-t border-themed pt-3 text-base font-bold text-heading">
              <span>{t('common.total')}</span>
              <span>{formatCurrency(service.price, lang)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { reset(); onConfirm() }}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('booking.newBooking')}
          </button>
        </div>
      )}

      {/* Footer nav for steps 0-2 */}
      {step < 3 && (
        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
          >
            <IconBase name="chevron-left" size={16} /> {t('common.back')}
          </button>
          <button
            type="button"
            onClick={next}
            disabled={!canNext}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
          >
            {t('common.continue')} <IconBase name="arrow-right" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-1">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-heading">{value}</span>
    </div>
  )
}
