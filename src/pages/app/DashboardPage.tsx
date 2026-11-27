import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSalonStore } from '@/stores/salon'
import {
  commissions,
  computeMetrics,
  occupancy,
  revenueSeries,
  topServices,
  ymd,
  appointmentsForDay,
} from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/sl/KpiCard'
import AppointmentCard from '@/components/sl/AppointmentCard'
import ApexChart from '@/components/ui/ApexChart'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('dashboard.title'))

  const appointments = useSalonStore((s) => s.appointments)
  const commands = useSalonStore((s) => s.commands)
  const professionals = useSalonStore((s) => s.professionals)
  const services = useSalonStore((s) => s.services)

  const metrics = useMemo(
    () => computeMetrics(appointments, commands, professionals),
    [appointments, commands, professionals]
  )
  const series = useMemo(() => revenueSeries(commands, 14), [commands])
  const top = useMemo(() => topServices(appointments, services, 5), [appointments, services])
  const occ = useMemo(() => occupancy(appointments, professionals), [appointments, professionals])
  const comm = useMemo(() => commissions(commands, professionals), [commands, professionals])

  const todayKey = ymd(new Date())
  const todayAppts = useMemo(
    () => appointmentsForDay(appointments, todayKey).filter((a) => a.status !== 'cancelado').slice(0, 5),
    [appointments, todayKey]
  )
  const openCommands = commands.filter((c) => c.status === 'aberta')

  const areaOptions: ApexOptions = {
    chart: { sparkline: { enabled: false }, toolbar: { show: false } },
    xaxis: {
      categories: series.map((p) => p.date.slice(5)),
      labels: { rotate: 0 },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { formatter: (v) => formatCurrency(v, lang) } },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
    stroke: { curve: 'smooth', width: 2 },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }
  const areaSeries = [{ name: t('dashboard.revenueChart'), data: series.map((p) => p.total) }]

  const donutOptions: ApexOptions = {
    labels: top.map((s) => s.name),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }
  const donutSeries = top.map((s) => s.count)

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.appointments')} value={metrics.todayAppointments} icon="calendar" accent="brand" />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(metrics.revenue, lang)} icon="dollar" accent="success" />
        <KpiCard title={t('dashboard.kpis.avgTicket')} value={formatCurrency(metrics.avgTicket, lang)} icon="receipt" accent="info" />
        <KpiCard title={t('dashboard.kpis.occupancy')} value={`${metrics.occupancy}%`} icon="activity" accent="warning" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 lg:col-span-2">
          <h3 className="mb-4 font-semibold text-heading">{t('dashboard.revenueChart')}</h3>
          <ApexChart type="area" series={areaSeries} options={areaOptions} height={300} />
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="mb-4 font-semibold text-heading">{t('dashboard.topServices')}</h3>
          {donutSeries.length > 0 ? (
            <ApexChart type="donut" series={donutSeries} options={donutOptions} height={300} />
          ) : (
            <EmptyState icon="scissors" title={t('common.noResults')} />
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Today's agenda */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-heading">{t('dashboard.todayAgenda')}</h3>
            <Link to="/app/agenda" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('dashboard.viewAgenda')} <IconBase name="arrow-right" size={14} />
            </Link>
          </div>
          {todayAppts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">{t('dashboard.noAppointmentsToday')}</p>
          ) : (
            <div className="space-y-3">
              {todayAppts.map((a) => (
                <AppointmentCard key={a.id} appointment={a} />
              ))}
            </div>
          )}
        </div>

        {/* Open commands + occupancy */}
        <div className="space-y-6">
          <div className="surface-card rounded-2xl border p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-heading">{t('dashboard.openCommands')}</h3>
              <Link to="/app/comandas" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
                {t('dashboard.viewCommands')} <IconBase name="arrow-right" size={14} />
              </Link>
            </div>
            {openCommands.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">{t('dashboard.noOpenCommands')}</p>
            ) : (
              <ul className="space-y-2">
                {openCommands.map((c) => (
                  <li key={c.id} className="flex items-center justify-between rounded-xl border border-themed p-3 text-sm">
                    <span className="font-medium text-heading">{c.code}</span>
                    <span className="text-muted">{c.items.length} {t('common.actions').toLowerCase()}</span>
                    <span className="font-semibold text-heading">{formatCurrency(c.total, lang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card rounded-2xl border p-5">
            <h3 className="mb-4 font-semibold text-heading">{t('dashboard.occupancyByPro')}</h3>
            <ul className="space-y-3">
              {occ.map((o) => (
                <li key={o.professionalId}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-body">{o.name}</span>
                    <span className="font-medium text-heading">{o.rate}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, o.rate)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Commissions */}
      <div className="surface-card mt-6 rounded-2xl border p-5">
        <h3 className="mb-4 font-semibold text-heading">{t('dashboard.commissions')}</h3>
        {comm.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{t('common.noResults')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="py-2 pr-4 font-medium">{t('professionalsAdmin.cols.professional')}</th>
                  <th className="py-2 pr-4 font-medium">{t('dashboard.kpis.revenue')}</th>
                  <th className="py-2 pr-4 font-medium">{t('professionalsAdmin.cols.commission')}</th>
                  <th className="py-2 text-right font-medium">{t('common.total')}</th>
                </tr>
              </thead>
              <tbody>
                {comm.map((r) => (
                  <tr key={r.professionalId} className="border-b border-themed last:border-0">
                    <td className="py-2.5 pr-4 text-body">{r.name}</td>
                    <td className="py-2.5 pr-4 text-muted">{formatCurrency(r.revenue, lang)}</td>
                    <td className="py-2.5 pr-4 text-muted">{r.percent}%</td>
                    <td className="py-2.5 text-right font-semibold text-heading">{formatCurrency(r.amount, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
