import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { CATEGORIES, servicesByCategory } from '@/data/query'
import type { ServiceCategory } from '@/data/types'
import ServiceCard from '@/components/sl/ServiceCard'
import EmptyState from '@/components/ui/EmptyState'

export default function ServicesPage() {
  const { t } = useTranslation()
  usePageTitle(t('services.title'))
  const allServices = useSalonStore((s) => s.services)
  const services = useMemo(() => allServices.filter((x) => x.active), [allServices])
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all')

  const grouped = useMemo(() => servicesByCategory(services), [services])
  const visibleCategories = category === 'all' ? CATEGORIES : [category]
  const hasAny = visibleCategories.some((c) => (grouped[c]?.length ?? 0) > 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('services.title')}</h1>
        <p className="mt-3 text-muted">{t('services.subtitle')}</p>
      </div>

      {/* category filter */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            category === 'all' ? 'bg-brand-500 text-white' : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          {t('services.allCategories')}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              category === c ? 'bg-brand-500 text-white' : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t(`categories.${c}`)}
          </button>
        ))}
      </div>

      {!hasAny && <EmptyState icon="scissors" title={t('services.empty')} />}

      <div className="mt-12 space-y-14">
        {visibleCategories.map((cat) => {
          const list = grouped[cat] ?? []
          if (list.length === 0) return null
          return (
            <section key={cat}>
              <h2 className="mb-6 text-xl font-bold text-heading">{t(`categories.${cat}`)}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
