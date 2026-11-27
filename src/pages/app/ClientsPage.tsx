import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { appointmentsForClient, serviceById, professionalById } from '@/data/query'
import { formatDate, formatTime } from '@/lib/format'
import type { Client } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import LoyaltyBadge from '@/components/sl/LoyaltyBadge'
import StatusPill from '@/components/sl/StatusPill'
import { TextField, TextAreaField } from '@/components/ui/FormikField'

export default function ClientsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('clients.title'))

  const clients = useSalonStore((s) => s.clients)
  const appointments = useSalonStore((s) => s.appointments)
  const services = useSalonStore((s) => s.services)
  const professionals = useSalonStore((s) => s.professionals)
  const addClient = useSalonStore((s) => s.addClient)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [selected, setSelected] = useState<Client | null>(null)

  const history = useMemo(
    () => (selected ? appointmentsForClient(appointments, selected.id) : []),
    [selected, appointments]
  )

  function handleSubmit(values: { name: string; email: string; phone: string; notes: string }) {
    addClient(values)
    notify(t('clients.saved'))
    setModalOpen(false)
  }

  const columns = useMemo<ColumnDef<Client>[]>(
    () => [
      {
        header: t('clients.cols.client'),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.avatar} name={row.original.name} size="sm" />
            <span className="font-medium text-heading">{row.original.name}</span>
          </div>
        ),
      },
      {
        header: t('clients.cols.contact'),
        accessorKey: 'email',
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="text-body">{row.original.email}</p>
            <p className="text-xs text-muted">{row.original.phone}</p>
          </div>
        ),
      },
      {
        header: t('clients.cols.loyalty'),
        accessorKey: 'points',
        cell: ({ row }) => <LoyaltyBadge points={row.original.points} size="sm" />,
      },
      {
        header: t('clients.cols.since'),
        accessorKey: 'since',
        cell: ({ getValue }) => <span className="text-sm text-muted">{formatDate(getValue<string>(), lang)}</span>,
      },
      {
        header: t('common.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <button type="button" onClick={() => setSelected(row.original)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600">
            <IconBase name="eye" size={16} />
          </button>
        ),
      },
    ],
    [t, lang]
  )

  return (
    <>
      <PageHeader
        title={t('clients.title')}
        subtitle={t('clients.subtitle')}
        action={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={18} /> {t('clients.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={clients} pageSize={10} />

      {/* new client modal */}
      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('clients.new')} size="md">
        <Formik
          initialValues={{ name: '', email: '', phone: '', notes: '' }}
          validationSchema={Yup.object({
            name: Yup.string().required(t('validation.required')),
            email: Yup.string().email(t('validation.email')).required(t('validation.required')),
            phone: Yup.string().required(t('validation.required')),
          })}
          onSubmit={handleSubmit}
        >
          <Form className="space-y-4">
            <TextField label={t('clients.fields.name')} name="name" />
            <TextField label={t('clients.fields.email')} name="email" type="email" />
            <TextField label={t('clients.fields.phone')} name="phone" />
            <TextAreaField label={t('clients.fields.notes')} name="notes" rows={2} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>

      {/* client ficha drawer */}
      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={t('clients.ficha.title')} width="max-w-md">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar src={selected.avatar} name={selected.name} size="xl" />
              <div>
                <p className="text-lg font-semibold text-heading">{selected.name}</p>
                <p className="text-sm text-muted">{selected.email}</p>
                <p className="text-sm text-muted">{selected.phone}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-themed p-4">
                <p className="text-xs text-muted">{t('clients.ficha.loyalty')}</p>
                <div className="mt-2"><LoyaltyBadge points={selected.points} /></div>
              </div>
              <div className="rounded-xl border border-themed p-4">
                <p className="text-xs text-muted">{t('clients.ficha.since')}</p>
                <p className="mt-2 text-sm font-medium text-heading">{formatDate(selected.since, lang)}</p>
              </div>
            </div>

            {selected.notes && (
              <div className="rounded-xl bg-warning-50 p-4 text-sm text-warning-700 dark:bg-warning-500/10 dark:text-warning-400">
                {selected.notes}
              </div>
            )}

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('clients.ficha.history')}</h4>
              {history.length === 0 ? (
                <p className="text-sm text-muted">{t('clients.ficha.noHistory')}</p>
              ) : (
                <ul className="space-y-2">
                  {history.map((a) => {
                    const svc = serviceById(services, a.serviceId)
                    const pro = professionalById(professionals, a.professionalId)
                    return (
                      <li key={a.id} className="flex items-center justify-between rounded-xl border border-themed p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-heading">{svc?.name}</p>
                          <p className="text-xs text-muted">
                            {formatDate(a.datetime, lang)} · {formatTime(a.datetime, lang)} · {pro?.name}
                          </p>
                        </div>
                        <StatusPill status={a.status} />
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}
