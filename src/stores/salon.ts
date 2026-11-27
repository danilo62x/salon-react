import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  APPOINTMENTS,
  CLIENTS,
  COMMANDS,
  PRODUCTS,
  PROFESSIONALS,
  SERVICES,
  serviceImage,
} from '@/data/mock'
import type {
  Appointment,
  AppointmentStatus,
  Client,
  Command,
  CommandItem,
  CommandItemKind,
  PaymentMethod,
  Product,
  Professional,
  Service,
} from '@/data/types'

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const round = (n: number) => Math.round(n * 100) / 100

function recompute(items: CommandItem[], discount: number): number {
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0)
  return Math.max(0, round(sub - discount))
}

let idSeq = 6000
const nextId = () => ++idSeq
let cmdSeq = 9100
let lineSeq = 7000

interface SalonState {
  services: Service[]
  professionals: Professional[]
  products: Product[]
  appointments: Appointment[]
  commands: Command[]
  clients: Client[]

  // ---- Services ----
  addService: (s: Omit<Service, 'id' | 'slug' | 'photo'> & { photo?: string }) => Service
  updateService: (id: number, patch: Partial<Service>) => void
  toggleServiceActive: (id: number) => void

  // ---- Professionals ----
  addProfessional: (p: Omit<Professional, 'id' | 'slug'>) => Professional
  updateProfessional: (id: number, patch: Partial<Professional>) => void

  // ---- Clients ----
  addClient: (c: Omit<Client, 'id' | 'avatar' | 'since' | 'points'> & { avatar?: string }) => Client
  updateClient: (id: number, patch: Partial<Client>) => void

  // ---- Appointments ----
  bookAppointment: (a: Omit<Appointment, 'id'>) => Appointment
  updateAppointment: (id: number, patch: Partial<Appointment>) => void
  setAppointmentStatus: (id: number, status: AppointmentStatus) => void
  removeAppointment: (id: number) => void

  // ---- Commands (comandas) ----
  openCommand: (clientId: number, professionalId: number, appointmentId?: number | null) => Command
  addCommandItem: (
    commandId: number,
    kind: CommandItemKind,
    refId: number,
    qty?: number
  ) => void
  removeCommandItem: (commandId: number, itemId: number) => void
  setCommandItemQty: (commandId: number, itemId: number, qty: number) => void
  setCommandDiscount: (commandId: number, discount: number) => void
  closeCommand: (commandId: number, payment: PaymentMethod) => Command | undefined

  reset: () => void
}

export const useSalonStore = create<SalonState>()(
  persist(
    (set, get) => ({
      services: SERVICES,
      professionals: PROFESSIONALS,
      products: PRODUCTS,
      appointments: APPOINTMENTS,
      commands: COMMANDS,
      clients: CLIENTS,

      addService(s) {
        const id = nextId()
        const service: Service = {
          ...s,
          id,
          slug: `${slugify(s.name)}-${id}`,
          photo: s.photo ?? serviceImage(`${id}`),
        }
        set({ services: [service, ...get().services] })
        return service
      },
      updateService(id, patch) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },
      toggleServiceActive(id) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)) })
      },

      addProfessional(p) {
        const id = nextId()
        const pro: Professional = { ...p, id, slug: `${slugify(p.name)}-${id}` }
        set({ professionals: [pro, ...get().professionals] })
        return pro
      },
      updateProfessional(id, patch) {
        set({ professionals: get().professionals.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      addClient(c) {
        const id = nextId()
        const client: Client = {
          ...c,
          id,
          avatar: c.avatar ?? `https://images.unsplash.com/photo-${'1500648767791-00dcc994a43e,1494790108377-be9c29b29330,1507003211169-0a1dd7228f2d,1438761681033-6461ffad8d80,1633332755192-727a05c4013d,1573496359142-b8d87734a5a2'.split(',')[id % 6]}?w=120&h=120&fit=crop&q=70&auto=format`,
          since: new Date().toISOString().slice(0, 10),
          points: 0,
        }
        set({ clients: [client, ...get().clients] })
        return client
      },
      updateClient(id, patch) {
        set({ clients: get().clients.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },

      bookAppointment(a) {
        const id = nextId()
        const appointment: Appointment = { commandId: null, ...a, id }
        set({ appointments: [appointment, ...get().appointments] })
        return appointment
      },
      updateAppointment(id, patch) {
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)) })
      },
      setAppointmentStatus(id, status) {
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, status } : a)) })
      },
      removeAppointment(id) {
        set({ appointments: get().appointments.filter((a) => a.id !== id) })
      },

      openCommand(clientId, professionalId, appointmentId = null) {
        const id = ++cmdSeq
        const command: Command = {
          id,
          code: `C-${String(id).padStart(6, '0')}`,
          clientId,
          professionalId,
          items: [],
          status: 'aberta',
          discount: 0,
          total: 0,
          payment: null,
          appointmentId,
          openedAt: new Date().toISOString(),
          closedAt: null,
        }
        set({ commands: [command, ...get().commands] })
        if (appointmentId) {
          set({
            appointments: get().appointments.map((a) =>
              a.id === appointmentId ? { ...a, commandId: id, status: 'em_atendimento' } : a
            ),
          })
        }
        return command
      },

      addCommandItem(commandId, kind, refId, qty = 1) {
        const state = get()
        let name = ''
        let price = 0
        let professionalId: number | null = null
        if (kind === 'servico') {
          const svc = state.services.find((s) => s.id === refId)
          if (!svc) return
          name = svc.name
          price = svc.price
          const cmd = state.commands.find((c) => c.id === commandId)
          professionalId = cmd?.professionalId ?? null
        } else {
          const p = state.products.find((pr) => pr.id === refId)
          if (!p) return
          name = p.name
          price = p.price
        }
        set({
          commands: state.commands.map((c) => {
            if (c.id !== commandId) return c
            const existing = c.items.find((i) => i.kind === kind && i.refId === refId)
            let items: CommandItem[]
            if (existing) {
              items = c.items.map((i) =>
                i.id === existing.id ? { ...i, qty: i.qty + qty } : i
              )
            } else {
              items = [
                ...c.items,
                { id: ++lineSeq, kind, refId, name, price, qty, professionalId },
              ]
            }
            return { ...c, items, total: recompute(items, c.discount) }
          }),
        })
      },
      removeCommandItem(commandId, itemId) {
        set({
          commands: get().commands.map((c) => {
            if (c.id !== commandId) return c
            const items = c.items.filter((i) => i.id !== itemId)
            return { ...c, items, total: recompute(items, c.discount) }
          }),
        })
      },
      setCommandItemQty(commandId, itemId, qty) {
        set({
          commands: get().commands.map((c) => {
            if (c.id !== commandId) return c
            const items = c.items.map((i) =>
              i.id === itemId ? { ...i, qty: Math.max(1, qty) } : i
            )
            return { ...c, items, total: recompute(items, c.discount) }
          }),
        })
      },
      setCommandDiscount(commandId, discount) {
        set({
          commands: get().commands.map((c) => {
            if (c.id !== commandId) return c
            const sub = c.items.reduce((s, i) => s + i.price * i.qty, 0)
            const d = Math.max(0, Math.min(sub, round(discount)))
            return { ...c, discount: d, total: recompute(c.items, d) }
          }),
        })
      },

      closeCommand(commandId, payment) {
        const state = get()
        const cmd = state.commands.find((c) => c.id === commandId)
        if (!cmd || cmd.status === 'fechada') return cmd
        const closed: Command = {
          ...cmd,
          status: 'fechada',
          payment,
          closedAt: new Date().toISOString(),
        }
        // decrement stock for products, complete the linked appointment,
        // and award loyalty points (1 pt per R$10 spent).
        const products = state.products.map((p) => {
          const line = cmd.items.find((i) => i.kind === 'produto' && i.refId === p.id)
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
        })
        const appointments = cmd.appointmentId
          ? state.appointments.map((a) =>
              a.id === cmd.appointmentId ? { ...a, status: 'concluido' as AppointmentStatus } : a
            )
          : state.appointments
        const earned = Math.floor(closed.total / 10)
        const clients = state.clients.map((c) =>
          c.id === cmd.clientId ? { ...c, points: c.points + earned } : c
        )
        set({
          commands: state.commands.map((c) => (c.id === commandId ? closed : c)),
          products,
          appointments,
          clients,
        })
        return closed
      },

      reset() {
        set({
          services: SERVICES,
          professionals: PROFESSIONALS,
          products: PRODUCTS,
          appointments: APPOINTMENTS,
          commands: COMMANDS,
          clients: CLIENTS,
        })
      },
    }),
    {
      name: 'sl-salon',
      // persist domain data + open commands + filters happen elsewhere
      partialize: (s) => ({
        services: s.services,
        professionals: s.professionals,
        products: s.products,
        appointments: s.appointments,
        commands: s.commands,
        clients: s.clients,
      }),
    }
  )
)
