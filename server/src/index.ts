import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const app = express()

const url = process.env.SUPABASE_URL
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY
const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const allowed = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean)

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
// Reads public catalog data (protected by row-level security).
const reader = url && publishableKey ? createClient(url, publishableKey, opts) : null
// Creates bookings. Server-only secret; never sent to the browser.
const writer = url && secretKey ? createClient(url, secretKey, opts) : null

app.disable('x-powered-by')
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)) }))
app.use(express.json({ limit: '50kb' }))

// Very small per-instance rate limit: 10 booking attempts per IP per hour.
const hits = new Map<string, number[]>()
function limited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 3_600_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 10
}

app.get('/', (_req, res) => {
  res.json({ name: 'Sparkling Laundry API', health: '/health', catalog: '/catalog', bookings: 'POST /bookings' })
})

app.get('/health', (_req, res) => {
  res.json({ ok: true, catalog: !!reader, bookings: !!writer })
})

// Services and prices, shaped for the booking screens.
app.get('/catalog', async (_req, res) => {
  if (!reader) return res.status(503).json({ error: 'Catalog is not configured' })
  const [services, prices] = await Promise.all([
    reader.from('services').select('id,name,note,is_quote,sort_order').order('sort_order'),
    reader.from('price_items').select('id,service_id,group_title,name,price_ngn,sort_order').order('sort_order'),
  ])
  if (services.error || prices.error) return res.status(502).json({ error: 'Could not load the catalog' })

  const options = services.data.map(s => ({ id: s.id, name: s.name, note: s.note ?? undefined, quote: s.is_quote || undefined }))
  const catalog: Record<string, { groups: { title: string; items: { id: string; name: string; price: number }[] }[] }> = {}
  for (const p of prices.data) {
    const entry = (catalog[p.service_id] ??= { groups: [] })
    let group = entry.groups.find(g => g.title === p.group_title)
    if (!group) { group = { title: p.group_title, items: [] }; entry.groups.push(group) }
    group.items.push({ id: p.id, name: p.name, price: p.price_ngn })
  }
  res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
  res.json({ options, catalog })
})

// Works out who is signed in from the Authorization header (verified by Supabase).
async function userIdFrom(req: Request): Promise<string | null> {
  const header = req.headers.authorization
  if (!writer || !header?.startsWith('Bearer ')) return null
  const { data, error } = await writer.auth.getUser(header.slice(7))
  return error ? null : data.user?.id ?? null
}

// Creates a booking. The database re-prices everything and validates the details.
app.post('/bookings', async (req, res) => {
  if (!writer) return res.status(503).json({ error: 'Booking is not available yet' })
  const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? 'unknown').split(',')[0].trim()
  if (limited(ip)) return res.status(429).json({ error: 'Too many attempts. Please try again later.' })

  const b = (req.body ?? {}) as Record<string, unknown>
  const payload = {
    customer_name: b.customer_name, customer_phone: b.customer_phone,
    handover: b.handover, return_method: b.return_method,
    area: b.area, address: b.address, notes: b.notes,
    schedule_type: b.schedule_type, scheduled_date: b.scheduled_date, scheduled_time: b.scheduled_time,
    is_recurring: b.is_recurring, repeat_frequency: b.repeat_frequency,
    has_deep_stains: b.has_deep_stains, services: b.services, items: b.items,
  }
  const { data, error } = await writer.rpc('create_booking', { payload })
  if (error) {
    const bad = error.message.startsWith('invalid:')
    return res.status(bad ? 400 : 500).json({ error: bad ? error.message.slice(8).trim() : 'Could not create the booking' })
  }

  // If the customer is signed in, attach the booking to their account. A bad or missing
  // token simply means a guest booking, which still succeeds.
  const userId = await userIdFrom(req)
  if (userId && data?.reference) {
    await writer.from('bookings').update({ user_id: userId }).eq('reference', data.reference)
  }
  res.status(201).json(data)
})

app.use((_req, res) => { res.status(404).json({ error: 'Not found' }) })
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
})

export default app
