import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import IconBase from '@/components/ui/IconBase'
import ServiceCard from '@/components/sl/ServiceCard'
import ProfessionalCard from '@/components/sl/ProfessionalCard'
import CookieBanner from '@/components/ui/CookieBanner'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle(t('brand'))
  const allServices = useSalonStore((s) => s.services)
  const allProfessionals = useSalonStore((s) => s.professionals)
  const services = useMemo(() => allServices.filter((x) => x.active).slice(0, 6), [allServices])
  const professionals = useMemo(() => allProfessionals.filter((p) => p.active).slice(0, 4), [allProfessionals])

  const stats = [
    { value: '15k+', key: 'clients' },
    { value: '6', key: 'professionals' },
    { value: '4.9', key: 'rating' },
    { value: '10', key: 'years' },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <IconBase name="sparkles" size={14} /> {t('landing.hero.badge')}
            </span>
            <h1 className="mt-5 text-title-md font-bold leading-tight text-heading lg:text-title-lg">
              {t('landing.hero.title')}
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted">{t('landing.hero.subtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/agendar"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-md transition hover:bg-brand-600"
              >
                <IconBase name="calendar" size={18} /> {t('landing.hero.ctaPrimary')}
              </Link>
              <Link
                to="/servicos"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('landing.hero.ctaSecondary')}
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">{t('landing.hero.note')}</p>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=900&h=700&fit=crop&q=70&auto=format"
              alt=""
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-theme-xl"
            />
            <div className="surface-card absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-2xl border p-4 shadow-theme-lg sm:flex">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
                <IconBase name="star" size={22} />
              </span>
              <div>
                <p className="text-lg font-bold text-heading">4.9 / 5</p>
                <p className="text-xs text-muted">{t('landing.stats.rating')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-themed bg-card-bg surface-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-title-sm font-bold text-brand-500">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`landing.stats.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('landing.servicesTitle')}</h2>
          <p className="mt-3 text-muted">{t('landing.servicesSubtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/servicos" className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
            {t('landing.viewAll')} <IconBase name="arrow-right" size={16} />
          </Link>
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('landing.teamTitle')}</h2>
            <p className="mt-3 text-muted">{t('landing.teamSubtitle')}</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {professionals.map((p) => (
              <ProfessionalCard key={p.id} professional={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('landing.galleryTitle')}</h2>
          <p className="mt-3 text-muted">{t('landing.gallerySubtitle')}</p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'].map((g, i) => (
            <img
              key={g}
              src={`https://images.unsplash.com/photo-${['1521590832167-7bcbfaa6381f','1562322140-8baeececf3df','1503951914875-452162b0f3f1','1604654894610-df63bc536371','1522337360788-8b13dee7a37e','1596755389378-c31d21fd1273','1470259078422-826894b933aa','1633681926022-84c23e8cb2d6'][i % 8]}?w=400&h=${i % 2 === 0 ? 400 : 500}&fit=crop&q=70&auto=format`}
              alt=""
              loading="lazy"
              className="aspect-square w-full rounded-2xl object-cover transition hover:opacity-90"
            />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('landing.how.title')}</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { n: '1', icon: 'scissors', key: 'step1' },
              { n: '2', icon: 'calendar', key: 'step2' },
              { n: '3', icon: 'check-circle', key: 'step3' },
            ].map((s) => (
              <div key={s.key} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={s.icon} size={26} />
                </span>
                <h3 className="mt-5 font-semibold text-heading">{t(`landing.how.${s.key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`landing.how.${s.key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('landing.testimonials.title')}</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {['t1', 't2', 't3'].map((k, i) => (
            <figure key={k} className="surface-card rounded-2xl border p-6">
              <div className="flex gap-0.5 text-warning-500">
                {Array.from({ length: 5 }).map((_, j) => (
                  <IconBase key={j} name="star" size={16} />
                ))}
              </div>
              <blockquote className="mt-4 text-sm text-body">"{t(`landing.testimonials.${k}`)}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <img src={`https://images.unsplash.com/photo-${['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d'][i % 3]}?w=60&h=60&fit=crop&q=70&auto=format`} alt="" className="h-10 w-10 rounded-full object-cover" />
                <span className="text-sm font-medium text-heading">Cliente {i + 1}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Hours + address */}
      <section className="border-t border-themed bg-card-bg surface-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="text-title-sm font-bold text-heading">{t('landing.hours.title')}</h2>
            <dl className="mt-6 space-y-3 text-sm">
              {[
                { d: 'weekdays', tm: 'weekdaysTime' },
                { d: 'saturday', tm: 'saturdayTime' },
                { d: 'sunday', tm: 'sundayTime' },
              ].map((row) => (
                <div key={row.d} className="flex items-center justify-between border-b border-themed pb-3">
                  <dt className="text-body">{t(`landing.hours.${row.d}`)}</dt>
                  <dd className="font-medium text-heading">{t(`landing.hours.${row.tm}`)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
              <IconBase name="map-pin" size={16} /> {t('landing.hours.address')}
            </p>
          </div>
          <img
            src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&h=500&fit=crop&q=70&auto=format"
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full rounded-2xl object-cover"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-500">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-title-sm font-bold text-white">{t('landing.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50">{t('landing.cta.subtitle')}</p>
          <Link
            to="/agendar"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="calendar" size={18} /> {t('landing.cta.button')}
          </Link>
        </div>
      </section>

      <CookieBanner />
    </>
  )
}
