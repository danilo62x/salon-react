import type {
  Appointment,
  AppointmentStatus,
  Client,
  Command,
  CommissionRow,
  Product,
  Professional,
  ProfessionalOccupancy,
  SeriesPoint,
  Service,
  ServiceCategory,
  TopService,
} from './types'

// ---- Lookups ------------------------------------------------------------

export function serviceById(list: Service[], id: number): Service | undefined {
  return list.find((s) => s.id === id)
}
export function serviceBySlug(list: Service[], slug: string): Service | undefined {
  return list.find((s) => s.slug === slug)
}
export function professionalById(list: Professional[], id: number): Professional | undefined {
  return list.find((p) => p.id === id)
}
export function clientById(list: Client[], id: number): Client | undefined {
  return list.find((c) => c.id === id)
}
export function productById(list: Product[], id: number): Product | undefined {
  return list.find((p) => p.id === id)
}

/** Active professionals that can perform a given service. */
export function professionalsForService(pros: Professional[], serviceId: number): Professional[] {
  return pros.filter((p) => p.active && p.serviceIds.includes(serviceId))
}

// ---- Service search / filter -------------------------------------------

export const CATEGORIES: ServiceCategory[] = ['corte', 'barba', 'coloracao', 'manicure', 'escova']

export function searchServices(list: Service[], query: string): Service[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
  )
}

export function servicesByCategory(list: Service[]): Record<ServiceCategory, Service[]> {
  const out = {} as Record<ServiceCategory, Service[]>
  for (const c of CATEGORIES) out[c] = []
  for (const s of list) (out[s.category] ??= []).push(s)
  return out
}

// ---- Date helpers -------------------------------------------------------

/** Local YYYY-MM-DD key for a Date. */
export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Build a Date at local midnight from a YYYY-MM-DD string. */
export function dateFromYmd(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isToday(iso: string): boolean {
  return ymd(new Date(iso)) === ymd(new Date())
}

function minutesToLabel(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// ---- Slot generation ----------------------------------------------------

export interface Slot {
  /** "HH:mm" start label */
  label: string
  /** minutes from midnight */
  start: number
  /** true when free (fits in the work window and doesn't overlap a booking) */
  available: boolean
}

/**
 * Generate the bookable time slots for a professional on a given day.
 * A slot is produced every `step` minutes. It is available when the service
 * fits inside the work window and does not overlap a non-cancelled booking.
 */
export function generateSlots(
  professional: Professional,
  service: Service,
  dayKey: string,
  appointments: Appointment[],
  step = 30
): Slot[] {
  const date = dateFromYmd(dayKey)
  const weekday = date.getDay()
  const window = professional.schedule[weekday]
  if (!window) return []

  const [startH, endH] = window
  const open = startH * 60
  const close = endH * 60

  const busy = appointments
    .filter(
      (a) =>
        a.professionalId === professional.id &&
        a.status !== 'cancelado' &&
        ymd(new Date(a.datetime)) === dayKey
    )
    .map((a) => {
      const d = new Date(a.datetime)
      const s = d.getHours() * 60 + d.getMinutes()
      return [s, s + a.duration] as const
    })

  const now = new Date()
  const isTodayKey = dayKey === ymd(now)
  const nowMins = now.getHours() * 60 + now.getMinutes()

  const slots: Slot[] = []
  for (let t = open; t + service.duration <= close; t += step) {
    const overlaps = busy.some(([bs, be]) => t < be && t + service.duration > bs)
    const past = isTodayKey && t <= nowMins
    slots.push({ label: minutesToLabel(t), start: t, available: !overlaps && !past })
  }
  return slots
}

export function availableSlotCount(
  professional: Professional,
  service: Service,
  dayKey: string,
  appointments: Appointment[]
): number {
  return generateSlots(professional, service, dayKey, appointments).filter((s) => s.available).length
}

// ---- Appointment queries ------------------------------------------------

export function appointmentsForDay(list: Appointment[], dayKey: string): Appointment[] {
  return list
    .filter((a) => ymd(new Date(a.datetime)) === dayKey)
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

export function appointmentsByProfessional(
  list: Appointment[],
  dayKey: string
): Map<number, Appointment[]> {
  const out = new Map<number, Appointment[]>()
  for (const a of appointmentsForDay(list, dayKey)) {
    const arr = out.get(a.professionalId) ?? []
    arr.push(a)
    out.set(a.professionalId, arr)
  }
  return out
}

export function appointmentsForClient(list: Appointment[], clientId: number): Appointment[] {
  return list
    .filter((a) => a.clientId === clientId)
    .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime))
}

export interface AppointmentFilters {
  query?: string
  professionalId?: number | null
  status?: AppointmentStatus | ''
}

export function filterAppointments(
  list: Appointment[],
  services: Service[],
  clients: Client[],
  f: AppointmentFilters
): Appointment[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((a) => {
      const svc = serviceById(services, a.serviceId)
      const cli = clientById(clients, a.clientId)
      return (
        (svc?.name.toLowerCase().includes(q) ?? false) ||
        (cli?.name.toLowerCase().includes(q) ?? false)
      )
    })
  }
  if (f.professionalId != null) out = out.filter((a) => a.professionalId === f.professionalId)
  if (f.status) out = out.filter((a) => a.status === f.status)
  return out
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

// ---- Dashboard metrics --------------------------------------------------

export interface DashboardMetrics {
  /** non-cancelled appointments today */
  todayAppointments: number
  /** revenue from closed commands today */
  revenue: number
  /** average ticket from closed commands today */
  avgTicket: number
  /** overall occupancy 0..100 today across active pros */
  occupancy: number
}

export function computeMetrics(
  appointments: Appointment[],
  commands: Command[],
  professionals: Professional[]
): DashboardMetrics {
  const todayKey = ymd(new Date())

  const todayAppointments = appointments.filter(
    (a) => ymd(new Date(a.datetime)) === todayKey && a.status !== 'cancelado'
  ).length

  const closedToday = commands.filter(
    (c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === todayKey
  )
  const revenue = closedToday.reduce((s, c) => s + c.total, 0)
  const avgTicket = closedToday.length ? revenue / closedToday.length : 0

  const occ = occupancy(appointments, professionals)
  const totalBooked = occ.reduce((s, o) => s + o.booked, 0)
  const totalAvail = occ.reduce((s, o) => s + o.available, 0)
  const occupancyRate = totalAvail > 0 ? Math.round((totalBooked / totalAvail) * 100) : 0

  return {
    todayAppointments,
    revenue: Math.round(revenue * 100) / 100,
    avgTicket: Math.round(avgTicket * 100) / 100,
    occupancy: occupancyRate,
  }
}

/** Per-professional occupancy for today (booked vs. available minutes). */
export function occupancy(
  appointments: Appointment[],
  professionals: Professional[]
): ProfessionalOccupancy[] {
  const todayKey = ymd(new Date())
  const weekday = new Date().getDay()
  return professionals
    .filter((p) => p.active)
    .map((p) => {
      const window = p.schedule[weekday]
      const available = window ? (window[1] - window[0]) * 60 : 0
      const booked = appointments
        .filter(
          (a) =>
            a.professionalId === p.id &&
            a.status !== 'cancelado' &&
            ymd(new Date(a.datetime)) === todayKey
        )
        .reduce((s, a) => s + a.duration, 0)
      return {
        professionalId: p.id,
        name: p.name,
        booked,
        available,
        rate: available > 0 ? Math.round((booked / available) * 100) : 0,
      }
    })
}

/** Top requested services across non-cancelled appointments. */
export function topServices(
  appointments: Appointment[],
  services: Service[],
  limit = 5
): TopService[] {
  const map = new Map<number, TopService>()
  for (const a of appointments) {
    if (a.status === 'cancelado') continue
    const svc = serviceById(services, a.serviceId)
    if (!svc) continue
    const cur = map.get(a.serviceId) ?? { serviceId: a.serviceId, name: svc.name, count: 0, revenue: 0 }
    cur.count += 1
    cur.revenue += a.price
    map.set(a.serviceId, cur)
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit)
}

/** Daily revenue from closed commands for the last `days` days. */
export function revenueSeries(commands: Command[], days = 14): SeriesPoint[] {
  const points: SeriesPoint[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dayStr = ymd(d)
    const onDay = commands.filter(
      (c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === dayStr
    )
    points.push({
      date: dayStr,
      total: Math.round(onDay.reduce((s, c) => s + c.total, 0) * 100) / 100,
      count: onDay.length,
    })
  }
  return points
}

/** Commission owed per professional based on services in closed commands. */
export function commissions(
  commands: Command[],
  professionals: Professional[]
): CommissionRow[] {
  const revenueByPro = new Map<number, number>()
  for (const c of commands) {
    if (c.status !== 'fechada') continue
    for (const it of c.items) {
      if (it.kind !== 'servico' || it.professionalId == null) continue
      revenueByPro.set(it.professionalId, (revenueByPro.get(it.professionalId) ?? 0) + it.price * it.qty)
    }
  }
  return professionals
    .map((p) => {
      const revenue = Math.round((revenueByPro.get(p.id) ?? 0) * 100) / 100
      return {
        professionalId: p.id,
        name: p.name,
        revenue,
        percent: p.commission,
        amount: Math.round(revenue * (p.commission / 100) * 100) / 100,
      }
    })
    .filter((r) => r.revenue > 0)
    .sort((a, b) => b.amount - a.amount)
}

export function countByStatus(appointments: Appointment[]): Record<AppointmentStatus, number> {
  const out: Record<AppointmentStatus, number> = {
    agendado: 0, confirmado: 0, em_atendimento: 0, concluido: 0, cancelado: 0,
  }
  for (const a of appointments) out[a.status]++
  return out
}

// ---- Client filters -----------------------------------------------------

export function filterClients(list: Client[], query: string): Client[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q)
  )
}
