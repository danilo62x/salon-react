import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDuration } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import type { Service } from '@/data/types'

interface Props {
  service: Service
  /** when set, the "book" button triggers a callback instead of linking */
  onBook?: (service: Service) => void
}

export default function ServiceCard({ service, onBook }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <div className="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
      <div className="relative h-44 overflow-hidden">
        <img
          src={service.photo}
          alt={service.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge color="brand" variant="solid">
            {t(`categories.${service.category}`)}
          </Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold text-heading">{service.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{service.description}</p>
        <div className="mt-4 flex items-center gap-4 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <IconBase name="clock" size={15} /> {formatDuration(service.duration)}
          </span>
          <span className="font-semibold text-brand-600 dark:text-brand-400">
            {formatCurrency(service.price, lang)}
          </span>
        </div>
        <div className="mt-5 flex-1" />
        {onBook ? (
          <button
            type="button"
            onClick={() => onBook(service)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="calendar" size={16} /> {t('services.book')}
          </button>
        ) : (
          <Link
            to={`/agendar?servico=${service.slug}`}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="calendar" size={16} /> {t('services.book')}
          </Link>
        )}
      </div>
    </div>
  )
}
