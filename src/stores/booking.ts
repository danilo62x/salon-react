import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Customer details captured on the wizard's "your data" step. */
export interface BookingContact {
  name: string
  email: string
  phone: string
  notes: string
}

/**
 * Wizard state for the public /agendar flow. Persisted so a half-finished
 * booking survives a refresh. Steps:
 *   0 service → 1 professional → 2 date+time → 3 details → 4 confirmation
 */
interface BookingState {
  step: number
  serviceId: number | null
  /** null professional = "any available" */
  professionalId: number | null
  /** YYYY-MM-DD */
  date: string | null
  /** "HH:mm" */
  time: string | null
  contact: BookingContact

  setStep: (step: number) => void
  next: () => void
  back: () => void
  setService: (id: number) => void
  setProfessional: (id: number | null) => void
  setDate: (date: string | null) => void
  setTime: (time: string | null) => void
  setContact: (patch: Partial<BookingContact>) => void
  reset: () => void
}

const EMPTY_CONTACT: BookingContact = { name: '', email: '', phone: '', notes: '' }

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      step: 0,
      serviceId: null,
      professionalId: null,
      date: null,
      time: null,
      contact: EMPTY_CONTACT,

      setStep(step) {
        set({ step })
      },
      next() {
        set({ step: Math.min(get().step + 1, 4) })
      },
      back() {
        set({ step: Math.max(get().step - 1, 0) })
      },
      setService(id) {
        const changed = get().serviceId !== id
        set({ serviceId: id, ...(changed ? { professionalId: null, time: null } : {}) })
      },
      setProfessional(id) {
        set({ professionalId: id, time: null })
      },
      setDate(date) {
        set({ date, time: null })
      },
      setTime(time) {
        set({ time })
      },
      setContact(patch) {
        set({ contact: { ...get().contact, ...patch } })
      },
      reset() {
        set({ step: 0, serviceId: null, professionalId: null, date: null, time: null, contact: EMPTY_CONTACT })
      },
    }),
    { name: 'sl-booking' }
  )
)
