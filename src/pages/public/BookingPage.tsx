import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useBookingStore } from '@/stores/booking'
import { serviceBySlug } from '@/data/query'
import BookingWizard from '@/components/sl/BookingWizard'

export default function BookingPage() {
  const { t } = useTranslation()
  usePageTitle(t('booking.title'))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const services = useSalonStore((s) => s.services)
  const setService = useBookingStore((s) => s.setService)
  const setStep = useBookingStore((s) => s.setStep)
  const step = useBookingStore((s) => s.step)

  // Prefill the wizard from a ?servico=<slug> deep link (from a ServiceCard).
  useEffect(() => {
    const slug = params.get('servico')
    if (!slug) return
    const svc = serviceBySlug(services, slug)
    if (svc) {
      setService(svc.id)
      if (step === 0) setStep(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('booking.title')}</h1>
        <p className="mt-3 text-muted">{t('booking.subtitle')}</p>
      </div>
      <BookingWizard onConfirm={() => navigate('/')} />
    </div>
  )
}
