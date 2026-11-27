import { type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)

  const input =
    'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    notify(t('contact.form.sent'))
    ;(e.target as HTMLFormElement).reset()
  }

  const info = [
    { key: 'phone', icon: 'phone', value: '+55 11 4000-1234' },
    { key: 'email', icon: 'mail', value: 'contato@studiobella.com' },
    { key: 'address', icon: 'map-pin', value: 'Rua das Flores, 123 — Centro, São Paulo' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl border p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.form.name')}</label>
            <input required className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.form.email')}</label>
            <input required type="email" className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.form.message')}</label>
            <textarea required rows={5} className="w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body focus-ring" />
          </div>
          <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="mail" size={18} /> {t('contact.form.send')}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-semibold text-heading">{t('contact.info.title')}</h2>
          <ul className="mt-6 space-y-4">
            {info.map((i) => (
              <li key={i.key} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={i.icon} size={20} />
                </span>
                <div>
                  <p className="text-sm font-medium text-heading">{t(`contact.info.${i.key}`)}</p>
                  <p className="text-sm text-muted">{i.value}</p>
                </div>
              </li>
            ))}
          </ul>
          <img src="https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=800&h=400&fit=crop&q=70&auto=format" alt="" loading="lazy" className="mt-8 aspect-[2/1] w-full rounded-2xl object-cover" />
        </div>
      </div>
    </div>
  )
}
