import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import { useUiStore } from '@/stores/ui'
import type { Professional, WorkSchedule } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'

const SPECIALTIES = ['hairstylist', 'barber', 'colorist', 'manicurist', 'esthetician', 'therapist']

interface FormValues {
  name: string
  specialty: string
  commission: string
  bio: string
}

function scheduleLabel(schedule: WorkSchedule, weekdays: string[]): string {
  const days = [1, 2, 3, 4, 5, 6, 0].filter((d) => schedule[d])
  if (days.length === 0) return '—'
  return days.map((d) => weekdays[d]).join(', ')
}

export default function ProfessionalsAdminPage() {
  const { t } = useTranslation()
  usePageTitle(t('professionalsAdmin.title'))

  const professionals = useSalonStore((s) => s.professionals)
  const addProfessional = useSalonStore((s) => s.addProfessional)
  const updateProfessional = useSalonStore((s) => s.updateProfessional)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Professional | null>(null)
  const weekdays = t('calendar.weekdays', { returnObjects: true }) as string[]

  function openNew() { setEditing(null); setModalOpen(true) }
  function openEdit(p: Professional) { setEditing(p); setModalOpen(true) }

  const DEFAULT_SCHEDULE: WorkSchedule = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] }

  function handleSubmit(values: FormValues) {
    if (editing) {
      updateProfessional(editing.id, { name: values.name, specialty: values.specialty, commission: Number(values.commission), bio: values.bio })
    } else {
      addProfessional({
        name: values.name,
        specialty: values.specialty,
        commission: Number(values.commission),
        bio: values.bio,
        avatar: `https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=70&auto=format`,
        rating: 5,
        serviceIds: [],
        schedule: DEFAULT_SCHEDULE,
        active: true,
      })
    }
    notify(t('professionalsAdmin.saved'))
    setModalOpen(false)
  }

  const columns = useMemo<ColumnDef<Professional>[]>(
    () => [
      {
        header: t('professionalsAdmin.cols.professional'),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.avatar} name={row.original.name} size="sm" />
            <span className="font-medium text-heading">{row.original.name}</span>
          </div>
        ),
      },
      {
        header: t('professionalsAdmin.cols.specialty'),
        accessorKey: 'specialty',
        cell: ({ getValue }) => <Badge color="brand">{t(`specialties.${getValue<string>()}`)}</Badge>,
      },
      {
        header: t('professionalsAdmin.schedule'),
        id: 'schedule',
        enableSorting: false,
        cell: ({ row }) => <span className="text-xs text-muted">{scheduleLabel(row.original.schedule, weekdays)}</span>,
      },
      {
        header: t('professionalsAdmin.cols.rating'),
        accessorKey: 'rating',
        cell: ({ getValue }) => (
          <span className="inline-flex items-center gap-1 text-warning-500">
            <IconBase name="star" size={14} /> <span className="font-medium text-heading">{getValue<number>().toFixed(1)}</span>
          </span>
        ),
      },
      {
        header: t('professionalsAdmin.cols.commission'),
        accessorKey: 'commission',
        cell: ({ getValue }) => <span className="font-medium text-heading">{getValue<number>()}%</span>,
      },
      {
        header: t('professionalsAdmin.cols.status'),
        accessorKey: 'active',
        cell: ({ getValue }) => (
          <Badge color={getValue<boolean>() ? 'success' : 'gray'} dot>
            {getValue<boolean>() ? t('common.active') : t('common.inactive')}
          </Badge>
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
    [t, weekdays]
  )

  const initial: FormValues = editing
    ? { name: editing.name, specialty: editing.specialty, commission: String(editing.commission), bio: editing.bio }
    : { name: '', specialty: 'hairstylist', commission: '40', bio: '' }

  return (
    <>
      <PageHeader
        title={t('professionalsAdmin.title')}
        subtitle={t('professionalsAdmin.subtitle')}
        action={
          <button type="button" onClick={openNew} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={18} /> {t('professionalsAdmin.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={professionals} pageSize={8} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('professionalsAdmin.edit') : t('professionalsAdmin.new')} size="md">
        <Formik
          initialValues={initial}
          enableReinitialize
          validationSchema={Yup.object({
            name: Yup.string().required(t('validation.required')),
            commission: Yup.number().min(0).max(100).required(t('validation.required')),
          })}
          onSubmit={handleSubmit}
        >
          <Form className="space-y-4">
            <TextField label={t('professionalsAdmin.fields.name')} name="name" />
            <SelectField label={t('professionalsAdmin.fields.specialty')} name="specialty">
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>{t(`specialties.${s}`)}</option>
              ))}
            </SelectField>
            <TextField label={t('professionalsAdmin.fields.commission')} name="commission" type="number" />
            <TextAreaField label={t('professionalsAdmin.fields.bio')} name="bio" rows={3} />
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
