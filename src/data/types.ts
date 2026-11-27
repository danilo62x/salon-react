// Domain model for the salon / barbershop template. Human-readable labels
// (categories, statuses, specialties, weekday names) render via i18n keys; raw
// values (service names, prices, professional names, client contacts) live in
// the mock data and stores directly.

export type ServiceCategory = 'corte' | 'barba' | 'coloracao' | 'manicure' | 'escova'

export interface Service {
  id: number
  slug: string
  name: string
  category: ServiceCategory
  /** duration in minutes */
  duration: number
  /** price in the active currency (mock values are BRL) */
  price: number
  description: string
  /** picsum seed -> photo URL via serviceImage() */
  photo: string
  active: boolean
  /** professional ids that perform this service */
  professionalIds: number[]
}

/** A weekly work schedule: for each weekday (0=Sun..6=Sat) an optional
 *  [startHour, endHour] window in 24h decimal hours, or null when off. */
export type WorkSchedule = Record<number, [number, number] | null>

export interface Professional {
  id: number
  slug: string
  name: string
  avatar: string
  /** i18n key suffix under `specialties.<specialty>` */
  specialty: string
  bio: string
  rating: number
  /** service ids this professional can perform */
  serviceIds: number[]
  schedule: WorkSchedule
  /** commission percentage 0..100 on services performed */
  commission: number
  active: boolean
}

/** Retail product sold at the counter (revenda). */
export interface Product {
  id: number
  name: string
  sku: string
  /** sale price (BRL) */
  price: number
  stock: number
  image: string
  active: boolean
}

export type AppointmentStatus =
  | 'agendado'
  | 'confirmado'
  | 'em_atendimento'
  | 'concluido'
  | 'cancelado'

export interface Appointment {
  id: number
  serviceId: number
  professionalId: number
  clientId: number
  /** ISO date-time (start) */
  datetime: string
  /** snapshot of duration in minutes */
  duration: number
  status: AppointmentStatus
  /** snapshot of price */
  price: number
  notes: string
  /** the command (comanda) opened from this appointment, if any */
  commandId?: number | null
}

export type PaymentMethod = 'dinheiro' | 'cartao' | 'pix'
export type CommandStatus = 'aberta' | 'fechada'
export type CommandItemKind = 'servico' | 'produto'

export interface CommandItem {
  /** unique line id within the command */
  id: number
  kind: CommandItemKind
  /** service or product id */
  refId: number
  name: string
  price: number
  qty: number
  /** professional that performed a service (null for products) */
  professionalId: number | null
}

export interface Command {
  id: number
  /** human code, e.g. "C-001042" */
  code: string
  clientId: number
  /** primary professional opening the command */
  professionalId: number
  items: CommandItem[]
  status: CommandStatus
  /** absolute discount applied to the whole command */
  discount: number
  total: number
  /** null while open */
  payment: PaymentMethod | null
  /** linked appointment, if opened from the agenda */
  appointmentId?: number | null
  openedAt: string
  closedAt: string | null
}

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  avatar: string
  /** ISO date of first visit / signup */
  since: string
  /** loyalty points accumulated */
  points: number
  notes: string
}

// ---- Dashboard derived shapes ------------------------------------------

export interface TopService {
  serviceId: number
  name: string
  count: number
  revenue: number
}

export interface SeriesPoint {
  /** ISO date (day) */
  date: string
  total: number
  count: number
}

export interface ProfessionalOccupancy {
  professionalId: number
  name: string
  /** booked minutes today */
  booked: number
  /** available minutes today */
  available: number
  /** 0..100 */
  rate: number
}

export interface CommissionRow {
  professionalId: number
  name: string
  /** revenue from services performed (closed commands) */
  revenue: number
  /** commission percentage */
  percent: number
  /** computed commission amount */
  amount: number
}
