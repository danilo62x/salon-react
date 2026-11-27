import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES } from '@/data/query'
import { formatCurrency, formatDuration } from '@/lib/format'
import type { Service, ServiceCategory } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'

interface FormValues {
  name: string
  category: ServiceCategory
  duration: string
  price: string
  description: string
}

export default function ServicesAdminPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('servicesAdmin.title'))

  const services = useSalonStore((s) => s.services)
  const addService = useSalonStore((s) => s.addService)
  const updateService = useSalonStore((s) => s.updateService)
  const toggleActive = useSalonStore((s) => s.toggleServiceActive)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(s: Service) {
    setEditing(s)
    setModalOpen(true)
  }

  function handleSubmit(values: FormValues) {
    const payload = {
      name: values.name,
      category: values.category,
      duration: Number(values.duration),
      price: Number(values.price),
      description: values.description,
      active: editing?.active ?? true,
      professionalIds: editing?.professionalIds ?? [],
    }
    if (editing) updateService(editing.id, payload)
    else addService(payload)
    notify(t('servicesAdmin.saved'))
    setModalOpen(false)
  }

  const columns = useMemo<ColumnDef<Service>[]>(
    () => [
      {
        header: t('servicesAdmin.cols.service'),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <img src={row.original.photo} alt="" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-medium text-heading">{row.original.name}</span>
          </div>
        ),
      },
      {
        header: t('servicesAdmin.cols.category'),
        accessorKey: 'category',
        cell: ({ getValue }) => <Badge color="brand">{t(`categories.${getValue<ServiceCategory>()}`)}</Badge>,
      },
      {
        header: t('servicesAdmin.cols.duration'),
        accessorKey: 'duration',
        cell: ({ getValue }) => formatDuration(getValue<number>()),
      },
      {
        header: t('servicesAdmin.cols.price'),
        accessorKey: 'price',
        cell: ({ getValue }) => <span className="font-medium text-heading">{formatCurrency(getValue<number>(), lang)}</span>,
      },
      {
        header: t('servicesAdmin.cols.status'),
        accessorKey: 'active',
        cell: ({ row }) => (
          <SwitchToggle checked={row.original.active} onChange={() => toggleActive(row.original.id)} size="sm" />
        ),
      },
      {
        header: t('common.actions'),
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <button type="button" onClick={() => openEdit(row.original)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-brand-600">
            <IconBase name="edit" size={16} />
          </button>
        ),
      },
    ],
    [t, lang, toggleActive]
  )

  const initial: FormValues = editing
    ? {
        name: editing.name,
        category: editing.category,
        duration: String(editing.duration),
        price: String(editing.price),
        description: editing.description,
      }
    : { name: '', category: 'corte', duration: '30', price: '0', description: '' }

  return (
    <>
      <PageHeader
        title={t('servicesAdmin.title')}
        subtitle={t('servicesAdmin.subtitle')}
        action={
          <button type="button" onClick={openNew} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={18} /> {t('servicesAdmin.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={services} pageSize={8} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('servicesAdmin.edit') : t('servicesAdmin.create')} size="md">
        <Formik
          initialValues={initial}
          enableReinitialize
          validationSchema={Yup.object({
            name: Yup.string().required(t('validation.required')),
            duration: Yup.number().min(5, t('validation.min')).required(t('validation.required')),
            price: Yup.number().min(0).required(t('validation.required')),
          })}
          onSubmit={handleSubmit}
        >
          <Form className="space-y-4">
            <TextField label={t('servicesAdmin.fields.name')} name="name" />
            <SelectField label={t('servicesAdmin.fields.category')} name="category">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{t(`categories.${c}`)}</option>
              ))}
            </SelectField>
            <div className="grid grid-cols-2 gap-4">
              <TextField label={t('servicesAdmin.fields.duration')} name="duration" type="number" />
              <TextField label={t('servicesAdmin.fields.price')} name="price" type="number" step="0.01" />
            </div>
            <TextAreaField label={t('servicesAdmin.fields.description')} name="description" rows={3} />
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
    </>
  )
}
