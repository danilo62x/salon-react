import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [salon, setSalon] = useState(user?.salon ?? 'Studio Bella')
  const [notifs, setNotifs] = useState({ newBooking: true, reminders: true, dailySummary: false })

  const input = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

  function saveProfile(e: FormEvent) {
    e.preventDefault()
    updateProfile({ name, email })
    notify(t('settings.profile.saved'))
  }
  function saveSalon(e: FormEvent) {
    e.preventDefault()
    updateProfile({ salon })
    notify(t('settings.salon.saved'))
  }

  const tabs = [
    {
      label: t('settings.tabs.profile'),
      icon: 'user',
      content: (
        <form onSubmit={saveProfile} className="max-w-lg space-y-4">
          <h3 className="font-semibold text-heading">{t('settings.profile.title')}</h3>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.name')}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.email')}</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.profile.role')}</label>
            <input value={user?.role ?? ''} disabled className={`${input} opacity-60`} />
          </div>
          <button type="submit" className="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {t('common.save')}
          </button>
        </form>
      ),
    },
    {
      label: t('settings.tabs.salon'),
      icon: 'scissors',
      content: (
        <form onSubmit={saveSalon} className="max-w-lg space-y-4">
          <h3 className="font-semibold text-heading">{t('settings.salon.title')}</h3>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.salon.name')}</label>
            <input value={salon} onChange={(e) => setSalon(e.target.value)} className={input} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.salon.cnpj')}</label>
              <input defaultValue="12.345.678/0001-90" className={input} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.salon.phone')}</label>
              <input defaultValue="+55 11 4000-1234" className={input} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.salon.address')}</label>
            <input defaultValue="Rua das Flores, 123 — Centro, São Paulo" className={input} />
          </div>
          <button type="submit" className="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {t('common.save')}
          </button>
        </form>
      ),
    },
    {
      label: t('settings.tabs.notifications'),
      icon: 'bell',
      content: (
        <div className="max-w-lg space-y-1">
          <h3 className="mb-4 font-semibold text-heading">{t('settings.notifications.title')}</h3>
          {(['newBooking', 'reminders', 'dailySummary'] as const).map((key) => (
            <div key={key} className="flex items-center justify-between border-b border-themed py-4 last:border-0">
              <div className="pr-4">
                <p className="text-sm font-medium text-heading">{t(`settings.notifications.${key}`)}</p>
                <p className="text-xs text-muted">{t(`settings.notifications.${key}Desc`)}</p>
              </div>
              <SwitchToggle
                checked={notifs[key]}
                onChange={(v) => { setNotifs((n) => ({ ...n, [key]: v })); notify(t('settings.saved')) }}
              />
            </div>
          ))}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        crumbs={[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]}
      />
      <div className="surface-card rounded-2xl border p-5 md:p-6">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </div>
      <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted">
        <IconBase name="info" size={14} /> {t('auth.demoHint')}
      </p>
    </>
  )
}
