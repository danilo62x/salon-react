import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  const values = [
    { key: 'care', icon: 'heart' },
    { key: 'quality', icon: 'sparkles' },
    { key: 'trust', icon: 'shield-check' },
  ]

  return (
    <div>
      <section className="border-b border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-title-md font-bold text-heading">{t('about.title')}</h1>
          <p className="mt-4 text-lg text-muted">{t('about.subtitle')}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <img src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800&h=600&fit=crop&q=70&auto=format" alt="" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-theme-lg" />
        <div className="space-y-5 text-body">
          <p>{t('about.body1')}</p>
          <p>{t('about.body2')}</p>
        </div>
      </section>

      <section className="border-t border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-title-sm font-bold text-heading">{t('about.values.title')}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.key} className="surface-card rounded-2xl border p-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={v.icon} size={26} />
                </span>
                <h3 className="mt-5 font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
