import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { Product } from '@/data/types'

interface Props {
  product: Product
  onAdd?: (p: Product) => void
}

/** Compact retail product line used in the comanda "add product" picker. */
export default function ProductRow({ product, onAdd }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const out = product.stock <= 0

  return (
    <div className="flex items-center gap-3 rounded-xl border border-themed p-3">
      <img src={product.image} alt={product.name} loading="lazy" className="h-12 w-12 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{product.name}</p>
        <p className="text-xs text-muted">
          {product.sku} · {t('products.stock')}: {product.stock}
        </p>
      </div>
      <span className="text-sm font-semibold text-heading">{formatCurrency(product.price, lang)}</span>
      {onAdd && (
        <button
          type="button"
          disabled={out}
          onClick={() => onAdd(product)}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
          aria-label={t('common.add')}
        >
          <IconBase name="plus" size={18} />
        </button>
      )}
    </div>
  )
}
