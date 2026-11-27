import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

export default function PublicFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-themed bg-card-bg surface-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="scissors" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('landing.footer.tagline')}</p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
            <Link to="/servicos" className="text-muted transition hover:text-brand-600">{t('nav.services')}</Link>
            <Link to="/profissionais" className="text-muted transition hover:text-brand-600">{t('nav.professionals')}</Link>
            <Link to="/agendar" className="text-muted transition hover:text-brand-600">{t('nav.book')}</Link>
            <Link to="/sobre" className="text-muted transition hover:text-brand-600">{t('nav.about')}</Link>
            <Link to="/contato" className="text-muted transition hover:text-brand-600">{t('nav.contact')}</Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">© {year} {t('brand')}. {t('landing.footer.rights')}</p>
          <div className="flex items-center gap-3">
            {['github', 'slack', 'globe'].map((icon) => (
              <a
                key={icon}
                href="#"
                aria-label={icon}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={icon} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
