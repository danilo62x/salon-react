import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import ProfessionalCard from '@/components/sl/ProfessionalCard'
import EmptyState from '@/components/ui/EmptyState'

export default function ProfessionalsPage() {
  const { t } = useTranslation()
  usePageTitle(t('professionals.title'))
  const allProfessionals = useSalonStore((s) => s.professionals)
  const professionals = useMemo(() => allProfessionals.filter((p) => p.active), [allProfessionals])

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('professionals.title')}</h1>
        <p className="mt-3 text-muted">{t('professionals.subtitle')}</p>
      </div>

      {professionals.length === 0 ? (
        <EmptyState icon="users" title={t('professionals.empty')} />
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {professionals.map((p) => (
            <ProfessionalCard key={p.id} professional={p} />
          ))}
        </div>
      )}
    </div>
  )
}
