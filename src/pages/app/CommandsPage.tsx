import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { clientById, ymd } from '@/data/query'
import { formatCurrency, formatTime } from '@/lib/format'
import type { Command } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import CommandTicket from '@/components/sl/CommandTicket'
import ProductRow from '@/components/sl/ProductRow'
import Drawer from '@/components/ui/Drawer'
import ModalBase from '@/components/ui/ModalBase'
import Tabs from '@/components/ui/Tabs'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { SelectField } from '@/components/ui/FormikField'

export default function CommandsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('commands.title'))

  const commands = useSalonStore((s) => s.commands)
  const allServices = useSalonStore((s) => s.services)
  const services = useMemo(() => allServices.filter((x) => x.active), [allServices])
  const allProducts = useSalonStore((s) => s.products)
  const products = useMemo(() => allProducts.filter((p) => p.active), [allProducts])
  const clients = useSalonStore((s) => s.clients)
  const allProfessionals = useSalonStore((s) => s.professionals)
  const professionals = useMemo(() => allProfessionals.filter((p) => p.active), [allProfessionals])
  const addCommandItem = useSalonStore((s) => s.addCommandItem)
  const openCommand = useSalonStore((s) => s.openCommand)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerTab, setPickerTab] = useState(0)
  const [newOpen, setNewOpen] = useState(false)

  const todayKey = ymd(new Date())
  const open = useMemo(() => commands.filter((c) => c.status === 'aberta'), [commands])
  const closed = useMemo(
    () => commands.filter((c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === todayKey),
    [commands, todayKey]
  )

  const list = tab === 0 ? open : closed
  const selected = commands.find((c) => c.id === selectedId) ?? (list.length ? list[0] : null)

  function CommandRow({ command }: { command: Command }) {
    const client = clientById(clients, command.clientId)
    const active = selected?.id === command.id
    return (
      <button
        type="button"
        onClick={() => setSelectedId(command.id)}
        className={`surface-card flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
          active ? 'border-brand-500 ring-1 ring-brand-500' : 'hover:border-brand-300'
        }`}
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-heading">{client?.name}</p>
          <p className="text-xs text-muted">{command.code} · {formatTime(command.openedAt, lang)}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-heading">{formatCurrency(command.total, lang)}</span>
      </button>
    )
  }

  function handleNew(values: { clientId: string; professionalId: string }) {
    const cmd = openCommand(Number(values.clientId), Number(values.professionalId))
    setSelectedId(cmd.id)
    setTab(0)
    setNewOpen(false)
    notify(t('commands.created'))
  }

  const tabs = [
    { label: `${t('commands.open')} (${open.length})`, content: null },
    { label: `${t('commands.closed')} (${closed.length})`, content: null },
  ]

  return (
    <>
      <PageHeader
        title={t('commands.title')}
        subtitle={t('commands.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} /> {t('commands.newCommand')}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* list */}
        <div>
          <Tabs tabs={tabs} value={tab} onChange={(i) => { setTab(i); setSelectedId(null) }} />
          <div className="mt-4 space-y-2">
            {list.length === 0 ? (
              <EmptyState icon="receipt" title={tab === 0 ? t('commands.emptyOpen') : t('commands.emptyClosed')} />
            ) : (
              list.map((c) => <CommandRow key={c.id} command={c} />)
            )}
          </div>
        </div>

        {/* selected ticket */}
        <div className="min-h-[28rem]">
          {selected ? (
            <CommandTicket command={selected} onAddItem={() => { setPickerOpen(true); setPickerTab(0) }} />
          ) : (
            <div className="surface-card flex h-full items-center justify-center rounded-2xl border">
              <EmptyState icon="receipt" title={t('commands.select')} description={t('commands.selectDesc')} />
            </div>
          )}
        </div>
      </div>

      {/* item picker drawer */}
      <Drawer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t('commands.addItem')}
        width="max-w-md"
      >
        <Tabs
          value={pickerTab}
          onChange={setPickerTab}
          tabs={[
            {
              label: t('commands.addService'),
              icon: 'scissors',
              content: (
                <div className="space-y-2">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selected && addCommandItem(selected.id, 'servico', s.id)}
                      disabled={!selected}
                      className="flex w-full items-center justify-between rounded-xl border border-themed p-3 text-left transition hover:border-brand-300 disabled:opacity-40"
                    >
                      <span className="text-sm font-medium text-heading">{s.name}</span>
                      <span className="text-sm text-muted">{formatCurrency(s.price, lang)}</span>
                    </button>
                  ))}
                </div>
              ),
            },
            {
              label: t('commands.addProduct'),
              icon: 'shopping-bag',
              content: (
                <div className="space-y-2">
                  {products.map((p) => (
                    <ProductRow key={p.id} product={p} onAdd={() => selected && addCommandItem(selected.id, 'produto', p.id)} />
                  ))}
                </div>
              ),
            },
          ]}
        />
      </Drawer>

      {/* new command modal */}
      <ModalBase open={newOpen} onClose={() => setNewOpen(false)} title={t('commands.newCommand')} size="sm">
        <Formik
          initialValues={{ clientId: String(clients[0]?.id ?? ''), professionalId: String(professionals[0]?.id ?? '') }}
          validationSchema={Yup.object({
            clientId: Yup.string().required(t('validation.required')),
            professionalId: Yup.string().required(t('validation.required')),
          })}
          onSubmit={handleNew}
        >
          <Form className="space-y-4">
            <SelectField label={t('commands.pickClient')} name="clientId">
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectField>
            <SelectField label={t('commands.pickProfessional')} name="professionalId">
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </SelectField>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewOpen(false)} className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.confirm')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
