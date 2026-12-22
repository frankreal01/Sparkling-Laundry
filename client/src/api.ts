import type { Group, Option } from './data/pricing'

// Where the booking API lives. Can be overridden with VITE_API_URL at build time.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://sparkling-laundry-api.vercel.app'

export type Catalog = { options: Option[]; catalog: Record<string, { groups: Group[] }> }

export type BookingPayload = {
  customer_name: string; customer_phone: string; customer_email: string
  handover: 'pickup' | 'dropoff'; return_method: 'deliver' | 'collect'
  area: string; address: string; notes: string; latitude: number | null; longitude: number | null
  schedule_type: 'asap' | 'later'; scheduled_date: string | null; scheduled_time: string | null
  is_recurring: boolean; repeat_frequency: string | null
  has_deep_stains: boolean; services: string[]; items: { id: string; qty: number }[]
}

export type BookingResult = { reference: string; estimated_total: number; status: string }

/** Services and prices, read from the database through the API. */
export async function fetchCatalog(): Promise<Catalog> {
  const res = await fetch(`${BASE}/catalog`)
  if (!res.ok) throw new Error('Could not load the catalog')
  return (await res.json()) as Catalog
}

/** Saves a booking. Throws an Error with a customer-friendly message. */
export async function createBooking(payload: BookingPayload, token?: string): Promise<BookingResult> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  let res: Response
  try {
    res = await fetch(`${BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    })
  } catch {
    throw new Error('We could not reach the server. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) {
    if (res.status === 503) throw new Error('Booking is not available right now. Please try again shortly.')
    throw new Error(body.error ?? 'We could not save your booking. Please try again.')
  }
  return body as unknown as BookingResult
}

export type Review = { id: string; author_name: string; rating: number; comment: string; verified: boolean; created_at: string }

/** The newest approved customer reviews (up to ten). */
export async function fetchReviews(): Promise<Review[]> {
  const res = await fetch(`${BASE}/reviews`)
  if (!res.ok) throw new Error('Could not load reviews')
  return ((await res.json()) as { reviews: Review[] }).reviews
}

/** Turns a shared location into a readable address. */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const res = await fetch(`${BASE}/geocode?lat=${lat}&lng=${lng}`)
  const body = (await res.json().catch(() => ({}))) as { address?: string; error?: string }
  if (!res.ok || !body.address) throw new Error(body.error ?? 'Address lookup failed')
  return body.address
}
