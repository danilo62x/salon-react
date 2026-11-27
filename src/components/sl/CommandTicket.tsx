import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { clientById, professionalById } from '@/data/query'
import { formatCurrency, formatTime } from '@/lib/format'
import type { Command, PaymentMethod } from '@/data/types'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'

interface Props {
  command: Command
  /** opens the "add item" picker */
  onAddItem?: () => void
}

const PAYMENTS: { method: PaymentMethod; icon: string }[] = [
  { method: 'dinheiro', icon: 'banknote' },
  { method: 'cartao', icon: 'credit-card' },
  { method: 'pix', icon: 'pix' },
]

export default function CommandTicket({ command, onAddItem }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const clients = useSalonStore((s) => s.clients)
  const professionals = useSalonStore((s) => s.professionals)
  const removeItem = useSalonStore((s) => s.removeCommandItem)
  const setQty = useSalonStore((s) => s.setCommandItemQty)
  const setDiscount = useSalonStore((s) => s.setCommandDiscount)
  const closeCommand = useSalonStore((s) => s.closeCommand)
  const notify = useUiStore((s) => s.notifySuccess)

  const [payment, setPayment] = useState<PaymentMethod>('cartao')

  const client = clientById(clients, command.clientId)
  const pro = professionalById(professionals, command.professionalId)
  const subtotal = command.items.reduce((s, i) => s + i.price * i.qty, 0)
  const open = command.status === 'aberta'

  function handleClose() {
    closeCommand(command.id, payment)
    notify(t('commands.closed', { code: command.code }))
  }

  return (
    <div className="surface-card flex h-full flex-col rounded-2xl border">
      {/* header */}
      <div className="flex items-center justify-between gap-3 border-b border-themed p-4">
        <div className="flex items-center gap-3">
          <Avatar src={client?.avatar} name={client?.name} size="md" />
          <div>
            <p className="font-semibold text-heading">{client?.name}</p>
            <p className="text-xs text-muted">
              {command.code} · {t('commands.openedAt')} {formatTime(command.openedAt, lang)}
            </p>
          </div>
        </div>
        <Badge color={open ? 'warning' : 'success'} dot>
          {t(`commandStatuses.${command.status}`)}
        </Badge>
      </div>

      {pro && (
        <div className="flex items-center gap-2 border-b border-themed px-4 py-2.5 text-sm text-muted">
          <IconBase name="scissors" size={14} /> {t('commands.professional')}: <span className="text-body">{pro.name}</span>
        </div>
      )}

      {/* items */}
      <div className="flex-1 overflow-y-auto p-4">
        {command.items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">{t('commands.empty')}</p>
        ) : (
          <ul className="space-y-2">
            {command.items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 rounded-xl border border-themed p-3">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${it.kind === 'servico' ? 'bg-brand-50 text-brand-500 dark:bg-brand-500/15' : 'bg-success-50 text-success-600 dark:bg-success-500/15'}`}>
                  <IconBase name={it.kind === 'servico' ? 'scissors' : 'shopping-bag'} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{it.name}</p>
                  <p className="text-xs text-muted">{formatCurrency(it.price, lang)} · {t(`commands.kind.${it.kind}`)}</p>
                </div>
                {open ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={it.qty}
                      onChange={(e) => setQty(command.id, it.id, Number(e.target.value))}
                      className="focus-ring w-14 rounded-lg border border-themed bg-transparent px-2 py-1 text-center text-sm text-body"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(command.id, it.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                      aria-label={t('common.remove')}
                    >
                      <IconBase name="trash" size={16} />
                    </button>
                  </div>
                ) : (
                  <span className="text-sm font-semibold text-heading">
                    {it.qty}× {formatCurrency(it.price * it.qty, lang)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {open && onAddItem && (
          <button
            type="button"
            onClick={onAddItem}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-themed text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('commands.addItem')}
          </button>
        )}
      </div>

      {/* totals + payment */}
      <div className="border-t border-themed p-4">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted">
            <span>{t('commands.subtotal')}</span>
            <span className="text-body">{formatCurrency(subtotal, lang)}</span>
          </div>
          {open ? (
            <div className="flex items-center justify-between text-muted">
              <span>{t('commands.discount')}</span>
              <input
                type="number"
                min={0}
                value={command.discount}
                onChange={(e) => setDiscount(command.id, Number(e.target.value))}
                className="focus-ring w-24 rounded-lg border border-themed bg-transparent px-2 py-1 text-right text-sm text-body"
              />
            </div>
          ) : command.discount > 0 ? (
            <div className="flex justify-between text-muted">
              <span>{t('commands.discount')}</span>
              <span className="text-body">- {formatCurrency(command.discount, lang)}</span>
            </div>
          ) : null}
          <div className="flex justify-between pt-1 text-base font-bold text-heading">
            <span>{t('commands.total')}</span>
            <span>{formatCurrency(command.total, lang)}</span>
          </div>
        </div>

        {open ? (
          <>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {PAYMENTS.map((p) => (
                <button
                  key={p.method}
                  type="button"
                  onClick={() => setPayment(p.method)}
                  className={`flex h-12 flex-col items-center justify-center gap-0.5 rounded-lg border text-xs font-medium transition ${
                    payment === p.method ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  <IconBase name={p.icon} size={18} />
                  {t(`payment.${p.method}`)}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={command.items.length === 0}
              onClick={handleClose}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
            >
              <IconBase name="check-circle" size={18} /> {t('commands.close')}
            </button>
          </>
        ) : (
          <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2.5 text-sm dark:bg-gray-900/40">
            <span className="text-muted">{t('commands.paidWith')}</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-heading">
              <IconBase name={PAYMENTS.find((p) => p.method === command.payment)?.icon ?? 'banknote'} size={16} />
              {command.payment ? t(`payment.${command.payment}`) : '—'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
